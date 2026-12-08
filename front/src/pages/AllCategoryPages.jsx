// src/pages/AllCategoryPages.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

// =========================
// WOMEN'S CLOTHES PAGE
// =========================
export const WomenClothes = () => {
  const navigate = useNavigate();
  const clothesBrands = [
    { name: "Dolce & Gabbana", link: "/women/clothes/dolce-gabbana" },
    { name: "Michael Kors",    link: "/women/clothes/mk" },
    { name: "Valentino",       link: "/women/clothes/valentino" },
    { name: "Armani",          link: "/women/clothes/armani" },
  ];
  return (
    <div className="min-h-screen bg-pink-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-16">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-pink-600 dark:text-pink-400 mb-3 sm:mb-4">Women's Clothes</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg">Explore our luxury clothing collection for women</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {clothesBrands.map((brand) => (
            <div key={brand.link} onClick={() => navigate(brand.link)}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105">
              <div className="aspect-square bg-linear-to-br from-pink-100 to-pink-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6 md:p-8">
                <div className="text-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">{brand.name}</h3>
                  <p className="text-pink-600 dark:text-pink-400 font-semibold text-sm sm:text-base">View Collection →</p>
                </div>
              </div>
              <div className="absolute inset-0 bg-pink-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================
// WOMEN'S PERFUMES PAGE
// =========================
export const WomenPerfumes = () => {
  const navigate = useNavigate();
  const perfumeBrands = [
    { name: "Dior",   link: "/women/perfumes/dior" },
    { name: "Chanel", link: "/women/perfumes/chanel" },
    { name: "Armani", link: "/women/perfumes/armani" },
    { name: "Oud",    link: "/women/perfumes/oud" },
  ];
  return (
    <div className="min-h-screen bg-pink-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-16">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-pink-600 dark:text-pink-400 mb-3 sm:mb-4">Women's Perfumes</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg">Explore our luxury perfume collection for women</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {perfumeBrands.map((brand) => (
            <div key={brand.link} onClick={() => navigate(brand.link)}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105">
              <div className="aspect-square bg-linear-to-br from-pink-100 to-pink-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6 md:p-8">
                <div className="text-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">{brand.name}</h3>
                  <p className="text-pink-600 dark:text-pink-400 font-semibold text-sm sm:text-base">View Collection →</p>
                </div>
              </div>
              <div className="absolute inset-0 bg-pink-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================
// MEN'S BAGS PAGE
// =========================
export const MenBags = () => {
  const navigate = useNavigate();
  const bagBrands = [
    { name: "Armani",         link: "/men/bags/armani" },
    { name: "Emporio Armani", link: "/men/bags/emporio-armani" },
    { name: "Guess",          link: "/men/bags/guess" },
    { name: "Michael Kors",   link: "/men/bags/mk" },
  ];
  return (
    <div className="min-h-screen bg-blue-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-16">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-blue-600 dark:text-blue-400 mb-3 sm:mb-4">Men's Bags</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg">Explore our luxury bag collection for men</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {bagBrands.map((brand) => (
            <div key={brand.link} onClick={() => navigate(brand.link)}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105">
              <div className="aspect-square bg-linear-to-br from-blue-100 to-blue-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6 md:p-8">
                <div className="text-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">{brand.name}</h3>
                  <p className="text-blue-600 dark:text-blue-400 font-semibold text-sm sm:text-base">View Collection →</p>
                </div>
              </div>
              <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================
// MEN'S CLOTHES PAGE
// =========================
export const MenClothes = () => {
  const navigate = useNavigate();
  const clothesBrands = [
    { name: "Dolce & Gabbana", link: "/men/clothes/dolce-gabbana" },
    { name: "Michael Kors",    link: "/men/clothes/mk" },
    { name: "Valentino",       link: "/men/clothes/valentino" },
    { name: "Armani",          link: "/men/clothes/armani" },
  ];
  return (
    <div className="min-h-screen bg-blue-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-16">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-blue-600 dark:text-blue-400 mb-3 sm:mb-4">Men's Clothes</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg">Explore our luxury clothing collection for men</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {clothesBrands.map((brand) => (
            <div key={brand.link} onClick={() => navigate(brand.link)}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105">
              <div className="aspect-square bg-linear-to-br from-blue-100 to-blue-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6 md:p-8">
                <div className="text-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">{brand.name}</h3>
                  <p className="text-blue-600 dark:text-blue-400 font-semibold text-sm sm:text-base">View Collection →</p>
                </div>
              </div>
              <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// =========================
// MEN'S PERFUMES PAGE
// =========================
export const MenPerfumes = () => {
  const navigate = useNavigate();
  const perfumeBrands = [
    { name: "Dior",   link: "/men/perfumes/dior" },
    { name: "Chanel", link: "/men/perfumes/chanel" },
    { name: "Armani", link: "/men/perfumes/armani" },
    { name: "Oud",    link: "/men/perfumes/oud" },
  ];
  return (
    <div className="min-h-screen bg-blue-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-16">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-blue-600 dark:text-blue-400 mb-3 sm:mb-4">Men's Perfumes</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg">Explore our luxury perfume collection for men</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {perfumeBrands.map((brand) => (
            <div key={brand.link} onClick={() => navigate(brand.link)}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105">
              <div className="aspect-square bg-linear-to-br from-blue-100 to-blue-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6 md:p-8">
                <div className="text-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">{brand.name}</h3>
                  <p className="text-blue-600 dark:text-blue-400 font-semibold text-sm sm:text-base">View Collection →</p>
                </div>
              </div>
              <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};