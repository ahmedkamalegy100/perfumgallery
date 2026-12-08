// src/components/Bags/Bags.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import { useBrands } from "../../hooks/useBrands";

const Bags = ({ title = "Bags Collection", autoplayDelay = 3500, gender = "women" }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [activeBrand, setActiveBrand] = useState(null);
  const { products: bagsData, loading, error } = useProductsByCategory('bags', { gender });
  const uniqueBrands = useBrands(bagsData);

  if (loading) {
    return (
      <section className="bags py-24 bg-linear-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-950 dark:via-amber-950 dark:to-orange-950">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-12">{title}</h2>
          <div className="flex justify-center items-center h-96">
            <div className="relative">
              <div className="w-24 h-24 border-8 border-amber-200 dark:border-amber-900 rounded-full"></div>
              <div className="absolute top-0 left-0 w-24 h-24 border-8 border-transparent border-t-amber-500 rounded-full animate-spin"></div>
              <div className="absolute top-2 left-2 w-20 h-20 border-8 border-transparent border-t-orange-500 rounded-full animate-spin" style={{ animationDuration: '0.75s', animationDirection: 'reverse' }}></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || bagsData.length === 0) {
    return (
      <section className="bags py-24 bg-linear-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-950 dark:via-amber-950 dark:to-orange-950">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-12">{title}</h2>
          <p className="text-gray-600 dark:text-gray-400">{error || "No bags available"}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bags py-12 sm:py-16 md:py-20 lg:py-24 bg-linear-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-950 dark:via-amber-950 dark:to-orange-950 text-gray-900 dark:text-white transition-all duration-700 relative overflow-hidden">

      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-linear-to-br from-amber-400/30 to-orange-500/20 dark:from-amber-600/15 dark:to-orange-700/10 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute top-1/2 -right-20 w-80 h-80 bg-linear-to-bl from-yellow-400/30 to-amber-500/20 dark:from-yellow-600/15 dark:to-amber-700/10 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-20 left-1/3 w-80 h-80 bg-linear-to-tr from-orange-400/30 to-amber-500/20 dark:from-orange-600/15 dark:to-amber-700/10 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">

        {/* Bold Title Section */}
        <div className="text-center mb-10 sm:mb-14 md:mb-20" data-aos="fade-down">
          <div className="inline-block relative">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2">
              <div className="w-20 h-20 bg-linear-to-br from-amber-400 to-orange-500 dark:from-amber-600 dark:to-orange-700 rounded-2xl rotate-12 opacity-20 animate-pulse"></div>
            </div>
            <p className="text-xs font-black tracking-[0.5em] uppercase text-amber-600 dark:text-amber-400 mb-5">
              Luxury Collection
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-black mb-6 leading-none">
              <span className="bg-linear-to-r from-amber-600 via-orange-600 to-yellow-600 dark:from-amber-400 dark:via-orange-400 dark:to-yellow-400 bg-clip-text text-transparent drop-shadow-2xl">
                {title}
              </span>
            </h2>
            <div className="flex items-center justify-center gap-2 mt-6">
              <div className="h-1 w-20 bg-linear-to-r from-transparent via-amber-500 to-orange-500 rounded-full"></div>
              <div className="w-3 h-3 rounded-full bg-linear-to-br from-amber-500 to-orange-500 animate-ping"></div>
              <div className="w-3 h-3 rounded-full bg-linear-to-br from-amber-500 to-orange-500"></div>
              <div className="h-1 w-20 bg-linear-to-l from-transparent via-orange-500 to-yellow-500 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Bold Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 md:gap-8 mb-20">
          {bagsData.slice(0, 8).map((bag, index) => {
            const routeName = bag.brand?.toLowerCase() || "unknown";
            const isActive = activeIndex === index;

            return (
              <div
                key={bag.code}
                data-aos="zoom-in"
                data-aos-delay={index * 80}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  setActiveIndex(activeIndex === index ? null : index);
                }}
                className="group"
              >
                {/* Bold Card */}
                <div className={`relative bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border-4 transition-all duration-500 ${
                  isActive
                    ? 'border-amber-500 dark:border-amber-600 scale-105 shadow-amber-500/30 dark:shadow-amber-500/20'
                    : 'border-transparent hover:border-orange-300 dark:hover:border-orange-700'
                }`}>

                  {/* Vibrant Top Bar */}
                  <div className="absolute top-0 left-0 right-0 h-2 bg-linear-to-r from-amber-500 via-orange-500 to-yellow-500 z-30"></div>

                  {/* Image Section */}
                  <div className="relative h-64 sm:h-72 md:h-80 lg:h-96 overflow-hidden bg-linear-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
                    <div className={`absolute inset-0 transition-all duration-700 ${
                      isActive ? 'scale-110 rotate-3' : 'scale-100'
                    }`}>
                      <img
                        src={bag.image_front}
                        alt={bag.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Dynamic Overlay */}
                    <div className={`absolute inset-0 bg-linear-to-br transition-all duration-500 ${
                      isActive
                        ? 'from-amber-600/40 via-orange-600/30 to-yellow-600/40'
                        : 'from-black/20 via-transparent to-black/20'
                    }`}></div>

                    {/* Animated Brand Badge */}
                    <div className="absolute top-6 left-6 z-20">
                      <div className={`bg-white dark:bg-gray-900 px-6 py-3 rounded-2xl shadow-2xl border-2 transition-all duration-300 ${
                        isActive
                          ? 'border-amber-500 scale-110 rotate-3'
                          : 'border-gray-200 dark:border-gray-700'
                      }`}>
                        <span className="text-xs font-black bg-linear-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent uppercase tracking-[0.2em]">
                          {bag.brand}
                        </span>
                      </div>
                    </div>

                    {/* Quick Action Button */}
                    <div className={`absolute top-6 right-6 z-20 transition-all duration-500 ${
                      isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
                    }`}>
                      <Link
                        to={`/${gender}/bags/${routeName}`}
                        className="w-14 h-14 rounded-full bg-linear-to-br from-amber-500 to-orange-500 shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300"
                      >
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </Link>
                    </div>

                    {/* Bottom Gradient */}
                    <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-black/60 via-black/30 to-transparent"></div>

                    {/* Price Tag */}
                    <div className="absolute bottom-6 left-6 z-20">
                      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm px-5 py-2 rounded-xl shadow-xl">
                        <p className="text-2xl font-black bg-linear-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                          ${bag.price}
                        </p>
                      </div>
                    </div>

                    {/* Stock Badge */}
                    {bag.stock !== undefined && (
                      <div className="absolute bottom-6 right-6 z-20">
                        <div className={`px-3 py-1 rounded-xl shadow-xl text-xs font-black ${
                          bag.stock > 0
                            ? 'bg-green-500/90 text-white'
                            : 'bg-red-500/90 text-white'
                        }`}>
                          {bag.stock > 0 ? `Stock: ${bag.stock}` : 'Out of Stock'}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content Section */}
                  <div className="p-6 bg-linear-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
                    <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2 line-clamp-2 min-h-14 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-300">
                      {bag.name}
                    </h3>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-mono tracking-wider">
                        {bag.code}
                      </p>
                    </div>
                    <Link to={`/${gender}/bags/${routeName}`} className="block w-full">
                      <div className="w-full py-4 bg-linear-to-r from-amber-500 via-orange-500 to-yellow-500 text-white text-center text-sm font-black rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 uppercase tracking-wider">
                        Explore Now
                      </div>
                    </Link>
                  </div>

                  {/* Corner Accent */}
                  <div className={`absolute bottom-0 right-0 w-32 h-32 bg-linear-to-tl from-amber-500/10 to-transparent transition-all duration-500 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bold Brand Section */}
        <div className="mt-12 sm:mt-16 md:mt-24" data-aos="fade-up">
          <div className="text-center mb-12">
            <div className="inline-block relative">
              <div className="absolute inset-0 bg-linear-to-r from-amber-500/20 via-orange-500/20 to-yellow-500/20 blur-2xl"></div>
              <p className="relative text-xs font-black tracking-[0.5em] uppercase text-amber-600 dark:text-amber-400 mb-3">
                Top Brands
              </p>
              <h3 className="relative text-4xl font-black bg-linear-to-r from-amber-600 via-orange-600 to-yellow-600 bg-clip-text text-transparent">
                Shop by Brand
              </h3>
            </div>
          </div>

          <div className="flex justify-center gap-5 flex-wrap">
            {uniqueBrands.map((brand, index) => (
              <Link
                key={brand}
                to={`/${gender}/bags/${brand}`}
                data-aos="flip-up"
                data-aos-delay={index * 60}
                onMouseEnter={() => setActiveBrand(brand)}
                onMouseLeave={() => setActiveBrand(null)}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  setActiveBrand(activeBrand === brand ? null : brand);
                }}
                className="group"
              >
                <div className={`relative px-10 py-5 bg-white dark:bg-gray-900 rounded-2xl border-4 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden hover:scale-110 active:scale-95 ${
                  activeBrand === brand
                    ? 'border-amber-500 dark:border-amber-600 scale-110'
                    : 'border-transparent'
                }`}>
                  {/* Animated Background */}
                  <div className={`absolute inset-0 bg-linear-to-r transition-all duration-500 ${
                    activeBrand === brand
                      ? 'from-amber-500/20 via-orange-500/20 to-yellow-500/20'
                      : 'from-amber-500/0 via-orange-500/0 to-yellow-500/0'
                  }`}></div>

                  {/* Top Accent Bar */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-amber-500 via-orange-500 to-yellow-500 transition-opacity duration-300 ${
                    activeBrand === brand ? 'opacity-100' : 'opacity-0'
                  }`}></div>

                  {/* Brand Name */}
                  <span className={`relative z-10 text-lg font-black capitalize transition-colors duration-300 tracking-wide ${
                    activeBrand === brand
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-gray-900 dark:text-white'
                  }`}>
                    {brand}
                  </span>

                  {/* Animated Underline */}
                  <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 h-1 bg-linear-to-r from-amber-500 via-orange-500 to-yellow-500 transition-all duration-500 rounded-full ${
                    activeBrand === brand ? 'w-4/5' : 'w-0'
                  }`}></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </section>
  );
};

export default Bags;