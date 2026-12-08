// src/pages/Bags/BagsBrand.jsx
import React from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import GenderToggle from "../../components/GenderToggle/GenderToggle";

//==============for EGP price formatting================//
import { formatPrice } from "../utils/formatPrice";

<span>{formatPrice(product.price)}</span>   // EGP 1,250
//==============for EGP price formatting================//

// "Calvin Klein" and "calvin-klein" both become "calvin-klein", so the URL slug
// matches the brand stored in the database whether or not it contains spaces.
const slugify = (s) => s?.toLowerCase().trim().replace(/\s+/g, "-");

// "calvin-klein" -> "calvin klein" (for display only)
const unslug = (s) => s?.replace(/-/g, " ");

const BagsBrand = () => {
  const { brand, gender } = useParams();
  const navigate = useNavigate();
  const normalizedBrand = slugify(brand);
  const currentGender = gender || "women";

  const { products: allBags, loading } = useProductsByCategory("bags", { gender: currentGender });

  const uniqueBrands = Array.from(new Set(allBags.map(b => slugify(b.brand)))).filter(Boolean);
  const filteredBags = allBags.filter(b => slugify(b.brand) === normalizedBrand);

  // Don't show "not found" while the data is still loading
  if (loading) {
    return (
      <section className="pt-40 text-center">
        <p>Loading...</p>
      </section>
    );
  }

  if (filteredBags.length === 0) {
    return (
      <section className="pt-40 pb-20 text-center">
        <div className="container mx-auto px-4">
          <GenderToggle currentGender={currentGender} category="bags" brand={normalizedBrand} />
          <h2 className="text-3xl font-bold mt-8 capitalize">
            No {unslug(brand)} bags for {currentGender === "men" ? "men" : "women"} yet
          </h2>
          <div className="flex justify-center gap-4 mt-8 flex-wrap">
            {uniqueBrands.map(b => (
              <Link key={b} to={`/${currentGender}/bags/${b}`}
                className="px-4 py-2 bg-gray-100 rounded-full capitalize hover:bg-gray-200">{unslug(b)}</Link>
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
        .bb-perspective { perspective: 1200px; }
        .bb-flip { transition: transform 0.7s; transform-style: preserve-3d; position: relative; width:100%; height:100%; }
        .bb-face { backface-visibility: hidden; position: absolute; inset: 0; width:100%; height:100%; }
        .bb-back { transform: rotateY(180deg); }
        .bb-group:hover .bb-flip { transform: rotateY(180deg); }
      `}</style>

      <div className="container mx-auto px-4">
        <GenderToggle currentGender={currentGender} category="bags" brand={normalizedBrand} />
        <h2 className="text-3xl font-bold text-center mb-12 capitalize">
          {unslug(brand)} {currentGender === "men" ? "Men's" : "Women's"} Collection
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredBags.map(item => (
            <div key={item.code} className="bb-group bb-perspective cursor-pointer w-full h-80">
              <div className="bb-flip rounded-2xl relative w-full h-full">

                {/* Front face */}
                <div className="bb-face rounded-2xl overflow-hidden">
                  <img src={item.image_front} alt={`${item.name} front`} className="w-full h-full object-cover" />
                </div>

                {/* Back face */}
                <div className="bb-face bb-back rounded-2xl overflow-hidden">
                  {/* Image + OUT OF STOCK overlay (does NOT cover the button) */}
                  <div className="absolute inset-0 bottom-12">
                    <img src={item.image_back} alt={`${item.name} back`} className="w-full h-full object-cover" />
                    {item.stock === 0 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white text-lg font-bold tracking-wide">OUT OF STOCK</span>
                      </div>
                    )}
                  </div>

                  {/* Info + button overlay */}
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
                    <button
                      onClick={() => navigate("/orders", { state: { product: { ...item, category: "bags" } } })}
                      className="bg-white text-black px-5 py-2 rounded-full text-sm font-medium hover:opacity-90 relative z-20">
                      {item.stock > 0 ? "Shop Now" : "Out of Stock"}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center gap-4 mt-12 flex-wrap">
          {uniqueBrands.map(b => (
            <Link key={b} to={`/${currentGender}/bags/${b}`}
              className={`px-4 py-2 rounded-full capitalize transition ${b === normalizedBrand ? "bg-black text-white" : "bg-gray-100 hover:bg-gray-200"}`}>
              {unslug(b)}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BagsBrand;