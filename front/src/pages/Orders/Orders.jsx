// src/pages/Orders/Orders.jsx - FULLY RESPONSIVE
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaMinus, FaPlus, FaBell } from "react-icons/fa6";
import { IoIosStar } from "react-icons/io";
import { useCart } from "../../context/CartContext";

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

const Orders = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();

  const product = state?.product ?? state?.watch ?? state?.bag ?? state?.perfume ?? state?.item;

  const demoProduct = {
    id: "demo-001", name: "Sample Product", title: "Sample Product", brand: "Demo Brand",
    price: "$0", rating: 90, stars: 4.5, size: "One Size", color: "Black",
    image_front: PLACEHOLDER_IMAGE, stock: 10,
    features: ["Premium quality", "Secure packaging", "30-day returns"],
    description: "This is a demo product.",
  };

  const p = product || demoProduct;

  const rawImages = Array.isArray(p.images) && p.images.length
    ? p.images
    : Array.isArray(p.gallery) && p.gallery.length
      ? p.gallery
      : [p.image_front, p.imageFront, p.image_back, p.imageBack].filter(Boolean);

  const resolved = rawImages.map(resolveImageUrl).filter(Boolean);
  const images = resolved.length ? resolved : [PLACEHOLDER_IMAGE];

  const [selectedImage, setSelectedImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(p.size ?? "One Size");
  const [color, setColor] = useState(p.color ?? (p.colors ? p.colors[0] : "Default"));

  useEffect(() => {
    setSelectedImage(images[0]);
    setQuantity(1);
    setSize(p.size ?? "One Size");
    setColor(p.color ?? (p.colors ? p.colors[0] : "Default"));
  }, [p.id, p.code, images.join("|")]);

  const activeImageSrc = images.includes(selectedImage) ? selectedImage : images[0];

  const stock = p.stock ?? 10;
  const isOutOfStock = stock === 0;
  const isLowStock = stock > 0 && stock <= 5;
  const alreadyInCart = isInCart(p.id, size, color);

  const increaseQuantity = () => { if (quantity < stock) setQuantity((q) => q + 1); };
  const decreaseQuantity = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const handleAddToCart = () => {
    if (isOutOfStock) { alert("Sorry, this item is out of stock!"); return; }
    addToCart({ ...p, image: activeImageSrc, image_front: activeImageSrc }, quantity, size, color);
    navigate("/cart");
  };

  const handleBuyNow = () => {
    if (isOutOfStock) { alert("Sorry, this item is out of stock!"); return; }
    addToCart({ ...p, image: activeImageSrc, image_front: activeImageSrc }, quantity, size, color);
    navigate("/checkout/address");
  };

  const handleNotifyMe = () => {
    const categoryMap = { W: "watches", C: "clothes", B: "bags", P: "perfumes" };
    const category = p.category || categoryMap[p.code?.charAt(0).toUpperCase()] || "general";
    let gender = p.gender;
    if (!gender && p.code) gender = p.code.endsWith("-M") ? "Men" : p.code.endsWith("-W") ? "Women" : null;
    navigate("/notify-me", { state: { product: { ...p, category, gender: gender || "unisex" } } });
  };

  const displayPrice = p.price?.toString().startsWith("$") ? p.price : `$${p.price}`;

  const btnClass = "px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-xl border transition-all text-xs sm:text-sm";
  const activeBtnClass = "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black";
  const inactiveBtnClass = "border-gray-200 dark:border-gray-600 hover:border-gray-400";

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 pb-28 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">

          {/* LEFT: IMAGES */}
          <div className="lg:col-span-7">
            {/* Main image — aspect-ratio responsive */}
            <div className="rounded-2xl sm:rounded-3xl border overflow-hidden bg-white dark:bg-gray-800 shadow relative">
              {isOutOfStock && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                  <span className="text-white text-xl sm:text-3xl font-bold bg-black/40 px-4 py-2 rounded-xl">OUT OF STOCK</span>
                </div>
              )}
              <div className="relative w-full overflow-hidden" style={{ paddingBottom: "75%" }}>
                <img
                  src={activeImageSrc}
                  alt={p.title || p.name}
                  className="absolute inset-0 w-full! h-full! object-contain! bg-gray-50 dark:bg-gray-900 p-3 sm:p-4"
                  onError={handleImageFallback}
                />
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`border rounded-lg sm:rounded-xl h-14 w-14 sm:h-20 sm:w-20 shrink-0 overflow-hidden transition-all ${
                      activeImageSrc === img
                        ? "ring-2 ring-yellow-400 border-yellow-400"
                        : "border-gray-200 dark:border-gray-600 hover:border-gray-400"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`view ${i + 1}`}
                      className="w-full h-full object-cover"
                      onError={handleImageFallback}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="mt-4 sm:mt-6">
              <h3 className="text-base sm:text-lg font-semibold">Product description</h3>
              <p className="mt-2 text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                {p.description ?? p.about ?? "High quality product."}
              </p>
              <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">Features</h4>
                  <ul className="list-disc pl-5 mt-2 text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    {(p.features || ["High quality and durable"]).map((f, idx) => <li key={idx}>{f}</li>)}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-sm sm:text-base">Shipping & Returns</h4>
                  <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">Ships from: <span className="font-semibold">UStore Warehouse</span></p>
                  <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">Return policy: 30 days</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: DETAILS */}
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-20 space-y-4 sm:space-y-6">
              {/* Title & rating */}
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-tight">{p.title || p.name}</h1>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-2">
                  <div className="flex items-center gap-1">
                    <IoIosStar className="text-yellow-400 text-sm sm:text-base" />
                    <span className="font-medium text-sm sm:text-base">{p.stars ?? 4.5}</span>
                  </div>
                  <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">{p.rating ?? 90}% recommend</span>
                  <span className="text-xs sm:text-sm text-gray-500">| SKU: {p.code ?? p.sku ?? `#${p.id ?? "000"}`}</span>
                </div>
              </div>

              {/* Price */}
              <div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold">{displayPrice}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {isOutOfStock ? (
                    <span className="text-xs sm:text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full">Out of Stock</span>
                  ) : isLowStock ? (
                    <span className="text-xs sm:text-sm font-medium text-orange-600 bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">Low Stock – Only {stock} left!</span>
                  ) : (
                    <span className="text-xs sm:text-sm font-medium text-green-600 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full">In Stock ({stock} available)</span>
                  )}
                  <span className="text-xs sm:text-sm text-gray-500">| Sold by <strong>Selection</strong></span>
                </div>
              </div>

              {/* Out of Stock */}
              {isOutOfStock ? (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 sm:p-6">
                  <h3 className="text-base sm:text-lg font-bold text-red-800 dark:text-red-300 mb-2">Currently Unavailable</h3>
                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-4">
                    This product is out of stock. Get notified when it's available again!
                  </p>
                  <button onClick={handleNotifyMe}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm sm:text-base">
                    <FaBell />Notify Me When Available
                  </button>
                </div>
              ) : (
                <>
                  {/* Size & Color */}
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <div className="text-xs sm:text-sm font-semibold mb-2">Size</div>
                      <div className="flex gap-2 flex-wrap">
                        {(p.sizes || [p.size || "One Size"]).map((s, i) => (
                          <button key={i} onClick={() => setSize(s)} className={`${btnClass} ${size === s ? activeBtnClass : inactiveBtnClass}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-semibold mb-2">Color</div>
                      <div className="flex gap-2 flex-wrap">
                        {(p.colors || [p.color || "Default"]).map((c, i) => (
                          <button key={i} onClick={() => setColor(c)} className={`${btnClass} ${color === c ? activeBtnClass : inactiveBtnClass}`}>{c}</button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quantity + CTA */}
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden">
                      <button onClick={decreaseQuantity}
                        className="px-2.5 sm:px-3 py-2.5 sm:py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        <FaMinus className="text-xs sm:text-sm" />
                      </button>
                      <div className="px-3 sm:px-4 py-2 font-semibold text-sm sm:text-base min-w-10 text-center">{quantity}</div>
                      <button onClick={increaseQuantity} disabled={quantity >= stock}
                        className="px-2.5 sm:px-3 py-2.5 sm:py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        <FaPlus className="text-xs sm:text-sm" />
                      </button>
                    </div>
                    <div className="flex-1 grid grid-cols-1 gap-2 sm:gap-3">
                      <button onClick={handleAddToCart}
                        className="w-full border rounded-xl py-2.5 sm:py-3 font-semibold transition text-xs sm:text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                        {alreadyInCart ? "Add Another" : "Add to Cart"}
                      </button>
                      <button onClick={handleBuyNow}
                        className="w-full py-2.5 sm:py-3 rounded-xl font-semibold transition bg-yellow-500 text-black hover:bg-yellow-600 text-xs sm:text-sm">
                        Buy Now
                      </button>
                    </div>
                  </div>

                  {isLowStock && (
                    <p className="text-xs sm:text-sm text-orange-600 font-semibold">⚠️ Hurry! Only {stock} left in stock — order soon.</p>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Buy Bar */}
      {!isOutOfStock && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-2xl p-3 lg:hidden z-50">
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden">
              <button onClick={decreaseQuantity} className="px-3 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                <FaMinus className="text-xs" />
              </button>
              <span className="px-3 font-semibold text-sm">{quantity}</span>
              <button onClick={increaseQuantity} disabled={quantity >= stock}
                className="px-3 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 transition disabled:opacity-50">
                <FaPlus className="text-xs" />
              </button>
            </div>
            <div className="flex-1">
              <div className="text-xs text-gray-500 dark:text-gray-400">Price</div>
              <div className="font-bold text-base sm:text-lg">{displayPrice}</div>
            </div>
            <button onClick={handleAddToCart}
              className="px-4 py-2.5 rounded-xl font-semibold bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-500 text-sm transition hover:bg-gray-50">
              Cart
            </button>
            <button onClick={handleBuyNow}
              className="px-5 py-2.5 rounded-xl font-semibold bg-yellow-500 text-black hover:bg-yellow-600 transition text-sm">
              Buy Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;