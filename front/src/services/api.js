// src/services/api.js
// Production: set VITE_API_URL=https://api.perfumgallery.com/api before `npm run build`
// (Vite embeds it at build time, so you must rebuild + redeploy after changing it).
const PRODUCTION_API_URL = 'https://api.perfumgallery.com/api';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || PRODUCTION_API_URL
).replace(/\/+$/, ''); // remove trailing slash(es)

if (import.meta.env.DEV) {
  console.log('🔍 API_BASE_URL:', API_BASE_URL);
}

export { API_BASE_URL };

// Origin without trailing "/api" (e.g. "https://api.perfumgallery.com")
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

/**
- Generic fetch wrapper with error handling
 */
async function fetchAPI(endpoint, options = {}) {
  try {
    const { headers: extraHeaders, ...restOptions } = options;

    // headers must be merged AFTER the other options are spread, otherwise
    // `...options` would overwrite the merged headers (e.g. drop Content-Type)
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...restOptions,
      headers: {
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
    });

    // The server may return HTML (e.g. a 404/502 page) instead of JSON
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new Error(data?.message || `API request failed (${response.status})`);
    }

    if (data === null) {
      throw new Error('Invalid response from server');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// =====================================================
// PRODUCTS API
// =====================================================

/**
- Get all products (from all categories)
- @param {Object} filters - { category, gender, brand, minPrice, maxPrice, inStock, search, limit, offset }
 */
export async function getAllProducts(filters = {}) {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  const queryString = queryParams.toString();
  return fetchAPI(`/products${queryString ? `?${queryString}` : ''}`);
}

/**
- Get products by specific category
- @param {String} category - watches, clothes, bags, perfumes
- @param {Object} filters - { gender, brand, minPrice, maxPrice, inStock, limit, offset }
 */
export async function getProductsByCategory(category, filters = {}) {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  const queryString = queryParams.toString();
  return fetchAPI(`/products/category/${category}${queryString ? `?${queryString}` : ''}`);
}

/**
- Get single product by category + code
- ✅ Always use code — never id
- @param {String} category - watches, clothes, bags, perfumes
- @param {String} code     - e.g. "CK-WATCH-001-M"
 */
export async function getProduct(category, code) {
  return fetchAPI(`/products/${category}/${code}`);
}

/**
- Create a new product (Admin)
- @param {String} category
- @param {Object} productData - { code, name, brand, gender, price, stock, description, image_front, image_back, images }
 */
export async function createProduct(category, productData) {
  return fetchAPI(`/products/${category}`, {
    method: 'POST',
    body: JSON.stringify(productData),
  });
}

/**
- Update a product by category + code (Admin)
- ✅ Uses code — never id
- @param {String} category
- @param {String} code
- @param {Object} updates
 */
export async function updateProduct(category, code, updates) {
  return fetchAPI(`/products/${category}/${code}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

/**
- Delete a product by category + code (Admin)
- ✅ Uses code — never id
- @param {String} category
- @param {String} code
 */
export async function deleteProduct(category, code) {
  return fetchAPI(`/products/${category}/${code}`, {
    method: 'DELETE',
  });
}

/**
- Update stock only (Admin)
- ✅ Uses code — never id
- @param {String} category
- @param {String} code
- @param {Number} stock
 */
export async function updateStock(category, code, stock) {
  return fetchAPI(`/products/${category}/${code}/stock`, {
    method: 'PATCH',
    body: JSON.stringify({ stock }),
  });
}

/**
- Restock product and notify waiting customers (Admin)
- ✅ Uses code — never id
- @param {String} category
- @param {String} code
- @param {Number} stock
 */
export async function restockProduct(category, code, stock) {
  return fetchAPI(`/products/${category}/${code}/restock`, {
    method: 'PATCH',
    body: JSON.stringify({ stock }),
  });
}

/**
- Upload a product image (Admin)
- ⚠️ Does NOT use fetchAPI — multipart/form-data must not have Content-Type set manually
- @param {File} file
- @returns {String} imageUrl
 */
export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !data.imageUrl) {
    throw new Error(data.message || 'Image upload failed');
  }

  return data.imageUrl;
}

/**
- Upload multiple product images (Admin)
- ⚠️ Does NOT use fetchAPI — multipart/form-data must not have Content-Type set manually
- @param {FileList|File[]} files
- @returns {Promise<string[]>} Array of relative image URLs (e.g. ["/uploads/products/..."])
 */
export async function uploadMultipleImages(files) {
  const fileArray = Array.from(files || []);
  if (fileArray.length === 0) return [];

  const formData = new FormData();
  fileArray.forEach((file) => {
    formData.append('images', file);
  });

  const response = await fetch(`${API_BASE_URL}/upload/multiple`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !Array.isArray(data.images)) {
    throw new Error(data.message || 'Multiple image upload failed');
  }

  return data.images.map((img) => img.url).filter(Boolean);
}

/**
- Get product statistics (Admin)
 */
export async function getProductStats() {
  return fetchAPI('/products/stats/summary');
}

// =====================================================
// ORDERS API
// =====================================================

export async function createOrder(orderData) {
  return fetchAPI('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
}

export async function getOrders(filters = {}) {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  const queryString = queryParams.toString();
  return fetchAPI(`/orders${queryString ? `?${queryString}` : ''}`);
}

export async function getOrder(idOrOrderNumber) {
  return fetchAPI(`/orders/${idOrOrderNumber}`);
}

export async function updateOrderStatus(orderId, status) {
  return fetchAPI(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function updatePaymentStatus(orderId, paymentStatus) {
  return fetchAPI(`/orders/${orderId}/payment-status`, {
    method: 'PATCH',
    body: JSON.stringify({ paymentStatus }),
  });
}

export async function getOrderStats() {
  return fetchAPI('/orders/stats/summary');
}

// =====================================================
// NOTIFY ME API
// =====================================================

/**
- Register a customer to be notified when a product is back in stock
- ✅ Sends product_code — never product_id
- @param {Object} notifyData
-   {
-     product_code:     String   e.g. "CK-WATCH-001-M"  ← primary identifier
-     product_name:     String
-     product_brand:    String
-     product_price:    String
-     product_category: String
-     customer_name:    String
-     customer_email:   String
-     customer_phone:   String  (optional)
-   }
 */
export async function createNotifyRequest(notifyData) {
  return fetchAPI('/notify-me', {
    method: 'POST',
    body: JSON.stringify(notifyData),
  });
}

// ✅ Alias — keeps any existing imports of registerNotifyMe working
export const registerNotifyMe = createNotifyRequest;

export async function getNotifyRequests(filters = {}) {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value);
    }
  });
  const queryString = queryParams.toString();
  return fetchAPI(`/notify-me${queryString ? `?${queryString}` : ''}`);
}

/**
- Delete a notification request (Admin)
- @param {Number} requestId — notify_requests table id, NOT product id
 */
export async function deleteNotifyRequest(requestId) {
  return fetchAPI(`/notify-me/${requestId}`, { method: 'DELETE' });
}

export async function markAsNotified(requestId) {
  return fetchAPI(`/notify-me/${requestId}/notify`, { method: 'PATCH' });
}

export async function getNotifyStats() {
  return fetchAPI('/notify-me/stats/summary');
}

// =====================================================
// AUTH API
// =====================================================

export async function login(email, password) {
  return fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function register(userData) {
  return fetchAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}

export async function getCurrentUser(token) {
  return fetchAPI('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function changePassword(token, currentPassword, newPassword) {
  return fetchAPI('/auth/change-password', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// =====================================================
// HELPER FUNCTIONS
// =====================================================

/**
- Format price string to number — "$499.00" → 499
 */
export function formatPrice(price) {
  if (typeof price === 'number') return price;
  return parseFloat(price.replace(/[^0-9.]/g, '')) || 0;
}

/**
- Infer category from product code
- ✅ Useful when you only have a code and need the category to build an API call
- Checks for keywords in the code — adjust to match your actual naming convention
 */
export function getCategoryFromCode(code) {
  if (!code) return null;
  const upper = code.toUpperCase();
  if (upper.includes('WATCH')) return 'watches';
  if (upper.includes('BAG'))   return 'bags';
  if (upper.includes('PERF'))  return 'perfumes';
  return 'clothes';
}

export default {
  getAllProducts,
  getProductsByCategory,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  restockProduct,
  uploadImage,
  uploadMultipleImages,
  getProductStats,
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  updatePaymentStatus,
  getOrderStats,
  createNotifyRequest,
  registerNotifyMe,
  getNotifyRequests,
  deleteNotifyRequest,
  markAsNotified,
  getNotifyStats,
  login,
  register,
  getCurrentUser,
  changePassword,
  formatPrice,
  getCategoryFromCode,
};