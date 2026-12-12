// src/pages/Product/ProductPages.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProduct } from "../../hooks/useProducts";
import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../utils/formatPrice";

const PLACEHOLDER_IMAGE = "/assets/placeholder/placeholder-1.png";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

const resolveImageUrl = (imgPath) => {
  if (!imgPath || typeof imgPath !== "string") return "";
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  if (imgPath.startsWith("/uploads/")) return `${BACKEND_ORIGIN}${imgPath}`;
  return imgPath;
};

const handleImageFallback = (e) => {
  const img = e.currentTarget;
  img.onerror = null;
  if (!img.src.endsWith(PLACEHOLDER_IMAGE)) {
    img.src = PLACEHOLDER_IMAGE;
  }
};

const ProductPage = () => {
  const { category = "watches", code } = useParams();
  const decodedCode = code ? decodeURIComponent(code) : "";
  const { product, loading, error } = useProduct(category, decodedCode);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const rawImages = Array.isArray(product?.images) && product.images.length
    ? product.images
    : Array.isArray(product?.gallery) && product.gallery.length
      ? product.gallery
      : [product?.image_front, product?.image_back].filter(Boolean);

  const images = rawImages.map(resolveImageUrl).filter(Boolean);

  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    setActiveImg(0);
  }, [decodedCode, images.join("|")]);

  if (loading) {
    return <div className="pt-28 pb-16 text-center">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="pt-28 pb-16 text-center space-y-4">
        <p className="text-lg font-semibold">Product not found.</p>
        <Link
          to="/"
          className="inline-block bg-black text-white px-5 py-2.5 rounded-full text-sm"
        >
          Back to Store
        </Link>
      </div>
    );
  }

  const specs = [
    ["Brand", product.brand],
    ["Product Code", product.code],
    ["Gender", product.gender],
    ["Movement", product.movement_type],
    ["Case Diameter", product.case_diameter],
    ["Case Material", product.case_material],
    ["Dial Color", product.dial_color],
    ["Strap Material", product.strap_material],
    ["Water Resistance", product.water_resistance],
  ].filter(([, val]) => val);

  const safeActiveImg = activeImg < images.length ? activeImg : 0;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Multiple Pictures Gallery */}
          <div className="md:col-span-7 space-y-4">
            <div className="relative w-full min-h-[420px] sm:min-h-[520px] lg:min-h-[580px] rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-center p-4 sm:p-6">
              <img
                src={images[safeActiveImg] || PLACEHOLDER_IMAGE}
                alt={`${product.name} view ${safeActiveImg + 1}`}
                className="max-h-[520px] w-auto max-w-full object-contain"
                onError={handleImageFallback}
              />
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition bg-gray-50 dark:bg-gray-800 flex items-center justify-center p-1 ${
                      safeActiveImg === idx
                        ? "border-black dark:border-yellow-400"
                        : "border-gray-200 dark:border-gray-700 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain"
                      onError={handleImageFallback}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Description */}
          <div className="md:col-span-5 flex flex-col gap-4">
            {product.brand && (
              <span className="text-xs uppercase tracking-wider font-semibold text-gray-500 dark:text-gray-400">
                {product.brand}
              </span>
            )}

            <h1 className="text-2xl sm:text-3xl font-bold">{product.name}</h1>

            <div className="flex items-center gap-4">
              <span className="text-2xl font-bold">
                {product.price != null ? formatPrice(product.price) : ""}
              </span>
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  product.stock > 0
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
            </div>

            {product.description && (
              <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                {product.description}
              </p>
            )}

            {specs.length > 0 && (
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-1">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-3">
                  Specifications
                </h2>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {specs.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
                      <dd className="font-medium capitalize">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-3">
              {product.stock > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-xl transition"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/orders", { state: { product } })}
                    className="bg-black hover:bg-gray-800 text-white font-semibold px-6 py-3 rounded-xl transition"
                  >
                    Buy Now
                  </button>
                </>
              ) : (
                <Link
                  to="/notify-me"
                  state={{ product }}
                  className="bg-black text-white font-semibold px-6 py-3 rounded-xl transition"
                >
                  Notify Me When Available
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;