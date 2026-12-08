const crypto = require("crypto");

router.post("/api/payments/card/start", async (req, res) => {
  // 1. Build the order and compute the total on the SERVER from your DB prices
  const order = await Order.create({ /* items, address, shipping, total */ status: "pending" });

  const mid = process.env.KASHIER_MID;
  const orderId = String(order._id);
  const amount = order.total.toFixed(2);
  const currency = "EGP";

  // 2. Sign it with your Kashier API key
  const path = `/?payment=${mid}.${orderId}.${amount}.${currency}`;
  const hash = crypto
    .createHmac("sha256", process.env.KASHIER_API_KEY)
    .update(path)
    .digest("hex");

  // 3. Build the hosted page link
  const params = new URLSearchParams({
    merchantId: mid,
    orderId,
    amount,
    currency,
    hash,
    mode: process.env.KASHIER_MODE, // "test" while developing, "live" later
    merchantRedirect: `${process.env.FRONTEND_URL}/checkout/confirmation?order=${orderId}`,
    allowedMethods: "card",
    display: "en",
  });

  res.json({ paymentUrl: `https://payments.kashier.io/?${params}` });
});

// look at PaymentPage-with_KASHIER.jsx in the front  src/pages/Checkout/PaymentPage-with_KASHIER.jsx -->