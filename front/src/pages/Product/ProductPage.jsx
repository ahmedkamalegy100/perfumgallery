// src/pages/Product/ProductPages.jsx
import React from "react";
import { useParams } from "react-router-dom";
import { useProduct } from "../../hooks/useProduct";
import { useCart } from "../../context/CartContext";

const ProductPage = () => {
  const { id } = useParams();
  const { product, loading } = useProduct(id);
  const { addToCart } = useCart();

  if (loading) return <div className="pt-24 sm:pt-32 md:pt-40 p-4 sm:p-6 text-center">Loading...</div>;
  if (!product) return <div className="pt-24 sm:pt-32 md:pt-40 p-4 sm:p-6 text-center">Not found</div>;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 pt-24 sm:pt-32 md:pt-40 pb-10 sm:pb-14 md:pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div>
            <div className="relative w-full rounded-2xl overflow-hidden border bg-gray-50 dark:bg-gray-800" style={{ paddingBottom: "75%" }}>
              <img src={product.images[0]} className="absolute inset-0 w-full h-full object-contain p-3 sm:p-4" alt={product.name} />
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:gap-4">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold leading-tight">{product.name}</h1>
            <div className="text-xl sm:text-2xl md:text-3xl font-semibold">
              {product.currency} {(product.price_cents / 100).toFixed(2)}
            </div>
            <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">{product.description}</p>
            <div className="mt-2">
              <button
                onClick={() => addToCart(product, 1, null)}
                className="w-full sm:w-auto bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-2.5 sm:py-3 rounded-xl transition text-sm sm:text-base"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;