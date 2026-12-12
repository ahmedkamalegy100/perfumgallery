// src/hooks/useProducts.js
import { useState, useEffect } from 'react';
import { getAllProducts, getProductsByCategory, getProduct, getOrders, getOrder } from '../services/api';

// Images stored as <apiOrigin>/assets/... (e.g. https://api.perfumgallery.com/assets/...
// or http://localhost:5000/assets/...) actually live in the frontend's public folder,
// so strip the backend host and let the frontend serve them. /uploads/... URLs are kept
// pointing to the backend.
export const apiOrigin = (
  import.meta.env.VITE_API_URL || 'https://api.perfumgallery.com/api'
)
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

const escapedApiOrigin = apiOrigin
  ? apiOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  : null;

export const fixAsset = (url) => {
  if (!url) return url;
  let updated = url.replace(/^https?:\/\/(?:localhost:5000|api\.perfumgallery\.com)(?=\/assets\/)/, '');
  if (escapedApiOrigin) {
    updated = updated.replace(new RegExp(`^${escapedApiOrigin}(?=/assets/)`), '');
  }
  return updated;
};

// ✅ Normalize a single product — code is the single source of truth
const normalizeProduct = (p) => {
  const imageFront = fixAsset(p.image_front || p.imageFront || null);
  const imageBack  = fixAsset(p.image_back  || p.imageBack  || null);

  let extraImages = [];
  if (Array.isArray(p.images)) {
    extraImages = p.images;
  } else if (typeof p.images === 'string' && p.images.trim()) {
    try {
      const parsed = JSON.parse(p.images);
      if (Array.isArray(parsed)) extraImages = parsed;
    } catch {
      extraImages = [p.images];
    }
  }

  const gallery = Array.from(
    new Set([imageFront, imageBack, ...extraImages.map(fixAsset)].filter(Boolean))
  );

  return {
    ...p,

    // ✅ Use code as the unique React key — codes are globally unique across all tables
    uniqueKey: p.code,

    // Normalize image fields — both naming styles carry the corrected URL
    image_front: imageFront,
    image_back:  imageBack,
    imageFront,
    imageBack,
    gallery,

    // Normalize price to a display string
    price: p.price?.toString().startsWith('$')
      ? p.price
      : `$${Number(p.price || 0).toFixed(2)}`,

    // Infer gender from code suffix if not set
    gender: p.gender || (() => {
      if (p.code?.endsWith('-M')) return 'men';
      if (p.code?.endsWith('-W')) return 'women';
      return 'unisex';
    })(),

    // ✅ Expose code explicitly so all components can build links/keys from it
    code: p.code,
    category: p.category,
  };
};

/**
- Fetch all products with optional filters.
- @param {Object}  filters   { category, gender, brand, minPrice, maxPrice, inStock, search, limit, offset }
- @param {Boolean} immediate Fetch on mount
 */
export function useProducts(filters = {}, immediate = true) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(immediate);
  const [error, setError]       = useState(null);

  const fetchProducts = async (customFilters = filters) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllProducts(customFilters);
      setProducts((response.products || []).map(normalizeProduct));
    } catch (err) {
      setError(err.message);
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters), immediate]);

  return { products, loading, error, refetch: fetchProducts };
}

/**
- Fetch products by category.
- @param {String}  category  watches | clothes | bags | perfumes
- @param {Object}  filters   { gender, brand, minPrice, maxPrice, inStock, search, limit, offset }
- @param {Boolean} immediate Fetch on mount
 */
export function useProductsByCategory(category, filters = {}, immediate = true) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(immediate);
  const [error, setError]       = useState(null);

  const fetchProducts = async (customFilters = filters) => {
    if (!category) return;
    try {
      setLoading(true);
      setError(null);
      const response = await getProductsByCategory(category, customFilters);
      setProducts((response.products || []).map(normalizeProduct));
    } catch (err) {
      setError(err.message);
      console.error(`Error fetching ${category}:`, err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate && category) fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, JSON.stringify(filters), immediate]);

  return { products, loading, error, refetch: fetchProducts };
}

/**
- Fetch a single product by category + code.
- Backend route: GET /api/products/:category/:code
 *
- @param {String}  category  watches | clothes | bags | perfumes
- @param {String}  code      Product code e.g. "CK-WATCH-001-M"
- @param {Boolean} immediate Fetch on mount
 */
export function useProduct(category, code, immediate = true) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError]     = useState(null);

  const fetchProduct = async () => {
    if (!category || !code) return;
    try {
      setLoading(true);
      setError(null);
      const response = await getProduct(category, code);
      setProduct(response.product ? normalizeProduct(response.product) : null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate && category && code) fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, code, immediate]);

  return { product, loading, error, refetch: fetchProduct };
}

/**
- Fetch orders list.
- @param {Object} filters { userId, status, limit, offset }
 */
export function useOrders(filters = {}) {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetchOrders = async (customFilters = filters) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getOrders(customFilters);
      setOrders(response.orders || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filters)]);

  return { orders, loading, error, refetch: fetchOrders };
}

/**
- Fetch a single order.
- @param {String|Number} idOrOrderNumber
 */
export function useOrder(idOrOrderNumber) {
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const fetchOrder = async () => {
    if (!idOrOrderNumber) return;
    try {
      setLoading(true);
      setError(null);
      const response = await getOrder(idOrOrderNumber);
      setOrder(response.order || null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (idOrOrderNumber) fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idOrOrderNumber]);

  return { order, loading, error, refetch: fetchOrder };
}