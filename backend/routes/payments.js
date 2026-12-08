// backend/routes/payments.js  (MySQL version, uses your existing orders + order_items tables)
//
// Add to server.js (next to your other routes):
//   const paymentsRoutes = require('./routes/payments');
//   app.use('/api/payments', paymentsRoutes);
//
// CARD PAYMENTS ONLY. Cash on Delivery and InstaPay keep using your existing flow and do not touch this file.
// Card payment stays switched off (the customer sees a clear message) until you add these to backend/.env:
//   KASHIER_MID=...
//   KASHIER_API_KEY=...
//   KASHIER_MODE=test            (use "live" only after Kashier approves your account)
//   BACKEND_URL=http://localhost:5000
//   FRONTEND_URL=http://localhost:5173

const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { promisePool } = require('../config/database');

const ALLOWED_CATEGORIES = ['watches', 'clothes', 'bags', 'perfumes'];

// Stored in orders.payment_method for card orders
const METHOD_MAP = {
  credit_card: 'card',
};

const round2 = (n) => Math.round(n * 100) / 100;

// TODO: make this match your real shipping rule (the payment page currently shows EGP 65).
const calcShipping = (subtotal) => 65;

const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${year}${month}${day}-${random}`;
};

const kashierConfigured = () =>
  Boolean(
    process.env.KASHIER_MID &&
      process.env.KASHIER_API_KEY &&
      process.env.BACKEND_URL &&
      process.env.FRONTEND_URL
  );

const buildKashierUrl = (orderNumber, total) => {
  const mid = process.env.KASHIER_MID;
  const amount = Number(total).toFixed(2);
  const currency = 'EGP';

  // Hash = HMAC-SHA256 of "/?payment=mid.orderId.amount.currency" using your Kashier API key
  const path = `/?payment=${mid}.${orderNumber}.${amount}.${currency}`;
  const hash = crypto.createHmac('sha256', process.env.KASHIER_API_KEY).update(path).digest('hex');

  const params = new URLSearchParams({
    merchantId: mid,
    orderId: orderNumber,
    amount,
    currency,
    hash,
    mode: process.env.KASHIER_MODE || 'test',
    // Kashier sends the customer here after paying; we verify the signature, then forward to the site
    merchantRedirect: `${process.env.BACKEND_URL}/api/payments/kashier/callback`,
    allowedMethods: 'card',
    display: 'en',
  });

  return `https://payments.kashier.io/?${params.toString()}`;
};

// Put stock back when a card payment fails (stock is taken when the order is created)
const cancelUnpaidOrder = async (orderId) => {
  const connection = await promisePool.getConnection();
  try {
    await connection.beginTransaction();

    // Only the first caller wins, so stock is never restored twice
    const [result] = await connection.query(
      `UPDATE orders SET payment_status = 'failed', status = 'cancelled', updated_at = NOW()
       WHERE id = ? AND payment_status = 'pending'`,
      [orderId]
    );

    if (result.affectedRows > 0) {
      const [items] = await connection.query(
        'SELECT product_id, product_category, quantity FROM order_items WHERE order_id = ?',
        [orderId]
      );
      for (const item of items) {
        if (ALLOWED_CATEGORIES.includes(item.product_category)) {
          await connection.query(
            `UPDATE ${item.product_category} SET stock = stock + ? WHERE id = ?`,
            [item.quantity, item.product_id]
          );
        }
      }
    }

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    console.error('cancelUnpaidOrder error:', err);
  } finally {
    connection.release();
  }
};

/* ------------------------------------------------------------------ */
/* POST /api/payments/checkout                                         */
/* Creates the order for ANY payment method.                           */
/* Card orders also get a paymentUrl back.                             */
/* ------------------------------------------------------------------ */
router.post('/checkout', async (req, res) => {
  const { userId, items, shippingAddress, paymentMethod, notes } = req.body || {};

  if (paymentMethod !== 'credit_card') {
    return res.status(400).json({ success: false, message: 'This route is for card payments only.' });
  }

  if (!kashierConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Card payment is not available yet. Please choose Cash on Delivery or InstaPay.',
    });
  }

  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ success: false, message: 'Your cart is empty.' });
  }

  if (
    !shippingAddress ||
    !shippingAddress.name ||
    !shippingAddress.phone ||
    !shippingAddress.city ||
    !shippingAddress.street
  ) {
    return res.status(400).json({ success: false, message: 'Complete shipping address is required.' });
  }

  const connection = await promisePool.getConnection();

  try {
    await connection.beginTransaction();

    // Prices ALWAYS come from the database, never from the browser
    let subtotal = 0;
    const lines = [];

    for (const item of items) {
      const quantity = Math.floor(Number(item.quantity));

      if (!item.productId || !ALLOWED_CATEGORIES.includes(item.category) || !(quantity > 0) || quantity > 20) {
        throw Object.assign(new Error('One of the items in your cart is invalid.'), { status: 400 });
      }

      const [rows] = await connection.query(
        `SELECT id, stock, price, code, name, brand FROM ${item.category} WHERE id = ? FOR UPDATE`,
        [item.productId]
      );
      const product = rows[0];

      if (!product) {
        throw Object.assign(new Error('One of the items in your cart is no longer available.'), { status: 400 });
      }
      if (product.stock < quantity) {
        throw Object.assign(new Error(`Not enough stock for "${product.name}".`), { status: 400 });
      }

      const price = Number(product.price);
      if (!Number.isFinite(price)) {
        throw Object.assign(new Error('One of the items has no valid price.'), { status: 400 });
      }

      subtotal += price * quantity;
      lines.push({ item, product, quantity, price });
    }

    subtotal = round2(subtotal);
    const shippingCost = round2(calcShipping(subtotal));
    const totalAmount = round2(subtotal + shippingCost);
    const orderNumber = generateOrderNumber();

    const [orderResult] = await connection.query(
      `INSERT INTO orders (
        user_id, order_number, total_amount, shipping_cost,
        shipping_name, shipping_phone, shipping_city, shipping_street, shipping_region,
        payment_method, notes, status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'pending')`,
      [
        userId || null,
        orderNumber,
        totalAmount,
        shippingCost,
        shippingAddress.name,
        shippingAddress.phone,
        shippingAddress.city,
        shippingAddress.street,
        shippingAddress.region || null,
        METHOD_MAP[paymentMethod],
        notes || null,
      ]
    );
    const orderId = orderResult.insertId;

    for (const { item, product, quantity, price } of lines) {
      await connection.query(
        `INSERT INTO order_items (
          order_id, product_id, product_code, product_name, product_brand,
          quantity, price, size, color, subtotal, product_category
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          product.code,
          product.name,
          product.brand,
          quantity,
          price,
          item.size || null,
          item.color || null,
          round2(price * quantity),
          item.category,
        ]
      );

      await connection.query(`UPDATE ${item.category} SET stock = stock - ? WHERE id = ?`, [
        quantity,
        item.productId,
      ]);
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      orderId,
      orderNumber,
      total: totalAmount,
      paymentUrl: buildKashierUrl(orderNumber, totalAmount),
    });
  } catch (err) {
    await connection.rollback();
    if (err.status === 400) {
      return res.status(400).json({ success: false, message: err.message });
    }
    console.error('Checkout error:', err);
    return res.status(500).json({ success: false, message: 'Could not place your order. Please try again.' });
  } finally {
    connection.release();
  }
});

/* ------------------------------------------------------------------ */
/* GET /api/payments/kashier/callback                                  */
/* Kashier sends the customer here after paying. We verify the         */
/* signature, update the order, then forward them to the site.         */
/* ------------------------------------------------------------------ */
router.get('/kashier/callback', async (req, res) => {
  const frontend = process.env.FRONTEND_URL || 'http://localhost:5173';
  let redirectId = '';

  try {
    // Use the raw query string so the parameter order is exactly what Kashier signed
    const rawQuery = req.originalUrl.split('?')[1] || '';
    const params = new URLSearchParams(rawQuery);
    const orderNumber = params.get('merchantOrderId');

    const [rows] = await promisePool.query('SELECT * FROM orders WHERE order_number = ?', [orderNumber]);
    const order = rows[0];

    if (order) {
      redirectId = order.id;

      const received = params.get('signature') || '';
      const parts = [];
      for (const [key, value] of params) {
        if (key === 'signature' || key === 'mode') continue;
        parts.push(`${key}=${value}`);
      }
      const expected = crypto
        .createHmac('sha256', process.env.KASHIER_API_KEY || '')
        .update(parts.join('&'))
        .digest('hex');

      const a = Buffer.from(received);
      const b = Buffer.from(expected);
      const signatureOk = a.length === b.length && crypto.timingSafeEqual(a, b);

      if (!signatureOk) {
        console.warn('Kashier callback: invalid signature for order', orderNumber);
      } else if (order.payment_method === 'card' && order.payment_status === 'pending') {
        const paidOk =
          params.get('paymentStatus') === 'SUCCESS' &&
          Number(params.get('amount')) === Number(order.total_amount);

        if (paidOk) {
          await promisePool.query(
            `UPDATE orders
             SET payment_status = 'paid',
                 notes = CONCAT(IFNULL(notes, ''), ?),
                 updated_at = NOW()
             WHERE id = ? AND payment_status = 'pending'`,
            [` [Kashier transaction: ${params.get('transactionId') || 'n/a'}]`, order.id]
          );
        } else {
          await cancelUnpaidOrder(order.id);
        }
      }
    }
  } catch (err) {
    console.error('Kashier callback error:', err);
  }

  // The confirmation page reads the real status from GET /api/orders/:id
  return res.redirect(`${frontend}/checkout/confirmation?order=${redirectId}`);
});

module.exports = router;