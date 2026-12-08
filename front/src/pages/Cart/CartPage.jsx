// src/pages/Cart/CartPage.jsx - FULLY RESPONSIVE
import React from "react";
import { useCart } from "../../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { FaHeart, FaShippingFast, FaLock } from "react-icons/fa";
import { IoMdArrowBack } from "react-icons/io";
import { MdDelete } from "react-icons/md";




const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, getSubtotal } = useCart();
  const navigate = useNavigate();
  const subtotal = getSubtotal();

  const handleQuantityChange = (cartId, newQty) => {
    if (newQty > 0 && updateQuantity) updateQuantity(cartId, newQty);
  };

  return (
    <div className="min-h-screen section">
      {/* Header */}
      <div className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40 shadow-sm">
        <div className="app-container -mt-10 py-3 sm:py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-brand-yellow transition-all group"
          >
            <IoMdArrowBack className="text-lg sm:text-xl group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium text-sm sm:text-base">Continue Shopping</span>
          </button>
        </div>
      </div>

      <div className="app-container py-5 sm:py-8 pb-32 lg:pb-8">
        {/* Title */}
        <div className="text-center mb-6 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-3 text-gray-900 dark:text-white">
            Shopping Cart
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            {cart.length} {cart.length === 1 ? "item" : "items"} in your luxury selection
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl shadow-xl p-8 sm:p-12 text-center border border-gray-100 dark:border-gray-700">
              <div className="w-28 h-28 sm:w-40 sm:h-40 mx-auto mb-6 sm:mb-8 bg-linear-to-br from-brand-yellow/20 to-brand-yellow/5 rounded-full flex items-center justify-center">
                <svg className="w-14 h-14 sm:w-20 sm:h-20 text-brand-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h2 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-3 text-gray-900 dark:text-white">Your cart awaits</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 text-sm sm:text-lg">Begin your luxury shopping experience</p>
              <Link to="/">
                <button className="bg-brand-yellow hover:bg-yellow-500 text-black font-bold px-8 sm:px-10 py-3 sm:py-4 rounded-full transition-all shadow-lg text-sm sm:text-base">
                  Explore Collections
                </button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4 sm:space-y-6">
              {cart.map((item, index) => {
                const stock = item.stock ?? 10;
                const isOutOfStock = stock === 0;
                const isLowStock = stock > 0 && stock <= 5;
                const quantity = item.quantity || 1;
                const itemPrice = parseFloat(item.price.replace(/[^0-9.]/g, "")) || 0;
                const itemTotal = itemPrice * quantity;

                return (
                  <div
                    key={item.cartId}
                    className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 dark:border-gray-700 group"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="p-3 sm:p-5 md:p-6">
                      <div className="flex gap-3 sm:gap-5">
                        {/* Image */}
                        <div className="w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 shrink-0 rounded-lg sm:rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 group-hover:border-brand-yellow transition-all duration-500">
                          <img
                            src={item.imageFront || item.image || item.img || item.images?.[0] || item.thumbnail || "/placeholder.png"}
                            alt={item.name || item.title}
                            className="w-full h-full object-contain p-1 sm:p-2 group-hover:scale-110 transition-transform duration-700"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f3f4f6" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="14" fill="%239ca3af"%3ENo Image%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col min-w-0">
                          <div className="flex justify-between gap-2 mb-2">
                            <div className="flex-1 min-w-0">
                              {(item.code || item.brand) && (
                                <p className="text-xs font-semibold text-brand-yellow mb-1 tracking-wider uppercase truncate">
                                  {item.code || item.brand}
                                </p>
                              )}
                              <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2 leading-tight line-clamp-2 group-hover:text-brand-yellow transition-colors">
                                {item.name || item.title}
                              </h3>
                              {/* Size & Color */}
                              <div className="flex flex-wrap gap-1 sm:gap-3 text-xs text-gray-600 dark:text-gray-400 mb-2">
                                {item.size && (
                                  <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full font-semibold">
                                    Size: {item.size}
                                  </span>
                                )}
                                {item.color && (
                                  <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded-full font-semibold">
                                    Color: {item.color}
                                  </span>
                                )}
                              </div>
                              {/* Stock */}
                              {isOutOfStock ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-full">
                                  <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse"></span>Out of Stock
                                </span>
                              ) : isLowStock ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-full">
                                  <span className="w-1.5 h-1.5 bg-orange-600 rounded-full animate-pulse"></span>Only {stock} Left
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">
                                  <span className="w-1.5 h-1.5 bg-green-600 rounded-full"></span>In Stock
                                </span>
                              )}
                            </div>

                            {/* Price */}
                            <div className="text-right shrink-0">
                              <div className="text-base sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
                                EGP {itemTotal.toFixed(0)}
                              </div>
                              {quantity > 1 && (
                                <p className="text-xs text-gray-500 mt-0.5 whitespace-nowrap">
                                  {quantity} × {itemPrice.toFixed(0)}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center justify-between mt-auto pt-2 sm:pt-4 border-t border-gray-200 dark:border-gray-700">
                            {/* Qty */}
                            <div className="flex items-center border-2 border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden hover:border-brand-yellow transition-colors">
                              <button
                                onClick={() => handleQuantityChange(item.cartId, quantity - 1)}
                                className="px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 hover:bg-brand-yellow hover:text-black transition-colors disabled:opacity-30 font-bold text-sm sm:text-lg"
                                disabled={isOutOfStock || quantity <= 1}
                              >−</button>
                              <span className="px-2 sm:px-4 md:px-6 py-1.5 sm:py-2 font-bold text-sm sm:text-lg border-x-2 border-gray-200 dark:border-gray-600 min-w-8 sm:min-w-16 text-center">
                                {quantity}
                              </span>
                              <button
                                onClick={() => handleQuantityChange(item.cartId, quantity + 1)}
                                className="px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 hover:bg-brand-yellow hover:text-black transition-colors disabled:opacity-30 font-bold text-sm sm:text-lg"
                                disabled={isOutOfStock || quantity >= stock}
                              >+</button>
                            </div>

                            {/* Buttons */}
                            <div className="flex items-center gap-1 sm:gap-3">
                              <button className="flex items-center gap-1 text-xs sm:text-sm text-gray-500 hover:text-red-500 transition-colors px-2 sm:px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                                <FaHeart className="text-xs sm:text-sm" />
                                <span className="hidden sm:inline">Wishlist</span>
                              </button>
                              <button
                                onClick={() => removeFromCart(item.cartId)}
                                className="flex items-center gap-1 text-xs sm:text-sm font-semibold text-red-600 hover:text-red-700 transition-colors px-2 sm:px-3 md:px-4 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <MdDelete className="text-sm sm:text-lg" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 space-y-4 sm:space-y-6">
                <div className="bg-linear-to-br from-gray-900 to-gray-800 rounded-xl sm:rounded-2xl shadow-2xl p-5 sm:p-8 text-white">
                  <h2 className="text-lg sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-2">
                    <FaLock className="text-brand-yellow" />Order Summary
                  </h2>
                  <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                    <div className="flex justify-between text-gray-300 text-sm sm:text-base">
                      <span>Subtotal</span>
                      <span className="font-bold">EGP {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-2 sm:p-3">
                      <p className="text-blue-300 text-xs sm:text-sm flex items-center gap-2">
                        <FaShippingFast className="shrink-0" />
                        <span>Shipping added according to distance</span>
                      </p>
                    </div>
                  </div>
                  <Link to="/checkout/address">
                    <button className="w-full bg-brand-yellow hover:bg-yellow-500 text-black font-bold py-3 sm:py-4 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm sm:text-lg">
                      <FaLock />Proceed to Checkout
                    </button>
                  </Link>
                  <div className="mt-4 sm:mt-6 flex items-center justify-center gap-3">
                    <img src="/assets/ui/visa.png" alt="Visa" className="h-4 sm:h-6 opacity-70" />
                    <img src="/assets/ui/mastercard.png" alt="Mastercard" className="h-4 sm:h-6 opacity-70" />
                    <img src="/assets/ui/paypal.png" alt="PayPal" className="h-4 sm:h-6 opacity-70" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base text-gray-900 dark:text-white">Why Shop With Us</h3>
                  <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    {["Secure payments & data protection","Fast delivery within 3-7 business days","30-day hassle-free returns","24/7 customer support"].map((b) => (
                      <div key={b} className="flex items-start gap-2">
                        <span className="text-green-500 shrink-0">✓</span><span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Checkout Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-2xl p-3 sm:p-4 lg:hidden z-50">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-gray-500">Subtotal</p>
              <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">EGP {subtotal.toFixed(2)}</p>
              <p className="text-xs text-gray-500 italic">+ shipping</p>
            </div>
            <Link to="/checkout/address" className="flex-1 max-w-[180px]">
              <button className="w-full bg-brand-yellow hover:bg-yellow-500 text-black font-bold py-3 sm:py-4 rounded-xl transition-all shadow-lg text-sm sm:text-base">
                Checkout
              </button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;