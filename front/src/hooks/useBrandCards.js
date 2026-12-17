// src/hooks/useBrandCards.js
// Your fixed brands, plus any new brand found in the products.
import { useProductsByCategory } from "./useProducts";
import { useBrands } from "./useBrands";

// "Dolce & Gabbana" and "dolce-gabbana" count as the same brand
const key = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export const useBrandCards = (category, gender, fixed) => {
  const { products } = useProductsByCategory(category, { gender });
  const brands = useBrands(products) || [];

  // A fixed brand is known by its name and by the end of its link (e.g. "mk")
  const known = new Set(
    fixed.flatMap((b) => [key(b.name), key(b.link.split("/").pop())])
  );
  const added = [];

  for (const brand of brands) {
    if (!brand || known.has(key(brand))) continue;
    known.add(key(brand));
    // Same address format as your product components
    const slug = brand.toLowerCase().trim().replace(/\s+/g, "-");
    // useBrands returns lowercase, so take the spelling saved on the product
    const name = products.find((p) => p.brand?.toLowerCase() === brand.toLowerCase())?.brand || brand;
    added.push({ id: brand, name, link: `/${gender}/${category}/${slug}` });
  }

  return [...fixed, ...added];
};