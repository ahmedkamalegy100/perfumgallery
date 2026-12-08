// src/pages/Men/Men.jsx - FULLY RESPONSIVE
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";

import Watches from "../../components/Watches/Watches";
import Clothes from "../../components/Clothes/Clothes";
import Bags from "../../components/Bags/Bags";
import Perfumes from "../../components/Perfumes/Perfumes";

import watchesDataMen from "../../assets/data/watches-data-men.json";
import clothesDataMen from "../../assets/data/clothes-data-men.json";
import bagsDataMen from "../../assets/data/bags-data-men.json";
import perfumesDataMen from "../../assets/data/perfumes-data-men.json";

const categoryCards = [
  { emoji: "⌚", label: "Watches", sub: "Timeless precision", to: "/men/watches/emporio-armani" },
  { emoji: "👔", label: "Clothes",  sub: "Sharp & stylish",    to: "/men/clothes/dolce-gabbana" },
  { emoji: "💼", label: "Bags",     sub: "Professional carry", to: "/men/bags/armani" },
  { emoji: "🎩", label: "Perfumes", sub: "Bold fragrances",    to: "/men/perfumes/dior" },
];

const Men = () => {
  useEffect(() => {
    AOS.init({ duration: 1000, easing: "ease-in-out", offset: 100 });
  }, []);

  return (
    <div className="bg-linear-to-b from-blue-50 to-white dark:from-blue-900/10 dark:to-gray-900 min-h-screen">

      {/* ── Hero Section ── */}
      <section className="pt-24 sm:pt-32 md:pt-40 pb-12 sm:pb-16 md:pb-20 px-3 sm:px-4">
        <div className="container mx-auto text-center">
          <h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-blue-600 dark:text-blue-400"
            data-aos="fade-down"
          >
            Men's Collection
          </h1>
          <p
            className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-700 dark:text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto px-2"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            Discover refined style, power, and sophistication in our curated selection of luxury men's fashion
          </p>

          {/* Category Cards */}
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mt-8 sm:mt-12 max-w-5xl mx-auto"
            data-aos="fade-up"
            data-aos-delay="400"
          >
            {categoryCards.map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className="group relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl
                           transition-all duration-300
                           h-32 xs:h-36 sm:h-40 md:h-48
                           bg-linear-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30"
              >
                <div className="absolute inset-0 flex flex-col justify-center items-center p-3 sm:p-4">
                  <div className="text-3xl sm:text-4xl md:text-5xl mb-1.5 sm:mb-2 md:mb-3 group-hover:scale-110 transition-transform duration-300">
                    {card.emoji}
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg font-bold text-blue-800 dark:text-blue-300">
                    {card.label}
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 mt-0.5 hidden xs:block">
                    {card.sub}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Products Sections ── */}
      <div className="bg-white/50 dark:bg-gray-900/50">
        <Watches  title="Men's Watches Collection"   data={watchesDataMen.watches_data} gender="men" autoplayDelay={3000} />
        <Clothes  title="Men's Fashion Collection"   data={clothesDataMen.clothes_data} gender="men" autoplayDelay={3500} />
        <Bags     title="Men's Luxury Bags"          data={bagsDataMen.bags_data}        gender="men" autoplayDelay={3500} />
        <Perfumes title="Men's Perfumes Collection"  data={perfumesDataMen}              gender="men" autoplayDelay={3500} />
      </div>

      {/* ── CTA Section ── */}
      <section className="py-12 sm:py-16 md:py-20 bg-linear-to-r from-blue-500 to-blue-700 dark:from-blue-800 dark:to-blue-900">
        <div className="container mx-auto text-center px-3 sm:px-4">
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4 sm:mb-6"
            data-aos="fade-up"
          >
            Upgrade Your Wardrobe
          </h2>
          <p
            className="text-sm sm:text-base md:text-xl text-blue-100 mb-6 sm:mb-8 max-w-2xl mx-auto"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            Shop our exclusive men's collection and discover premium pieces that define modern masculinity
          </p>
          <Link
            to="/men/watches/emporio-armani"
            className="inline-block bg-white text-blue-600 font-bold px-6 sm:px-8 py-3 sm:py-4 rounded-full
                       hover:bg-blue-50 transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base"
            data-aos="fade-up"
            data-aos-delay="400"
          >
            Shop Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Men;