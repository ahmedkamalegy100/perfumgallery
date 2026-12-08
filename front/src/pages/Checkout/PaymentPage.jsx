// src/pages/Checkout/PaymentPage.jsx - FULLY RESPONSIVE
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaCreditCard, FaMoneyBillWave, FaMobileAlt, FaLock, FaCheckCircle } from "react-icons/fa";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { address, cart = [], subtotal = 0, shippingFee = 0, total = 0 } = location.state || {};

  const [selectedMethod, setSelectedMethod] = useState(null);
  const [loading, setLoading] = useState(false);

  const paymentMethods = [
    { id: "credit_card", name: "Credit / Debit Card", icon: <FaCreditCard className="text-xl sm:text-3xl" />, description: "Pay securely with your card", subtext: "Visa, Mastercard, Amex", disabled: true },
    { id: "cash_on_delivery", name: "Cash on Delivery", icon: <FaMoneyBillWave className="text-xl sm:text-3xl" />, description: "Pay when you receive your order", subtext: "Pay in cash to the courier" },
    { id: "instapay", name: "InstaPay", icon: <FaMobileAlt className="text-xl sm:text-3xl" />, description: "Instant payment via mobile", subtext: "Fast & secure mobile payment" },
  ];

  const handleMethodSelect = (methodId) => {
    const method = paymentMethods.find((m) => m.id === methodId);
    if (method?.disabled) return;
    setSelectedMethod(methodId);
  };

  // Original flow for Cash on Delivery and InstaPay (unchanged)
  const proceedToConfirmation = () => {
    navigate("/checkout/confirmation", {
      state: { address, cart, subtotal, shippingFee, total, paymentMethod: selectedMethod, paymentData: null },
    });
  };

  // Card only: the server creates the order, then we pay on the gateway's secure page
  const payByCard = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // The server recalculates prices and the total itself, so we only send ids + quantities.
      // NOTE: API_URL already ends with /api in your project, so we don't add it again.
      const res = await fetch(`${API_URL}/payments/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: address,
          items: cart.map((item) => ({
            productId: item.productId || item.id,
            category: item.category,
            quantity: item.quantity || item.qty || 1,
            size: item.size || null,
            color: item.color || null,
          })),
          paymentMethod: "credit_card",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
      if (!data.paymentUrl) throw new Error("Could not start the card payment. Please try again.");

      window.location.href = data.paymentUrl;
    } catch (err) {
      alert(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!selectedMethod) { alert("Please select a payment method"); return; }
    if (selectedMethod === "credit_card") {
      payByCard();
    } else {
      proceedToConfirmation();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-4 sm:py-8 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <span className="text-gray-400">Cart</span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-400">Address</span>
            <span className="text-gray-300">•</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">Payment</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Left: Payment Methods */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Method Selection */}
            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">Select Payment Method</h2>
              <div className="space-y-3 sm:space-y-4">
                {paymentMethods.map((method) => (
                  <div key={method.id} onClick={() => handleMethodSelect(method.id)}
                    aria-disabled={method.disabled}
                    className={`p-3 sm:p-5 rounded-xl border-2 transition-all ${
                      method.disabled
                        ? "cursor-not-allowed opacity-50 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                        : selectedMethod === method.id
                        ? "cursor-pointer border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "cursor-pointer border-gray-200 dark:border-gray-700 hover:border-blue-300"
                    }`}>
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className={selectedMethod === method.id ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}>
                        {method.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{method.name}</h3>
                          {method.disabled && (
                            <span className="text-[10px] sm:text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                              Coming soon
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{method.description}</p>
                        <p className="text-xs text-gray-500 mt-0.5 sm:mt-1">{method.subtext}</p>
                      </div>
                      <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selectedMethod === method.id ? "border-blue-500 bg-blue-500" : "border-gray-300 dark:border-gray-600"
                      }`}>
                        {selectedMethod === method.id && <FaCheckCircle className="text-white text-xs sm:text-sm" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* InstaPay Details */}
            {selectedMethod === "instapay" && (
              <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border-l-4 border-blue-500">
                <h3 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <FaMobileAlt className="text-blue-600" />InstaPay Payment
                </h3>
                <div className="bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 sm:p-6 border-2 border-blue-200 dark:border-blue-800">
                  <div className="text-center mb-4 sm:mb-6">
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 sm:mb-3">Click the link to send money to</p>
                    <p className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400 mb-3 sm:mb-4">miira1981@instapay</p>
                    <a href="https://ipn.eg/S/miira1981/instapay/3SofBv" target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-xl transition-all hover:scale-105 shadow-lg text-sm sm:text-base">
                      <FaMobileAlt />Pay with InstaPay
                    </a>
                  </div>
                  {/* Payment link box */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-3 sm:p-4 border border-gray-200 dark:border-gray-700 mb-4">
                    <p className="text-xs text-gray-500 mb-1 sm:mb-2">Payment Link:</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs sm:text-sm text-blue-600 dark:text-blue-400 bg-gray-50 dark:bg-gray-900 px-2 sm:px-3 py-2 rounded overflow-x-auto">
                        https://ipn.eg/S/miira1981/instapay/3SofBv
                      </code>
                      <button onClick={() => { navigator.clipboard.writeText("https://ipn.eg/S/miira1981/instapay/3SofBv"); alert("Copied!"); }}
                        className="shrink-0 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 px-2 sm:px-3 py-2 rounded text-xs sm:text-sm font-semibold transition">
                        Copy
                      </button>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">Amount to Pay</p>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">EGP {total.toFixed(2)}</p>
                  </div>
                </div>
                <div className="mt-4 p-3 sm:p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-200 font-semibold mb-2">📝 Payment Instructions:</p>
                  <ol className="text-xs sm:text-sm text-yellow-800 dark:text-yellow-200 space-y-1 list-decimal list-inside">
                    <li>Click the "Pay with InstaPay" button above</li>
                    <li>Complete the payment on the InstaPay page</li>
                    <li>Return here and click "Complete Order" below</li>
                  </ol>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2 sm:space-y-3">
              <button onClick={handleContinue} disabled={!selectedMethod || loading}
                className={`w-full font-bold py-3 sm:py-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm sm:text-base ${
                  selectedMethod && !loading ? "bg-red-600 hover:bg-red-700 text-white hover:shadow-lg" : "bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed"
                }`}>
                <FaLock />
                {loading ? "Processing..." : selectedMethod === "credit_card" ? `Pay EGP ${total.toFixed(2)}` : "Complete Order"}
              </button>
              <button onClick={() => navigate("/checkout/address")}
                className="w-full border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 text-gray-700 dark:text-gray-300 font-semibold py-3 sm:py-4 rounded-xl transition-all text-sm sm:text-base">
                ← Back to Address
              </button>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700 sticky top-24">
              <h2 className="text-base sm:text-xl font-bold mb-4 sm:mb-6 text-gray-900 dark:text-white">Order Summary</h2>
              <div className="space-y-2 sm:space-y-3">
                {[
                  { label: "Subtotal", value: `EGP ${subtotal.toFixed(2)}` },
                  { label: "Shipping", value: shippingFee === 0 ? "FREE" : `EGP ${shippingFee.toFixed(2)}` },
                  { label: "Total", value: `EGP ${total.toFixed(2)}`, big: true },
                ].map(({ label, value, big }) => (
                  <div key={label} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-3 sm:p-4">
                    <div className="flex justify-between">
                      <span className={`text-yellow-800 dark:text-yellow-200 font-semibold text-xs sm:text-base ${big ? "font-bold text-sm sm:text-lg" : ""}`}>{label}</span>
                      <span className={`text-yellow-800 dark:text-yellow-200 font-bold text-xs sm:text-base ${big ? "text-sm sm:text-xl" : ""}`}>{value}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 sm:mt-6 text-center">
                <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                  <FaCheckCircle className="text-green-500" /><span>Secure & encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;