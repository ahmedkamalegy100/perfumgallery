import React from "react";
import { useNavigate } from "react-router-dom";

const WomenWatches = () => {
  const navigate = useNavigate();

  const watchBrands = [
    { name: "Emporio Armani", link: "/women/watches/emporio-armani" },
    { name: "Armani Exchange", link: "/women/watches/armani-exchange" },
    { name: "Guess", link: "/women/watches/guess" },
    { name: "Boss", link: "/women/watches/boss" },
    { name: "Michael Kors", link: "/women/watches/michael-kors" },
    { name: "Cavalli", link: "/women/watches/cavalli" },
  ];

  return (
    <div className="min-h-screen bg-pink-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-24 sm:pt-32 md:pt-40 pb-8 sm:pb-12 md:pb-16">
        <div className="text-center mb-8 sm:mb-10 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-pink-600 dark:text-pink-400 mb-3 sm:mb-4">
            Women's Watches
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base md:text-lg">
            Explore our luxury watch collection for women
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {watchBrands.map((brand) => (
            <div
              key={brand.link}
              role="button"
              tabIndex={0}
              onClick={() => navigate(brand.link)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(brand.link);
                }
              }}
              className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:scale-105"
            >
              <div className="aspect-square bg-linear-to-br from-pink-100 to-pink-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6 md:p-8">
                <div className="text-center">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">
                    {brand.name}
                  </h3>
                  <p className="text-pink-600 dark:text-pink-400 font-semibold text-sm sm:text-base">
                    View Collection →
                  </p>
                </div>
              </div>
              <div className="absolute inset-0 bg-pink-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WomenWatches;