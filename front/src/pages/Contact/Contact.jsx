// src/pages/Contact/Contact.jsx - FULLY RESPONSIVE
import React, { useState, useEffect } from "react";
import {
  FaTelegram,
  FaWhatsapp,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
} from "react-icons/fa";

const Contact = () => {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "" });
  const [sendMethod, setSendMethod] = useState("telegram");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [clientInfo, setClientInfo] = useState(null);

  const TELEGRAM_BOT_TOKEN = "8569799627:AAGefB4FsdxBBzyiH_K8BH2ESIpYYk0swqQ";
  const TELEGRAM_CHAT_ID = "8397935689";

  useEffect(() => {
    const fetchClientInfo = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        setClientInfo({ ip: data.ip, country: data.country_name, city: data.city, region: data.region, isp: data.org });
      } catch (err) {
        console.error("IP fetch failed:", err);
      }
    };
    fetchClientInfo();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const sendToTelegram = async () => {
    const text = `
🆕 New Contact Message

👤 Name: ${formData.name}
📧 Email: ${formData.email}
📱 Phone: ${formData.phone}

🌍 Visitor Info:
IP: ${clientInfo?.ip || "Unknown"}
Country: ${clientInfo?.country || "Unknown"}
City: ${clientInfo?.city || "Unknown"}
Region: ${clientInfo?.region || "Unknown"}
ISP: ${clientInfo?.isp || "Unknown"}

💬 Message:
${formData.message}
    `;
    try {
      const response = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }) }
      );
      const data = await response.json();
      if (data.ok) {
        setStatus({ type: "success", message: "Message sent successfully via Telegram! ✅" });
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        setStatus({ type: "error", message: "Failed to send message. Please try again." });
      }
    } catch (error) {
      console.error("Telegram error:", error);
      setStatus({ type: "error", message: "Network error. Please check your connection." });
    }
  };

  const sendToWhatsApp = () => {
    const whatsappNumber = "201005566757";
    const text = `Hi! I'm ${formData.name}\n\nEmail: ${formData.email}\nPhone: ${formData.phone}\nIP: ${clientInfo?.ip || "Unknown"}\nRegion: ${clientInfo?.region || "Unknown"}\nISP: ${clientInfo?.isp || "Unknown"}\n\nMessage:\n${formData.message}`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setStatus({ type: "success", message: "Opening WhatsApp... ✅" });
    setFormData({ name: "", email: "", phone: "", message: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    if (!formData.name || !formData.email || !formData.message) {
      setStatus({ type: "error", message: "Please fill in all required fields." });
      return;
    }
    sendMethod === "telegram" ? sendToTelegram() : sendToWhatsApp();
  };

  const inputClass =
    "w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border border-gray-300 dark:border-gray-600 " +
    "bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm sm:text-base " +
    "focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all";

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800
                    pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-20">
      <div className="container mx-auto px-3 sm:px-4">

        {/* ── Header ── */}
        <div className="text-center mb-8 sm:mb-10 md:mb-12" data-aos="fade-down">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
            Get in Touch
          </h1>
          <p className="text-sm sm:text-base md:text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto px-2">
            Have a question or want to work together? We'd love to hear from you!
          </p>
        </div>

        {/* ── Form Card ── */}
        <div
          className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-xl
                     p-5 sm:p-6 md:p-8 w-full max-w-2xl mx-auto"
          data-aos="fade-up"
        >
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">
            Send us a Message
          </h2>

          {/* Status banner */}
          {status.message && (
            <div className={`mb-4 sm:mb-6 p-3 sm:p-4 rounded-lg text-xs sm:text-sm md:text-base ${
              status.type === "success"
                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
            }`}>
              {status.message}
            </div>
          )}

          {/* Send Method Toggle */}
          <div className="mb-4 sm:mb-6">
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 sm:mb-3">
              Choose how to send:
            </label>
            {/* Stack on very small, side-by-side on xs+ */}
            <div className="flex flex-col xs:flex-row gap-2 sm:gap-3 md:gap-4">
              <button
                type="button"
                onClick={() => setSendMethod("telegram")}
                className={`flex-1 flex items-center justify-center gap-2
                            py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-semibold
                            transition-all text-sm sm:text-base min-h-11 ${
                  sendMethod === "telegram"
                    ? "bg-blue-500 text-white shadow-lg scale-[1.02]"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                <FaTelegram className="text-lg sm:text-xl shrink-0" />
                Telegram
              </button>
              <button
                type="button"
                onClick={() => setSendMethod("whatsapp")}
                className={`flex-1 flex items-center justify-center gap-2
                            py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-semibold
                            transition-all text-sm sm:text-base min-h-11 ${
                  sendMethod === "whatsapp"
                    ? "bg-green-500 text-white shadow-lg scale-[1.02]"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                <FaWhatsapp className="text-lg sm:text-xl shrink-0" />
                WhatsApp
              </button>
            </div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input type="text" name="name" value={formData.name} onChange={handleChange}
                placeholder="John Doe" required className={inputClass} />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input type="email" name="email" value={formData.email} onChange={handleChange}
                placeholder="john@example.com" required className={inputClass} />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Phone
              </label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                placeholder="+20 123 456 7890" className={inputClass} />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea name="message" value={formData.message} onChange={handleChange}
                rows="4" sm:rows="5" required placeholder="Tell us about your inquiry..."
                className={`${inputClass} resize-none`} />
            </div>

            <button
              type="submit"
              className={`w-full py-3 sm:py-4 rounded-lg font-bold text-white transition-all
                          text-sm sm:text-base hover:opacity-90 hover:shadow-lg min-h-12 ${
                sendMethod === "telegram"
                  ? "bg-linear-to-r from-blue-500 to-blue-600"
                  : "bg-linear-to-r from-green-500 to-green-600"
              }`}
            >
              {sendMethod === "telegram" ? "Send via Telegram" : "Send via WhatsApp"}
            </button>
          </form>
        </div>

        {/* ── Contact Info Cards ── */}
        <div
          className="mt-6 sm:mt-8 md:mt-10 grid grid-cols-1 xs:grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto"
          data-aos="fade-up"
          data-aos-delay="200"
        >
          {[
            { icon: <FaMapMarkerAlt className="text-blue-500 text-base sm:text-lg" />, label: "Address", value: "Madinet Nasr, Cairo" },
            { icon: <FaPhone        className="text-blue-500 text-base sm:text-lg" />, label: "Phone",   value: "02 01005532183" },
            { icon: <FaEnvelope     className="text-blue-500 text-base sm:text-lg" />, label: "Email",   value: "contact@selection.com" },
          ].map(({ icon, label, value }) => (
            <div key={label}
              className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 shadow-md
                         flex items-center gap-3 xs:flex-col xs:items-center xs:text-center xs:gap-2">
              <div className="shrink-0">{icon}</div>
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</p>
                <p className="text-xs sm:text-sm text-gray-900 dark:text-white font-medium">{value}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Contact;