// src/pages/Watches/WatchesBrand.jsx
import React from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import GenderToggle from "../../components/GenderToggle/GenderToggle";

// "Calvin Klein" and "calvin-klein" both become "calvin-klein", so the URL slug
// matches the brand stored in the database whether or not it contains spaces.
const slugify = (s) => s?.toLowerCase().trim().replace(/\s+/g, "-");

// "calvin-klein" -> "calvin klein" (for display only)
const unslug = (s) => s?.replace(/-/g, " ");

const WatchesBrand = () => {
  const { brand, gender } = useParams();
  const navigate = useNavigate();
  const normalizedBrand = slugify(brand);
  const currentGender = gender || "women";

  const { products: allWatches, loading } = useProductsByCategory("watches", { gender: currentGender });

  const uniqueBrands = Array.from(new Set(allWatches.map(w => slugify(w.brand)))).filter(Boolean);
  const filteredWatches = allWatches.filter(w => slugify(w.brand) === normalizedBrand);

  // Don't show "not found" while the data is still loading
  if (loading) {
    return (
      <section className="pt-40 text-center">
        <p>Loading...</p>
      </section>
    );
  }

  if (filteredWatches.length === 0) {
    return (
      <section className="pt-40 pb-20 text-center">
        <div className="container mx-auto px-4">
          <GenderToggle currentGender={currentGender} category="watches" brand={normalizedBrand} />
          <h2 className="text-3xl font-bold mt-8 capitalize">
            No {unslug(brand)} watches for {currentGender === "men" ? "men" : "women"} yet
          </h2>
          <div className="flex justify-center gap-4 mt-8 flex-wrap">
            {uniqueBrands.map(b => (
              <Link key={b} to={`/${currentGender}/watches/${b}`}
                className="px-4 py-2 rounded-full capitalize bg-gray-100 hover:bg-gray-200 transition">
                {unslug(b)}
              </Link>
            ))}
          </div>
          <Link to="/" className="mt-8 inline-block bg-black text-white px-6 py-3 rounded-full">Back Home</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-40 pb-20">
      <style>{`
        .wb-perspective { perspective: 1200px; }
        .wb-flip { transition: transform 0.7s; transform-style: preserve-3d; position: relative; width:100%; height:100%; }
        .wb-face { backface-visibility: hidden; position: absolute; inset: 0; width:100%; height:100%; }
        .wb-back { transform: rotateY(180deg); }
        .wb-group:hover .wb-flip { transform: rotateY(180deg); }
      `}</style>

      <div className="container mx-auto px-4">
        <GenderToggle currentGender={currentGender} category="watches" brand={normalizedBrand} />
        <h2 className="text-3xl font-bold text-center mb-12 capitalize">
          {unslug(brand)} {currentGender === "men" ? "Men's" : "Women's"} Collection
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredWatches.map(item => (
            <div key={item.code} className="wb-group wb-perspective cursor-pointer w-full h-80">
              <div className="wb-flip rounded-2xl relative w-full h-full">
                <div className="wb-face rounded-2xl overflow-hidden">
                  <img src={item.image_front} alt={`${item.name} front`} className="w-full h-full object-cover" />
                </div>
                <div className="wb-face wb-back rounded-2xl overflow-hidden">
                  <img src={item.image_back} alt={`${item.name} back`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 p-5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl text-white">{item.name}</h3>
                      <p className="text-gray-300">{item.code}</p>
                      <p className="text-gray-300">{item.price}</p>
                      {item.stock > 0
                        ? <p className="text-green-400 text-xs mt-2">In Stock: {item.stock}</p>
                        : <p className="text-red-400 text-xs mt-2">Out of Stock</p>
                      }
                    </div>
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => navigate("/orders", { state: { product: { ...item, category: "watches" } } })}
                        className="w-full bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:opacity-90">
                        {item.stock > 0 ? "Shop Now" : "Out of Stock"}
                      </button>
                      {item.code && (
                        <Link
                          to={`/product/watches/${encodeURIComponent(item.code)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mx-auto mt-2 inline-flex items-center justify-center border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-4 mt-12 flex-wrap">
          {uniqueBrands.map(b => (
            <Link key={b} to={`/${currentGender}/watches/${b}`}
              className={`px-4 py-2 rounded-full capitalize transition ${b === normalizedBrand ? "bg-black text-white" : "bg-gray-100 hover:bg-gray-200"}`}>
              {unslug(b)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WatchesBrand;