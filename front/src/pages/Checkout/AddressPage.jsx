// src/pages/Checkout/AddressPage.jsx - FULLY RESPONSIVE
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { FaShippingFast, FaHeadset, FaLock } from "react-icons/fa";

const AddressPage = () => {
  const navigate = useNavigate();
  const { cart } = useCart();

  const [address, setAddress] = useState({ fullName: "", phone: "", country: "", city: "", street: "" });

  const countries = [
    "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia","Australia","Austria",
    "Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin",
    "Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso",
    "Burundi","Cambodia","Cameroon","Canada","Cape Verde","Central African Republic","Chad","Chile",
    "China","Colombia","Comoros","Congo","Costa Rica","Croatia","Cuba","Cyprus","Czech Republic",
    "Denmark","Djibouti","Dominica","Dominican Republic","East Timor","Ecuador","Egypt","El Salvador",
    "Equatorial Guinea","Eritrea","Estonia","Ethiopia","Fiji","Finland","France","Gabon","Gambia",
    "Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana",
    "Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel",
    "Italy","Ivory Coast","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait",
    "Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania",
    "Luxembourg","Macedonia","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta",
    "Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia",
    "Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands",
    "New Zealand","Nicaragua","Niger","Nigeria","Norway","Oman","Pakistan","Palau","Panama",
    "Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania",
    "Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines",
    "Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles",
    "Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa",
    "South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Swaziland","Sweden",
    "Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Togo","Tonga",
    "Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine",
    "United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu",
    "Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
  ];

  const egyptianCities = {
    "Cairo": 65, "Giza": 65, "Alexandria": 80, "Alexandria's districts": 130,
    "Sharqia": 85, "Dakahlia": 85, "Ismailia": 85, "Beheira": 85, "Suez": 85,
    "Port Said": 85, "Damietta": 85, "Gharbia": 85, "Faiyum": 95, "Qalyubia": 85,
    "Kafr El Sheikh": 85, "Monufia": 85, "Aswan": 120, "Luxor": 120, "Qena": 95,
    "Sohag": 95, "Beni Suef": 95, "Assiut": 95, "Minya": 95, "New Cairo": 70,
    "Maadi": 70, "El Rehaab": 70, "Six October": 70, "Madenty": 70,
    "Matruh": 130, "New Valley": 130, "South Sinai": 130, "Red Sea": 130,
  };

  const subtotal = cart.reduce((sum, item) => {
    const price = parseFloat(String(item.price || 0).replace(/[^0-9.-]+/g, "")) || 0;
    return sum + price * (item.quantity || 1);
  }, 0);

  const calculateShipping = () => {
    if (!address.country) return 0;
    if (address.country === "Egypt") return egyptianCities[address.city] || 85;
    return 1500;
  };

  const shippingFee = calculateShipping();
  const total = subtotal + shippingFee;

  const handleNext = () => {
    if (!address.fullName || !address.phone || !address.country || !address.city || !address.street) {
      alert("Please fill out all fields");
      return;
    }
    navigate("/checkout/payment", { state: { address, cart, subtotal, shippingFee, total } });
  };

  const inputClass = "w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-all text-sm sm:text-base";
  const labelClass = "block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 sm:mb-2";

  return (
    <div className="min-h-screen section">
      {/* Progress Bar */}
      <div className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40 shadow-sm">
        <div className="app-container -mt-10 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <Link to="/cart" className="text-gray-700 dark:text-gray-300 hover:text-brand-yellow transition-all font-medium">Cart</Link>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span className="font-bold text-brand-yellow">Address</span>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <span className="text-gray-400 font-medium">Payment</span>
          </div>
        </div>
      </div>

      <div className="app-container py-5 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
          {/* ── LEFT: FORM ── */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Support Card */}
            <div className="bg-linear-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="bg-blue-600 dark:bg-blue-500 p-3 sm:p-4 rounded-full shrink-0">
                  <FaHeadset className="text-white text-lg sm:text-2xl" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white mb-0.5 sm:mb-1">Selection Support</h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                    Need help with your order? Our team is here 24/7
                  </p>
                </div>
                <button className="shrink-0 bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all text-xs sm:text-base">
                  Get Help
                </button>
              </div>
            </div>

            {/* Shipping Address Form */}
            <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-lg p-5 sm:p-8 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
                <FaShippingFast className="text-xl sm:text-2xl text-blue-600 dark:text-blue-400" />
                <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">Shipping Address</h2>
              </div>

              <div className="space-y-4 sm:space-y-5">
                <div>
                  <label className={labelClass}>Full Name <span className="text-red-500">*</span></label>
                  <input type="text" placeholder="Enter your full name" value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })} className={inputClass} />
                </div>

                <div>
                  <label className={labelClass}>Phone Number <span className="text-red-500">*</span></label>
                  <input type="tel" placeholder="Enter your phone number" value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })} className={inputClass} />
                </div>

                <div>
                  <label className={labelClass}>Country <span className="text-red-500">*</span></label>
                  <select value={address.country}
                    onChange={(e) => setAddress({ ...address, country: e.target.value, city: "" })}
                    className={`${inputClass} appearance-none cursor-pointer`}>
                    <option value="">Select your country</option>
                    {countries.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>City <span className="text-red-500">*</span></label>
                  {address.country === "Egypt" ? (
                    <select value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      className={`${inputClass} appearance-none cursor-pointer`}>
                      <option value="">Select your city</option>
                      {Object.keys(egyptianCities).sort().map((city) => (
                        <option key={city} value={city}>{city} (Shipping: EGP {egyptianCities[city]})</option>
                      ))}
                    </select>
                  ) : (
                    <input type="text" placeholder="Enter your city" value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })} className={inputClass} />
                  )}
                </div>

                <div>
                  <label className={labelClass}>Street Address <span className="text-red-500">*</span></label>
                  <input type="text" placeholder="Enter your street address" value={address.street}
                    onChange={(e) => setAddress({ ...address, street: e.target.value })} className={inputClass} />
                </div>

                {/* Shipping info */}
                {address.country && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl p-3 sm:p-4">
                    <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200 text-sm sm:text-base">
                      <FaShippingFast className="text-base sm:text-xl shrink-0" />
                      <div>
                        <p className="font-semibold">Shipping to: {address.country}</p>
                        {address.country === "Egypt" && address.city && (
                          <p className="text-xs sm:text-sm">{address.city} — EGP {egyptianCities[address.city] || 85}</p>
                        )}
                        {address.country !== "Egypt" && (
                          <p className="text-xs sm:text-sm">International Shipping — EGP 1500</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <button type="button" onClick={handleNext}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 sm:py-4 rounded-xl transition-all hover:shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base">
                  <FaLock />Continue to Payment
                </button>

                <button type="button" onClick={() => navigate("/cart")}
                  className="w-full border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 text-gray-700 dark:text-gray-300 font-semibold py-3 sm:py-4 rounded-xl transition-all text-sm sm:text-base">
                  ← Back to Cart
                </button>
              </div>
            </div>
          </div>

          {/* ── RIGHT: ORDER SUMMARY ── */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4 sm:space-y-6">
              <div className="bg-linear-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-xl sm:rounded-2xl shadow-2xl p-5 sm:p-8 text-white">
                <h2 className="text-lg sm:text-2xl font-bold mb-4 sm:mb-6 flex items-center gap-2">
                  <FaLock className="text-brand-yellow text-sm sm:text-base" />Order Summary
                </h2>

                {/* Cart items preview */}
                <div className="mb-4 space-y-3 max-h-48 sm:max-h-56 overflow-y-auto pr-1 sm:pr-2">
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-2 sm:gap-3 pb-3 border-b border-gray-700">
                      <img
                        src={item.imageFront || item.images?.[0]}
                        alt={item.name || item.title}
                        className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg border border-gray-600"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-gray-300 truncate">{item.name || item.title}</h4>
                        <p className="text-xs text-gray-500">Code: {item.code || 1}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity || 1}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price rows */}
                {[
                  { label: "Subtotal", value: `EGP ${subtotal.toFixed(2)}` },
                  { label: "Shipping", value: shippingFee === 0 ? "FREE" : `EGP ${shippingFee.toFixed(2)}` },
                  { label: "Total", value: `EGP ${total.toFixed(2)}`, bold: true },
                ].map(({ label, value, bold }) => (
                  <div key={label} className="bg-brand-yellow rounded-xl px-3 py-3 sm:py-4 mb-2">
                    <div className="flex justify-between">
                      <span className={`text-yellow-800 ${bold ? "font-bold text-sm sm:text-lg" : "font-semibold text-xs sm:text-base"}`}>{label}</span>
                      <span className={`text-yellow-800 font-bold ${bold ? "text-sm sm:text-xl" : "text-xs sm:text-base"}`}>{value}</span>
                    </div>
                  </div>
                ))}

                <div className="mt-4 sm:mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <FaLock className="text-xs" /><span>Secure Checkout • SSL Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressPage;