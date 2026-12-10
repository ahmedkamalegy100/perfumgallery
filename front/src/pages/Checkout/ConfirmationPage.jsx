// src/pages/Checkout/ConfirmationPage.jsx - FULLY RESPONSIVE (Telegram + WhatsApp)
import React, { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle, FaBox, FaMapMarkerAlt, FaCreditCard, FaEnvelope, FaShoppingBag, FaTelegram } from "react-icons/fa";


const API_URL = import.meta.env.VITE_API_URL || "https://api.perfumgallery.com/api";

// Card payments: the customer comes back from the payment page with only ?order=<id>.
// This turns the saved order into the same data shape the page already uses.
const METHOD_FROM_DB = { card: "credit_card", cash: "cash_on_delivery", instapay: "instapay" };
const round2 = (n) => Math.round(n * 100) / 100;
const mapOrderToState = (o) => ({
  orderNumber: o.order_number,
  paymentStatus: o.payment_status,
  address: {
    fullName: o.shipping_name,
    phone: o.shipping_phone,
    email: o.customer_email || "",
    street: o.shipping_street,
    city: o.shipping_city,
    governorate: o.shipping_region || "",
  },
  cart: (o.items || []).map((i) => ({
    name: i.product_name,
    quantity: i.quantity,
    price: Number(i.price),
    code: i.product_code,
  })),
  subtotal: round2(Number(o.total_amount) - Number(o.shipping_cost || 0)),
  shippingFee: Number(o.shipping_cost || 0),
  total: Number(o.total_amount),
  paymentMethod: METHOD_FROM_DB[o.payment_method] || o.payment_method,
});

const ConfirmationPage = () => {
  const { state: navState } = useLocation();
  const [searchParams] = useSearchParams();
  const orderParam = searchParams.get("order");
  const [fetchedState, setFetchedState] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const state = navState || fetchedState;
  const navigate = useNavigate();
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [telegramSent, setTelegramSent] = useState(false);
  const hasSentNotifications = useRef(false);

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `@media print { nav,header,footer,.navbar,.header,.footer { display:none!important; } .print-hide { display:none!important; } body,.bg-gradient-to-br { background:white!important; } }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    if (navState || !orderParam) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/orders/${encodeURIComponent(orderParam)}`);
        const data = await res.json();
        if (!res.ok || !data.order) throw new Error("Order not found");
        if (!cancelled) setFetchedState(mapOrderToState(data.order));
      } catch (e) {
        console.error(e);
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!navState && orderParam) return; // card return: wait for the order to load
    if (!state || !state.address) navigate("/");
  }, [state, navigate]);

  useEffect(() => {
    if (hasSentNotifications.current) return;
    if (state && state.address && state.paymentStatus !== "failed" && state.paymentStatus !== "pending") {
      hasSentNotifications.current = true;
      sendOrderEmail();
      sendTelegramMessage();
      sendWhatsAppMessage();
    }
  }, [state]);

  const cleanPrice = (priceStr) => {
    if (!priceStr) return 0;
    return parseFloat(String(priceStr).replace(/[$EGP\s,]/g, "")) || 0;
  };

  const getItemPrice = (item) =>
    cleanPrice(item.price) || cleanPrice(item.newPrice) || cleanPrice(item.salePrice) || cleanPrice(item.originalPrice);

  const buildItemsList = (joiner) =>
    state.cart.map((item, i) => {
      let price = getItemPrice(item);
      if (price === 0 && state.subtotal) {
        const totalQty = state.cart.reduce((s, c) => s + (parseInt(c.quantity) || 1), 0);
        price = parseFloat(state.subtotal) / totalQty;
      }
      const qty = parseInt(item.quantity) || 1;
      return `${i + 1}. ${item.name} x ${qty} - EGP ${(price * qty).toFixed(2)}`;
    }).join(joiner);

  const orderNumber = state?.orderNumber || `ORD-${Date.now()}`;
  const orderDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });

  const sendWhatsAppMessage = async () => {
    try {
      const itemsList = buildItemsList("%0A");
      const msg =
        `🛍️ *NEW ORDER RECEIVED!*%0A%0A📋 *Order Number:* ${orderNumber}%0A📅 *Date:* ${orderDate}%0A%0A` +
        `👤 *CUSTOMER INFORMATION*%0AName: ${state.address.fullName}%0AEmail: ${state.address.email || "N/A"}%0APhone: ${state.address.phone}%0A%0A` +
        `📍 *SHIPPING ADDRESS*%0AStreet: ${state.address.street}%0A${state.address.building ? `Building: ${state.address.building}%0A` : ""}` +
        `City: ${state.address.city}%0A%0A🛒 *ORDER ITEMS*%0A${itemsList}%0A%0A` +
        `💳 *PAYMENT INFORMATION*%0APayment Method: ${getPaymentMethodName(state.paymentMethod)}%0A` +
        `Subtotal: EGP ${parseFloat(state.subtotal || 0).toFixed(2)}%0A` +
        `Shipping: ${state.shippingFee === 0 ? "FREE" : `EGP ${parseFloat(state.shippingFee || 0).toFixed(2)}`}%0A` +
        `*TOTAL: EGP ${parseFloat(state.total || 0).toFixed(2)}*`;
      window.open(`https://wa.me/201005566757?text=${msg}`, "_blank");
    } catch (e) { console.error(e); }
  };

  const sendTelegramMessage = async () => {
    try {
      const itemsList = buildItemsList("\n");
      const payMap = { cash_on_delivery: ["💵", "CASH ON DELIVERY", "⚠️ Payment collected on delivery"], instapay: ["💳", "INSTAPAY PAYMENT", "⚠️ Verify payment in InstaPay (miira1981@instapay)"], credit_card: ["💳", "CREDIT CARD PAYMENT", "⚠️ Verify payment in your gateway"] };
      const [emoji, label, action] = payMap[state.paymentMethod] || ["💳", "PAYMENT", ""];
      const message =
        `${emoji} *NEW ORDER RECEIVED!*\n\n🔔 *${label}*\n${action}\n\n📋 *Order Number:* ${orderNumber}\n📅 *Date:* ${orderDate}\n\n` +
        `👤 *CUSTOMER INFORMATION*\nName: ${state.address.fullName}\nPhone: ${state.address.phone}\nEmail: ${state.address.email || "N/A"}\n\n` +
        `📍 *SHIPPING ADDRESS*\nStreet: ${state.address.street}\nCity: ${state.address.city}\n\n` +
        `🛒 *ORDER ITEMS*\n${itemsList}\n\n💰 *PAYMENT SUMMARY*\n` +
        `Subtotal: EGP ${parseFloat(state.subtotal || 0).toFixed(2)}\n` +
        `Shipping: ${state.shippingFee === 0 ? "FREE" : `EGP ${parseFloat(state.shippingFee || 0).toFixed(2)}`}\n` +
        `*TOTAL: EGP ${parseFloat(state.total || 0).toFixed(2)}*`;
      const res = await fetch(`${API_URL}/telegram/order`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (res.ok) setTelegramSent(true);
    } catch (e) { console.error(e); }
  };

  const sendOrderEmail = async () => {
    try {
      const itemsList = buildItemsList("\n");
      const emailMessage = `NEW ORDER RECEIVED!\n==================\nOrder Number: ${orderNumber}\nDate: ${orderDate}\n\nCUSTOMER INFORMATION\n--------------------\nName: ${state.address.fullName}\nEmail: ${state.address.email || "N/A"}\nPhone: ${state.address.phone}\n\nSHIPPING ADDRESS\n----------------\nStreet: ${state.address.street}\nCity: ${state.address.city}\n\nORDER ITEMS\n-----------\n${itemsList}\n\nPAYMENT INFORMATION\n-------------------\nPayment Method: ${getPaymentMethodName(state.paymentMethod)}\nSubtotal: EGP ${parseFloat(state.subtotal || 0).toFixed(2)}\nShipping: ${state.shippingFee === 0 ? "FREE" : `EGP ${parseFloat(state.shippingFee || 0).toFixed(2)}`}\nTOTAL: EGP ${parseFloat(state.total || 0).toFixed(2)}`;
      const formData = new FormData();
      formData.append("_subject", `New Order from ${state.address.fullName} - ${orderNumber}`);
      formData.append("message", emailMessage);
      formData.append("_captcha", "false");
      formData.append("_template", "box");
      const res = await fetch("https://formsubmit.co/ahmedkamalegy100@gmail.com", { method: "POST", body: formData, headers: { Accept: "application/json" } });
      if (res.ok) setEmailSent(true);
      else throw new Error("Email failed");
    } catch (e) { console.error(e); setEmailError(true); }
  };

  const getPaymentMethodName = (method) => ({ credit_card: "Credit/Debit Card", cash_on_delivery: "Cash on Delivery", instapay: "InstaPay" }[method] || method);

  // Back from the card payment page: wait for the order to load
  if (!state) {
    if (orderParam) {
      return (
        <div className="min-h-screen bg-linear-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-3 sm:px-4">
          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400 text-center">
            {loadError ? "We couldn't load your order. Please contact us and mention your order number." : "Loading your order..."}
          </p>
        </div>
      );
    }
    return null;
  }

  // Card payment was not completed
  if (state.paymentStatus === "failed" || state.paymentStatus === "pending") {
    const failed = state.paymentStatus === "failed";
    return (
      <div className="min-h-screen bg-linear-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-3 sm:py-6 px-3 sm:px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-red-500 rounded-full mb-3 sm:mb-4">
            <FaTimesCircle className="text-white text-3xl sm:text-4xl" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">
            {failed ? "Payment Not Completed" : "Confirming Your Payment"}
          </h1>
          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400">
            {failed
              ? "Your card payment didn't go through, so this order was cancelled. You can place the order again or choose another payment method."
              : "We haven't received a confirmation of your payment yet. If you were charged, please contact us and mention your order number."}
          </p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">Order #{orderNumber}</p>
          <div className="max-w-xs mx-auto mt-4 sm:mt-6">
            <Link to="/">
              <button className="w-full bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-lg transition-all hover:shadow-lg">
                Continue Shopping
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-3 sm:py-6 px-3 sm:px-4">
      {/* Print header */}
      <div className="hidden print:block text-center mb-3">
        <h1 className="text-4xl font-bold text-red-600">SELECTION</h1>
      </div>

      <div className="max-w-3xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-4 sm:mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-green-500 rounded-full mb-3 sm:mb-4 animate-bounce">
            <FaCheckCircle className="text-white text-3xl sm:text-4xl" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">Order Confirmed!</h1>
          <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-400">Thank you for your purchase</p>
          <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">Order #{orderNumber}</p>
        </div>

        {/* Notification banners */}
        {emailSent && (
          <div className="bg-green-100 dark:bg-green-900/30 border border-green-400 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 flex items-center gap-3">
            <FaEnvelope className="text-green-600 text-base sm:text-xl shrink-0" />
            <p className="text-green-800 dark:text-green-200 font-semibold text-xs sm:text-base">Order confirmation email sent successfully!</p>
          </div>
        )}
        {emailError && (
          <div className="bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-400 rounded-xl p-3 sm:p-4 mb-4 sm:mb-6 flex items-center gap-3">
            <FaEnvelope className="text-yellow-600 text-base sm:text-xl shrink-0" />
            <p className="text-yellow-800 dark:text-yellow-200 text-xs sm:text-sm">Order received, but email notification failed. We'll contact you soon.</p>
          </div>
        )}

        <div className="space-y-4 sm:space-y-6">
          {/* Shipping Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <FaMapMarkerAlt className="text-blue-600 dark:text-blue-400 text-lg sm:text-2xl" />
              <h2 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">Shipping Information</h2>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3 sm:p-4 space-y-2 sm:space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Full Name</p>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{state.address.fullName}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Phone Number</p>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{state.address.phone}</p>
                </div>
              </div>
              {state.address.email && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">{state.address.email}</p>
                </div>
              )}
              <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Delivery Address</p>
                <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                  {state.address.street}
                  {state.address.building && `, Building ${state.address.building}`}
                  {state.address.floor && `, Floor ${state.address.floor}`}
                  {state.address.apartment && `, Apt ${state.address.apartment}`}
                </p>
                <p className="text-gray-700 dark:text-gray-300 text-sm">
                  {state.address.city}{state.address.governorate && `, ${state.address.governorate}`}
                </p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <FaShoppingBag className="text-purple-600 dark:text-purple-400 text-lg sm:text-2xl" />
              <h2 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">Order Items ({state.cart?.length || 0})</h2>
            </div>
            <div className="space-y-2 sm:space-y-3">
              {state.cart?.map((item, index) => {
                let price = getItemPrice(item);
                if (price === 0 && state.subtotal) {
                  const totalQty = state.cart.reduce((s, c) => s + (parseInt(c.quantity) || 1), 0);
                  price = parseFloat(state.subtotal) / totalQty;
                }
                const qty = parseInt(item.quantity) || 1;
                const code = item.code || "N/A";
                return (
                  <div key={index} className="flex items-center gap-3 sm:gap-4 bg-gray-50 dark:bg-gray-700 rounded-xl p-3 sm:p-4">
                    {item.image && (
                      <img src={item.image} alt={item.name} className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">{item.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Qty: {qty}</p>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Code: {code}</p>
                      <p className="text-xs text-gray-500">EGP {price.toFixed(2)} each</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg whitespace-nowrap">
                        EGP {(price * qty).toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Details */}
          <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
              <FaCreditCard className="text-green-600 dark:text-green-400 text-lg sm:text-2xl" />
              <h2 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">Payment Details</h2>
            </div>
            <div className="space-y-2 sm:space-y-3">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3 sm:p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">Payment Method</p>
                <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-lg">{getPaymentMethodName(state.paymentMethod)}</p>
              </div>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-3 sm:p-4 space-y-2">
                <div className="flex justify-between text-gray-700 dark:text-gray-300 text-sm">
                  <span>Subtotal</span><span className="font-semibold">EGP {parseFloat(state.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700 dark:text-gray-300 text-sm">
                  <span>Shipping Fee</span>
                  <span className="font-semibold">{state.shippingFee === 0 ? "FREE" : `EGP ${parseFloat(state.shippingFee || 0).toFixed(2)}`}</span>
                </div>
                <div className="pt-2 border-t-2 border-yellow-300 dark:border-yellow-700 flex justify-between">
                  <span className="font-bold text-sm sm:text-lg text-gray-900 dark:text-white">Total Paid</span>
                  <span className="font-bold text-lg sm:text-2xl text-green-600 dark:text-green-400">EGP {parseFloat(state.total || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* What's Next */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl sm:rounded-2xl p-4 sm:p-6">
            <h3 className="font-bold text-blue-900 dark:text-blue-200 mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
              <FaBox className="text-base sm:text-xl" />What's Next?
            </h3>
            <ul className="space-y-1.5 sm:space-y-2 text-blue-800 dark:text-blue-300 text-sm">
              {["You'll receive an order confirmation email shortly", "We'll notify you when your order ships", "Expected delivery: 3-5 business days"].map((t) => (
                <li key={t} className="flex items-start gap-2"><span className="text-blue-600 dark:text-blue-400 shrink-0">✓</span><span>{t}</span></li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 print-hide">
            <Link to="/" className="flex-1">
              <button className="w-full bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-lg transition-all hover:shadow-lg">
                Continue Shopping
              </button>
            </Link>
            <button onClick={() => window.print()}
              className="flex-1 border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 text-gray-700 dark:text-gray-300 py-3 sm:py-4 rounded-xl font-semibold transition-all text-sm sm:text-base">
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPage;