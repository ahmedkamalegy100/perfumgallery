// src/pages/Admin/AdminDashboard.jsx - FULLY RESPONSIVE (all device sizes)
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  FaBox, FaShoppingCart, FaUsers, FaDollarSign, 
  FaChartLine, FaEye, FaEdit, FaTrash, FaPlus,
  FaSearch, FaFilter, FaDownload, FaBell, FaSignOutAlt, FaUserCircle,
  FaCheckCircle, FaWhatsapp, FaTelegram, FaEnvelope, FaTimes, FaUpload, FaImage,
  FaBars, FaChevronDown
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  restockProduct,
  uploadImage as uploadProductImage,
  uploadMultipleImages,
  getNotifyRequests,
  deleteNotifyRequest,
} from "../../services/api";
import ProductPhotosModal from "./ProductPhotosModal";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterGender, setFilterGender] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Modal states
  const [viewModalProduct, setViewModalProduct] = useState(null);
  const [editModalProduct, setEditModalProduct] = useState(null);
  const [whatsappQueue, setWhatsappQueue] = useState(null); // { product, links: [{customer, phone, link}] }
  
  const [photosModalProduct, setPhotosModalProduct] = useState(null);
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  useEffect(() => {
    fetchAllProducts();
  }, []);

  const fetchAllProducts = async () => {
    try {
      setLoading(true);
      const data = await getAllProducts({ limit: 1000 });
      
      if (data.success) {
        const productsWithGender = data.products.map(p => {
          let gender = p.gender;
          if (!gender && p.code) {
            if (p.code.endsWith('-M')) gender = 'men';
            else if (p.code.endsWith('-W')) gender = 'women';
            else gender = 'unisex';
          }
          return {
            ...p,
            gender: gender || 'unisex',
            imageFront: p.image_front,
            imageBack: p.image_back,
            price: p.price?.toString().startsWith('$') ? p.price : `$${p.price}`
          };
        });
        setAllProducts(productsWithGender);
      }
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      alert('Failed to load products from database. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalProducts: allProducts.length,
    totalValue: allProducts.reduce((sum, p) => {
      const price = typeof p.price === 'string' ? parseFloat(p.price.replace(/[^0-9.]/g, '')) : p.price;
      return sum + (price || 0);
    }, 0),
    lowStock: allProducts.filter(p => p.stock < 10).length,
    categories: {
      watches: allProducts.filter(p => p.category === "watches").length,
      clothes: allProducts.filter(p => p.category === "clothes").length,
      bags: allProducts.filter(p => p.category === "bags").length,
      perfumes: allProducts.filter(p => p.category === "perfumes").length,
    },
    genders: {
      women: allProducts.filter(p => p.gender === "women").length,
      men: allProducts.filter(p => p.gender === "men").length,
    }
  };

  const filteredProducts = allProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGender = filterGender === "all" || product.gender === filterGender;
    const matchesCategory = filterCategory === "all" || product.category === filterCategory;
    return matchesSearch && matchesGender && matchesCategory;
  });

  const handleViewProduct = (product) => setViewModalProduct(product);
  const handleEditProduct = (product) => setEditModalProduct({...product});

  const handleSaveEdit = async () => {
    try {
      const data = await updateProduct(
        editModalProduct.category,
        editModalProduct.code,
        {
          name: editModalProduct.name,
          brand: editModalProduct.brand,
          price: parseFloat(editModalProduct.price.toString().replace(/[^0-9.]/g, '')),
          stock: parseInt(editModalProduct.stock),
          description: editModalProduct.description,
          gender: editModalProduct.gender
        }
      );
      if (data.success) {
        alert('✅ Product updated successfully!');
        setEditModalProduct(null);
        await fetchAllProducts();
      } else {
        alert(`❌ Error: ${data.message}`);
      }
    } catch (error) {
      alert('❌ Failed to update product!');
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmDelete = window.confirm(
      `⚠️ DELETE PRODUCT?\n\nName: ${product.name}\nCode: ${product.code}\n\nThis action CANNOT be undone!`
    );
    if (!confirmDelete) return;
    try {
      const data = await deleteProduct(product.category, product.code);
      if (data.success) {
        alert('✅ Product deleted successfully!');
        await fetchAllProducts();
      } else {
        alert(`❌ Error: ${data.message}`);
      }
    } catch (error) {
      alert('❌ Failed to delete product!');
    }
  };

  const buildWhatsAppMessage = (product, customer, requestId, newStock) => {
    const orderDate = new Date().toLocaleString('en-US', { 
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const productPrice = product.price?.toString().startsWith('$') ? product.price : `$${product.price}`;
    return `🎉 *GREAT NEWS! Product Back In Stock!*\n\n📦 *PRODUCT DETAILS:*\nName: ${product.name}\nCode: ${product.code}\nBrand: ${product.brand}\nPrice: ${productPrice}\n\n👤 *Dear ${customer.name},*\nThe product you were waiting for is now available!\n\n📋 Request ID: #${requestId}\n📦 New Stock: ${newStock} units available\n⏰ ${orderDate}\n\n🛒 Visit our store to purchase before it sells out again!`;
  };

  const handleRestockProduct = async (product) => {
    const newStock = prompt(
      `Restock: ${product.name}\nProduct Code: ${product.code}\nCurrent Stock: ${product.stock}\n\nEnter new stock quantity:`,
      parseInt(product.stock) + 10
    );
    if (!newStock || isNaN(newStock) || newStock < 0) { alert('❌ Invalid stock quantity'); return; }
    const confirmRestock = window.confirm(`🔔 Restock ${product.name}?\n\nNew Stock: ${newStock}\n\nThis will notify ALL customers waiting!`);
    if (!confirmRestock) return;
    try {
      const data = await restockProduct(product.category, product.code, parseInt(newStock));
      if (data.success) {
        const links = [];

        if (data.whatsappLinks?.length > 0) {
          links.push(...data.whatsappLinks);
        }

        if (data.customers?.length > 0) {
          data.customers.forEach((customer, index) => {
            if (customer.phone) {
              const message = buildWhatsAppMessage(product, customer, customer.requestId || index + 1, newStock);
              const cleanPhone = customer.phone.toString().replace(/[\s\-\+]/g, '');
              const link = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
              links.push({ customer: customer.name, phone: customer.phone, link });
            }
          });
        }

        alert(`✅ SUCCESS!\n\nNew Stock: ${data.product?.stock || newStock}\n📧 ${data.notifications?.success ?? 0} customers notified!`);
        await fetchAllProducts();

        // ✅ Show clickable WhatsApp links instead of auto window.open
        // (browsers block multiple window.open calls not tied to a direct click)
        if (links.length > 0) {
          setWhatsappQueue({ product, links });
        }
      } else {
        alert(`❌ Error: ${data.message || 'Unknown error'}`);
      }
    } catch (error) {
      alert(`❌ Failed to restock product!\n\n${error.message}`);
    }
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "products", label: "Products" },
    { id: "add-product", label: "Add Product", icon: <FaPlus className="text-xs" /> },
    { id: "inventory", label: "Inventory" },
    { id: "notifications", label: "Alerts", icon: <FaBell className="text-xs" /> },
    { id: "analytics", label: "Analytics" },
  ];

  if (loading && !photosModalProduct) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-red-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Loading products from database...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16 sm:pt-20 pb-16 sm:pb-20">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6 max-w-7xl">
        
        {/* ── Header ── */}
        <div className="mb-6 sm:mb-8 flex justify-between items-center gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-1 truncate">
              Admin Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
              Manage your e-commerce store
            </p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">{user?.name}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400 truncate max-w-40">{user?.email}</p>
            </div>
            <FaUserCircle className="text-3xl sm:text-4xl text-gray-600 dark:text-gray-400 hidden sm:block" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors"
            >
              <FaSignOutAlt />
              <span className="hidden xs:inline sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* ── Stats Grid ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <StatCard icon={<FaBox />} title="Total Products" value={stats.totalProducts} color="blue" />
          <StatCard icon={<FaDollarSign />} title="Inventory Value" value={`$${stats.totalValue.toLocaleString()}`} color="green" />
          <StatCard icon={<FaShoppingCart />} title="Low Stock" value={stats.lowStock} color="red" alert={stats.lowStock > 0} />
          <StatCard icon={<FaChartLine />} title="Categories" value={Object.keys(stats.categories).length} color="purple" />
        </div>

        {/* ── Tab Panel ── */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg mb-6">
          
          {/* Desktop tabs */}
          <div className="border-b border-gray-200 dark:border-gray-700 hidden sm:block">
            <nav className="flex overflow-x-auto scrollbar-hide">
              {tabs.map(tab => (
                <TabButton key={tab.id} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>
                  <span className="flex items-center gap-1.5">
                    {tab.icon}{tab.label}
                  </span>
                </TabButton>
              ))}
            </nav>
          </div>

          {/* Mobile tab dropdown */}
          <div className="sm:hidden border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white"
            >
              <span className="flex items-center gap-2">
                {tabs.find(t => t.id === activeTab)?.icon}
                {tabs.find(t => t.id === activeTab)?.label}
              </span>
              <FaChevronDown className={`transition-transform text-gray-500 ${mobileMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileMenuOpen && (
              <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-left transition-colors
                      ${activeTab === tab.id
                        ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                  >
                    {tab.icon}{tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 sm:p-4 lg:p-6">
            {activeTab === "overview" && <OverviewTab stats={stats} allProducts={allProducts} />}
            {activeTab === "products" && (
              <ProductsTab
                handleManagePhotos={setPhotosModalProduct}
                products={filteredProducts}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterGender={filterGender}
                setFilterGender={setFilterGender}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                handleViewProduct={handleViewProduct}
                handleEditProduct={handleEditProduct}
                handleDeleteProduct={handleDeleteProduct}
                handleRestockProduct={handleRestockProduct}
              />
            )}
            {activeTab === "add-product" && <AddProductTab onProductAdded={fetchAllProducts} />}
            {activeTab === "inventory" && <InventoryTab products={allProducts} />}
            {activeTab === "notifications" && <StockNotificationsTab />}
            {activeTab === "analytics" && <AnalyticsTab stats={stats} products={allProducts} />}
          </div>
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewModalProduct && (
        <ViewProductModal 
          product={viewModalProduct} 
          onClose={() => setViewModalProduct(null)} 
        />
      )}

      {/* EDIT MODAL */}
      {editModalProduct && (
        <EditProductModal 
          product={editModalProduct}
          setProduct={setEditModalProduct}
          onSave={handleSaveEdit}
          onClose={() => setEditModalProduct(null)}
        />
      )}

      {/* PHOTOS MODAL */}
      {photosModalProduct && (
        <ProductPhotosModal
          product={photosModalProduct}
          onClose={() => setPhotosModalProduct(null)}
          onSaved={fetchAllProducts}
        />
      )}

      {/* WHATSAPP NOTIFICATION QUEUE MODAL */}
      {whatsappQueue && (
        <WhatsAppQueueModal
          data={whatsappQueue}
          onClose={() => setWhatsappQueue(null)}
        />
      )}
    </div>
  );
};

// ── WHATSAPP QUEUE MODAL ──────────────────────────────────────────────────────
const WhatsAppQueueModal = ({ data, onClose }) => {
  const [sentIndexes, setSentIndexes] = useState([]);

  const handleSend = (link, index) => {
    window.open(link, '_blank', 'noopener,noreferrer');
    setSentIndexes((prev) => [...prev, index]);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-lg w-full p-6 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <FaWhatsapp className="text-green-500" />
            Notify customers via WhatsApp
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <FaTimes />
          </button>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          <strong>{data.product?.name}</strong> is back in stock. Click each button to open WhatsApp
          with a pre-filled message for that customer, then press Send in WhatsApp.
        </p>

        <div className="space-y-3">
          {data.links.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div>
                <p className="font-semibold">{item.customer}</p>
                <p className="text-sm text-gray-500">{item.phone}</p>
              </div>
              <button
                onClick={() => handleSend(item.link, index)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                  sentIndexes.includes(index)
                    ? "bg-gray-200 dark:bg-gray-700 text-gray-500"
                    : "bg-green-500 hover:bg-green-600 text-white"
                }`}
              >
                <FaWhatsapp />
                {sentIndexes.includes(index) ? "Opened" : "Open Chat"}
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full mt-5 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
        >
          Done
        </button>
      </div>
    </div>
  );
};

// ── ADD PRODUCT TAB ──────────────────────────────────────────────────────────
const AddProductTab = ({ onProductAdded }) => {
  const [formData, setFormData] = useState({
    code: '', name: '', brand: '', gender: 'men', category: 'watches',
    price: '', stock: '', description: '', image_front: '', image_back: '', images: []
  });
  const [uploading, setUploading] = useState(false);
  const [frontImageFile, setFrontImageFile] = useState(null);
  const [backImageFile, setBackImageFile] = useState(null);
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview] = useState('');
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('❌ Please select an image file!'); return; }
    if (file.size > 5 * 1024 * 1024) { alert('❌ Image size should be less than 5MB!'); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'front') { setFrontImageFile(file); setFrontPreview(reader.result); }
      else { setBackImageFile(file); setBackPreview(reader.result); }
    };
    reader.readAsDataURL(file);
  };

  const handleGalleryFilesChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validFiles = [];
    for (const file of selectedFiles) {
      if (!file.type.startsWith('image/')) {
        alert(`❌ "${file.name}" is not an image file!`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`❌ "${file.name}" exceeds the 5MB size limit!`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    Promise.all(
      validFiles.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve({ file, preview: reader.result });
            reader.readAsDataURL(file);
          })
      )
    ).then((items) => {
      setGalleryFiles((prev) => [...prev, ...items.map((item) => item.file)]);
      setGalleryPreviews((prev) => [...prev, ...items.map((item) => item.preview)]);
    });

    e.target.value = '';
  };

  const removeGalleryImage = (indexToRemove) => {
    setGalleryFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setGalleryPreviews((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const removeImage = (type) => {
    if (type === 'front') { setFrontImageFile(null); setFrontPreview(''); setFormData(prev => ({ ...prev, image_front: '' })); }
    else { setBackImageFile(null); setBackPreview(''); setFormData(prev => ({ ...prev, image_back: '' })); }
  };

  const resetFormState = () => {
    setFormData({
      code: '', name: '', brand: '', gender: 'men', category: 'watches',
      price: '', stock: '', description: '', image_front: '', image_back: '', images: []
    });
    setFrontImageFile(null);
    setBackImageFile(null);
    setFrontPreview('');
    setBackPreview('');
    setGalleryFiles([]);
    setGalleryPreviews([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code || !formData.name || !formData.brand || !formData.price) { alert('❌ Please fill in all required fields!'); return; }
    if (!frontImageFile) { alert('❌ Please select at least a front image!'); return; }
    try {
      setUploading(true);
      const frontImageUrl = await uploadProductImage(frontImageFile);
      let backImageUrl = '';
      if (backImageFile) backImageUrl = await uploadProductImage(backImageFile);

      let uploadedGalleryUrls = [];
      if (galleryFiles.length > 0) {
        uploadedGalleryUrls = await uploadMultipleImages(galleryFiles);
      }

      const combinedImages = Array.from(
        new Set([frontImageUrl, backImageUrl, ...uploadedGalleryUrls].filter(Boolean))
      );

      const data = await createProduct(formData.category, {
        code: formData.code, name: formData.name, brand: formData.brand,
        gender: formData.gender, price: parseFloat(formData.price),
        stock: parseInt(formData.stock) || 0, description: formData.description,
        image_front: frontImageUrl, image_back: backImageUrl,
        images: combinedImages
      });
      if (data.success) {
        alert('✅ Product added successfully!');
        resetFormState();
        onProductAdded();
      } else { alert(`❌ Error: ${data.message}`); }
    } catch (error) {
      alert('❌ Failed to add product! ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const inputCls = "w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white";

  return (
    <div className="max-w-4xl mx-auto">
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6">Add New Product</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {/* Code & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Product Code * <span className="text-xs text-gray-400">(e.g., CK-WATCH-001-M)</span>
            </label>
            <input type="text" required value={formData.code}
              onChange={(e) => setFormData({...formData, code: e.target.value})}
              className={inputCls} placeholder="CK-WATCH-001-M" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category *</label>
            <select required value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})} className={inputCls}>
              <option value="watches">Watches</option>
              <option value="clothes">Clothes</option>
              <option value="bags">Bags</option>
              <option value="perfumes">Perfumes</option>
            </select>
          </div>
        </div>

        {/* Name & Brand */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Product Name *</label>
            <input type="text" required value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className={inputCls} placeholder="Calvin Klein Classic Watch" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Brand *</label>
            <input type="text" required value={formData.brand}
              onChange={(e) => setFormData({...formData, brand: e.target.value})}
              className={inputCls} placeholder="Calvin Klein" />
          </div>
        </div>

        {/* Price, Stock, Gender */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Price ($) *</label>
            <input type="number" required step="0.01" value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              className={inputCls} placeholder="99.99" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Stock Quantity</label>
            <input type="number" value={formData.stock}
              onChange={(e) => setFormData({...formData, stock: e.target.value})}
              className={inputCls} placeholder="10" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Gender *</label>
            <select required value={formData.gender}
              onChange={(e) => setFormData({...formData, gender: e.target.value})} className={inputCls}>
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
          <textarea value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            rows="3" className={inputCls} placeholder="Enter product description..." />
        </div>

        {/* Image Uploads */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {/* Front Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Front Image * <span className="text-xs text-gray-400">(Max 5MB)</span>
            </label>
            {frontPreview ? (
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-2">
                <img src={frontPreview} alt="Front preview" className="w-full h-48 sm:h-56 lg:h-64 object-cover rounded-lg" />
                <button type="button" onClick={() => removeImage('front')}
                  className="absolute top-3 right-3 bg-red-500 text-white p-1.5 sm:p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg">
                  <FaTimes className="text-xs sm:text-sm" />
                </button>
                <p className="text-xs text-gray-500 mt-1 text-center truncate px-2">{frontImageFile?.name}</p>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 sm:h-56 lg:h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <FaUpload className="text-3xl sm:text-4xl text-gray-400 mb-2 sm:mb-3" />
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 text-center px-2">
                  <span className="font-semibold">Click to upload</span> front image
                </p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP (MAX. 5MB)</p>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'front')} />
              </label>
            )}
          </div>

          {/* Back Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Back Image <span className="text-xs text-gray-400">(Optional, Max 5MB)</span>
            </label>
            {backPreview ? (
              <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-2">
                <img src={backPreview} alt="Back preview" className="w-full h-48 sm:h-56 lg:h-64 object-cover rounded-lg" />
                <button type="button" onClick={() => removeImage('back')}
                  className="absolute top-3 right-3 bg-red-500 text-white p-1.5 sm:p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg">
                  <FaTimes className="text-xs sm:text-sm" />
                </button>
                <p className="text-xs text-gray-500 mt-1 text-center truncate px-2">{backImageFile?.name}</p>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-48 sm:h-56 lg:h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <FaImage className="text-3xl sm:text-4xl text-gray-400 mb-2 sm:mb-3" />
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 text-center px-2">
                  <span className="font-semibold">Click to upload</span> back image
                </p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP (MAX. 5MB)</p>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'back')} />
              </label>
            )}
          </div>
        </div>

        {/* Additional Gallery Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Additional Gallery Images <span className="text-xs text-gray-400">(Optional, Multiple files, Max 5MB each)</span>
          </label>
          <label className="flex flex-col items-center justify-center w-full py-6 px-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <FaUpload className="text-2xl sm:text-3xl text-gray-400 mb-2" />
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 text-center">
              <span className="font-semibold">Click to select multiple gallery photos</span>
            </p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP (MAX. 5MB each)</p>
            <input
              type="file"
              multiple
              className="hidden"
              accept="image/*"
              onChange={handleGalleryFilesChange}
            />
          </label>

          {galleryPreviews.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {galleryPreviews.map((src, idx) => (
                <div
                  key={`${galleryFiles[idx]?.name || 'img'}-${idx}`}
                  className="relative border border-gray-200 dark:border-gray-600 rounded-lg p-1.5 bg-gray-50 dark:bg-gray-700"
                >
                  <img
                    src={src}
                    alt={`Gallery preview ${idx + 1}`}
                    className="w-full h-28 object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors shadow"
                    title="Remove image"
                  >
                    <FaTimes className="text-xs" />
                  </button>
                  <p className="text-[11px] text-gray-500 dark:text-gray-300 mt-1 truncate">
                    {galleryFiles[idx]?.name || `Image ${idx + 1}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-3">
          <button type="button" disabled={uploading}
            onClick={() => {
              if (window.confirm('Reset the form?')) {
                resetFormState();
              }
            }}
            className="w-full sm:w-auto px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold transition-colors text-sm sm:text-base disabled:opacity-50">
            Reset Form
          </button>
          <button type="submit" disabled={uploading}
            className="w-full sm:w-auto px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm sm:text-base">
            {uploading ? (
              <><div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>Uploading...</>
            ) : (
              <><FaPlus /> Add Product</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

// ── VIEW MODAL ───────────────────────────────────────────────────────────────
const ViewProductModal = ({ product, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-3 sm:p-4" onClick={onClose}>
    <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-xs sm:max-w-md md:max-w-2xl max-h-[92vh] overflow-y-auto"
      onClick={e => e.stopPropagation()}>
      <div className="p-4 sm:p-6">
        <div className="flex justify-between items-start mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Product Details</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-1">
            <FaTimes className="text-xl sm:text-2xl" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-3">
            <img 
              src={product.imageFront || product.image_front || "/assets/placeholder/placeholder-1.png"}
              alt={product.name}
              className="w-full h-52 sm:h-64 object-cover rounded-xl"
              onError={(e) => { e.target.src = "/assets/placeholder/placeholder-1.png"; }}
            />
            {product.imageBack && (
              <img src={product.imageBack} alt={`${product.name} back`}
                className="w-full h-52 sm:h-64 object-cover rounded-xl" />
            )}
          </div>

          <div className="space-y-3 sm:space-y-4">
            <InfoField label="Product Name" value={product.name} large />
            <InfoField label="Brand" value={product.brand} large />
            <div className="grid grid-cols-2 gap-3">
              <InfoField label="Code" value={product.code} />
              <InfoField label="Category" value={product.category} capitalize />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs sm:text-sm text-gray-500">Price</label>
                <p className="text-xl sm:text-2xl font-bold text-green-600">{product.price}</p>
              </div>
              <div>
                <label className="text-xs sm:text-sm text-gray-500">Stock</label>
                <p className={`text-xl sm:text-2xl font-bold ${product.stock < 10 ? 'text-red-600' : 'text-green-600'}`}>{product.stock}</p>
              </div>
            </div>
            <InfoField label="Gender" value={product.gender} capitalize />
            {product.description && <InfoField label="Description" value={product.description} small />}
          </div>
        </div>

        <div className="mt-4 sm:mt-6 flex justify-end">
          <button onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold text-sm sm:text-base">
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
);

// ── EDIT MODAL ───────────────────────────────────────────────────────────────
const EditProductModal = ({ product, setProduct, onSave, onClose }) => {
  const inputCls = "w-full px-3 sm:px-4 py-2 sm:py-2.5 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white";
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-3 sm:p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-xs sm:max-w-md md:max-w-2xl max-h-[92vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="p-4 sm:p-6">
          <div className="flex justify-between items-start mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Edit Product</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-1">
              <FaTimes className="text-xl sm:text-2xl" />
            </button>
          </div>

          <div className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
              <input type="text" value={product.name} onChange={(e) => setProduct({...product, name: e.target.value})} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
              <input type="text" value={product.brand} onChange={(e) => setProduct({...product, brand: e.target.value})} className={inputCls} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price</label>
                <input type="text" value={product.price} onChange={(e) => setProduct({...product, price: e.target.value})} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock</label>
                <input type="number" value={product.stock} onChange={(e) => setProduct({...product, stock: e.target.value})} className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gender</label>
              <select value={product.gender} onChange={(e) => setProduct({...product, gender: e.target.value})} className={inputCls}>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea value={product.description || ''} onChange={(e) => setProduct({...product, description: e.target.value})}
                rows="3" className={inputCls} />
            </div>
          </div>

          <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
            <button onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-semibold text-sm sm:text-base">
              Cancel
            </button>
            <button onClick={onSave}
              className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm sm:text-base">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── STOCK NOTIFICATIONS TAB ──────────────────────────────────────────────────
const StockNotificationsTab = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => { fetchRequests(); }, [filter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await getNotifyRequests({
        status: filter === 'all' ? '' : filter,
        limit: 100,
      });
      if (data.success) setRequests(data.requests);
    } catch (error) {
      console.error('Error:', error);
    } finally { setLoading(false); }
  };

  const deleteRequest = async (id) => {
    if (window.confirm('Delete this request?')) {
      await deleteNotifyRequest(id);
      fetchRequests();
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Stock Notification Requests</h3>
      
      <div className="flex gap-2 sm:gap-4 flex-wrap">
        {['pending', 'notified', 'all'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-lg font-semibold text-sm sm:text-base transition-all ${
              filter === f
                ? f === 'pending' ? 'bg-yellow-500 text-black' : f === 'notified' ? 'bg-green-500 text-white' : 'bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-10">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-yellow-500 mx-auto"></div>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-8 sm:p-12 text-center">
          <FaBell className="text-5xl sm:text-6xl text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-lg sm:text-xl font-semibold text-gray-700 dark:text-gray-300">No Requests Found</h3>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {requests.map((req) => (
            <div key={req.id} className="bg-gray-100 dark:bg-gray-700 rounded-xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h4 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white mb-2 truncate">{req.product_name}</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-xs sm:text-sm mb-3 sm:mb-4">
                    <MiniField label="Code" value={req.product_code} />
                    <MiniField label="Price" value={req.product_price} colored />
                    <MiniField label="Brand" value={req.product_brand} />
                    <MiniField label="Category" value={req.product_category} />
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-3">
                    <h5 className="font-semibold mb-2 text-sm text-gray-900 dark:text-white">Customer</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm">
                      <MiniField label="Name" value={req.customer_name} />
                      <MiniField label="Email" value={req.customer_email} />
                      <MiniField label="Phone" value={req.customer_phone || 'N/A'} />
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Requested: {new Date(req.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2 sm:gap-2 sm:ml-4 shrink-0">
                  {req.status === 'pending' ? (
                    <div className="px-3 sm:px-5 py-1.5 sm:py-2 bg-yellow-100 text-yellow-800 font-semibold rounded-lg text-xs sm:text-sm text-center">Pending</div>
                  ) : (
                    <div className="px-3 sm:px-5 py-1.5 sm:py-2 bg-green-100 text-green-800 font-semibold rounded-lg text-xs sm:text-sm flex items-center gap-1">
                      <FaCheckCircle /> Notified
                    </div>
                  )}
                  <button onClick={() => deleteRequest(req.id)}
                    className="px-3 sm:px-5 py-1.5 sm:py-2 bg-red-100 hover:bg-red-200 text-red-700 font-semibold rounded-lg text-xs sm:text-sm">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ── SHARED SMALL COMPONENTS ──────────────────────────────────────────────────

const InfoField = ({ label, value, large, small, capitalize }) => (
  <div>
    <label className="text-xs sm:text-sm text-gray-500">{label}</label>
    <p className={`font-semibold text-gray-900 dark:text-white ${capitalize ? 'capitalize' : ''} ${large ? 'text-base sm:text-lg' : small ? 'text-sm' : 'text-sm sm:text-base'}`}>{value}</p>
  </div>
);

const MiniField = ({ label, value, colored }) => (
  <div>
    <span className="text-gray-500">{label}:</span>
    <p className={`font-semibold truncate ${colored ? 'text-yellow-600' : 'text-gray-900 dark:text-white'}`}>{value}</p>
  </div>
);

const StatCard = ({ icon, title, value, color, alert }) => {
  const colors = {
    blue: "bg-blue-100 dark:bg-blue-900/30 text-blue-600",
    green: "bg-green-100 dark:bg-green-900/30 text-green-600",
    red: "bg-red-100 dark:bg-red-900/30 text-red-600",
    purple: "bg-purple-100 dark:bg-purple-900/30 text-purple-600",
  };
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-3 sm:p-4 lg:p-6 relative overflow-hidden">
      {alert && <FaBell className="absolute top-2 right-2 text-red-500 animate-pulse text-xs sm:text-sm" />}
      <div className={`${colors[color]} w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center text-lg sm:text-xl lg:text-2xl mb-3 sm:mb-4`}>
        {icon}
      </div>
      <h3 className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-0.5 sm:mb-1 leading-tight">{title}</h3>
      <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white truncate">{value}</p>
    </div>
  );
};

const TabButton = ({ active, onClick, children }) => (
  <button onClick={onClick}
    className={`px-3 sm:px-5 lg:px-6 py-3 sm:py-4 font-semibold whitespace-nowrap text-sm sm:text-base transition-colors ${
      active
        ? "text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400"
        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
    }`}>
    {children}
  </button>
);

// ── OVERVIEW TAB ─────────────────────────────────────────────────────────────
const OverviewTab = ({ stats, allProducts }) => {
  const lowStock = allProducts.filter(p => p.stock < 10);
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h3 className="text-base sm:text-xl font-bold mb-3 sm:mb-4 text-gray-900 dark:text-white">Products by Category</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {Object.entries(stats.categories).map(([cat, count]) => (
            <div key={cat} className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 sm:p-4">
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm capitalize mb-1">{cat}</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{count}</p>
            </div>
          ))}
        </div>
      </div>
      {lowStock.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <h3 className="text-base sm:text-lg font-bold text-red-800 dark:text-red-400 mb-3 flex items-center gap-2">
            <FaBell className="animate-pulse" /> Low Stock Alert ({lowStock.length})
          </h3>
          <div className="space-y-2 max-h-56 sm:max-h-64 overflow-y-auto">
            {lowStock.map(p => (
              <div key={p.code} className="flex justify-between items-center bg-white dark:bg-gray-800 rounded-lg p-2.5 sm:p-3 gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{p.code}</p>
                </div>
                <span className="bg-red-500 text-white px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold shrink-0">{p.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── PRODUCTS TAB ─────────────────────────────────────────────────────────────
const ProductsTab = ({ 
  products, searchQuery, setSearchQuery, filterGender, setFilterGender, 
  filterCategory, setFilterCategory, handleViewProduct, handleEditProduct, 
  handleDeleteProduct, handleRestockProduct, handleManagePhotos 
}) => (
  <div className="space-y-4 sm:space-y-6">
    {/* Search & Filters */}
    <div className="flex flex-col gap-3">
      <div className="relative">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <input type="text" placeholder="Search by name, code, or brand..."
          value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-red-500 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
      </div>
      <div className="flex gap-2 sm:gap-3">
        <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)}
          className="flex-1 px-2.5 sm:px-4 py-2.5 rounded-lg border text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white">
          <option value="all">All Genders</option>
          <option value="women">Women</option>
          <option value="men">Men</option>
        </select>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
          className="flex-1 px-2.5 sm:px-4 py-2.5 rounded-lg border text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white">
          <option value="all">All Categories</option>
          <option value="watches">Watches</option>
          <option value="clothes">Clothes</option>
          <option value="bags">Bags</option>
          <option value="perfumes">Perfumes</option>
        </select>
      </div>
    </div>

    {/* Mobile: Card layout | Tablet/Desktop: Table layout */}

    {/* Mobile cards (< md) */}
    <div className="md:hidden space-y-3">
      {products.map((p) => (
        <div key={p.code}
          className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3 border border-gray-200 dark:border-gray-600">
          <div className="flex gap-3 mb-3">
            <img 
              src={p.imageFront || p.image_front || "/assets/placeholder/placeholder-1.png"}
              alt={p.name}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover shrink-0"
              onError={(e) => { e.target.src = "/assets/placeholder/placeholder-1.png"; }}
            />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">{p.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{p.brand}</p>
              <p className="text-xs font-mono text-gray-600 dark:text-gray-300 mt-0.5 truncate">{p.code}</p>
            </div>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex gap-2 flex-wrap">
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded-full text-xs">{p.category}</span>
              <span className="font-semibold text-sm text-gray-900 dark:text-white">{p.price}</span>
            </div>
            <span className={`font-bold text-sm ${p.stock < 10 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
              Stock: {p.stock}
            </span>
          </div>
          {/* Action buttons for mobile */}
          <div className="flex gap-2 border-t border-gray-200 dark:border-gray-600 pt-2.5">
            <button onClick={() => handleViewProduct(p)}
              className="flex-1 flex items-center justify-center gap-1 py-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg text-xs font-medium transition-colors">
              <FaEye /> View
            </button>
            <button onClick={() => handleEditProduct(p)}
              className="flex-1 flex items-center justify-center gap-1 py-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg text-xs font-medium transition-colors">
              <FaEdit /> Edit
            </button>
            <button onClick={() => handleManagePhotos(p)}
              className="flex-1 flex items-center justify-center gap-1 py-1.5 text-orange-600 hover:bg-orange-50 rounded-lg text-xs font-medium transition-colors">
              <FaImage /> Photos
            </button>
            <button onClick={() => handleRestockProduct(p)}
              className="flex-1 flex items-center justify-center gap-1 py-1.5 text-purple-600 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg text-xs font-medium transition-colors">
              <FaBell /> Restock
            </button>
            <button onClick={() => handleDeleteProduct(p)}
              className="flex-1 flex items-center justify-center gap-1 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-xs font-medium transition-colors">
              <FaTrash /> Delete
            </button>
          </div>
        </div>
      ))}
    </div>

    {/* Desktop/Tablet table (≥ md) */}
    <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="w-full min-w-[640px]">
        <thead className="bg-gray-100 dark:bg-gray-700">
          <tr>
            {["Product", "Code", "Category", "Price", "Stock", "Actions"].map(h => (
              <th key={h} className="px-3 lg:px-4 py-3 text-left text-xs lg:text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {products.map((p) => (
            <tr key={p.code} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <td className="px-3 lg:px-4 py-3">
                <div className="flex items-center gap-2 lg:gap-3">
                  <img 
                    src={p.imageFront || p.image_front || "/assets/placeholder/placeholder-1.png"}
                    alt={p.name}
                    className="w-10 h-10 lg:w-12 lg:h-12 rounded-lg object-cover shrink-0"
                    onError={(e) => { e.target.src = "/assets/placeholder/placeholder-1.png"; }}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-xs lg:text-sm text-gray-900 dark:text-white truncate max-w-[120px] lg:max-w-none">{p.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{p.brand}</p>
                  </div>
                </div>
              </td>
              <td className="px-3 lg:px-4 py-3 font-mono text-xs lg:text-sm text-gray-900 dark:text-white whitespace-nowrap">{p.code}</td>
              <td className="px-3 lg:px-4 py-3">
                <span className="px-2 lg:px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded-full text-xs whitespace-nowrap">{p.category}</span>
              </td>
              <td className="px-3 lg:px-4 py-3 font-semibold text-xs lg:text-sm text-gray-900 dark:text-white whitespace-nowrap">{p.price}</td>
              <td className="px-3 lg:px-4 py-3">
                <span className={`font-bold text-xs lg:text-sm ${p.stock < 10 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                  {p.stock}
                </span>
              </td>
              <td className="px-3 lg:px-4 py-3">
                <div className="flex gap-1 lg:gap-2">
                  <button onClick={() => handleViewProduct(p)} className="p-1.5 lg:p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded transition-colors" title="View"><FaEye className="text-xs lg:text-sm" /></button>
                  <button onClick={() => handleEditProduct(p)} className="p-1.5 lg:p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded transition-colors" title="Edit"><FaEdit className="text-xs lg:text-sm" /></button>
                  <button onClick={() => handleManagePhotos(p)} className="p-1.5 lg:p-2 text-orange-600 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded transition-colors" title="Photos"><FaImage className="text-xs lg:text-sm" /></button>
                  <button onClick={() => handleRestockProduct(p)} className="p-1.5 lg:p-2 text-purple-600 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40 rounded transition-colors" title="Restock"><FaBell className="animate-pulse text-xs lg:text-sm" /></button>
                  <button onClick={() => handleDeleteProduct(p)} className="p-1.5 lg:p-2 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 rounded transition-colors" title="Delete"><FaTrash className="text-xs lg:text-sm" /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <p className="text-center text-xs sm:text-sm text-gray-600 dark:text-gray-400">
      Showing {products.length} product{products.length !== 1 ? 's' : ''}
    </p>
  </div>
);

// ── INVENTORY TAB ─────────────────────────────────────────────────────────────
const InventoryTab = ({ products }) => {
  const byBrand = {};
  products.forEach(p => {
    if (!byBrand[p.brand]) byBrand[p.brand] = { count: 0, stock: 0, value: 0 };
    byBrand[p.brand].count++;
    byBrand[p.brand].stock += p.stock;
    const price = typeof p.price === 'string' ? parseFloat(p.price.replace(/[^0-9.]/g, '')) : p.price;
    byBrand[p.brand].value += (price || 0) * p.stock;
  });
  return (
    <div className="space-y-4 sm:space-y-6">
      <h3 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">Inventory by Brand</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {Object.entries(byBrand).map(([brand, data]) => (
          <div key={brand} className="bg-gray-100 dark:bg-gray-700 rounded-xl p-3 sm:p-4">
            <h4 className="font-bold capitalize mb-2 text-sm sm:text-base text-gray-900 dark:text-white">{brand}</h4>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Products: <span className="font-semibold text-gray-900 dark:text-white">{data.count}</span></p>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Stock: <span className="font-semibold text-gray-900 dark:text-white">{data.stock}</span></p>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Value: <span className="font-semibold text-gray-900 dark:text-white">${data.value.toLocaleString()}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── ANALYTICS TAB ─────────────────────────────────────────────────────────────
const AnalyticsTab = ({ stats, products }) => {
  const brands = [...new Set(products.map(p => p.brand))];
  return (
    <div className="space-y-4 sm:space-y-6">
      <h3 className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">Quick Analytics</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-4 sm:p-6">
          <h4 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base text-gray-900 dark:text-white">Products by Category</h4>
          {Object.entries(stats.categories).map(([cat, count]) => (
            <div key={cat} className="mb-2 sm:mb-3">
              <div className="flex justify-between mb-1 text-xs sm:text-sm text-gray-900 dark:text-white">
                <span className="capitalize">{cat}</span>
                <span className="font-semibold">{count}</span>
              </div>
              <div className="w-full bg-gray-300 dark:bg-gray-600 rounded-full h-1.5 sm:h-2">
                <div className="bg-red-500 h-1.5 sm:h-2 rounded-full transition-all"
                  style={{ width: `${stats.totalProducts ? (count / stats.totalProducts) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-4 sm:p-6">
          <h4 className="font-bold mb-3 sm:mb-4 text-sm sm:text-base text-gray-900 dark:text-white">Top Brands</h4>
          {brands.slice(0, 5).map(brand => {
            const count = products.filter(p => p.brand === brand).length;
            return (
              <div key={brand} className="flex justify-between items-center mb-2.5 sm:mb-3">
                <span className="capitalize text-xs sm:text-sm text-gray-900 dark:text-white truncate mr-2">{brand}</span>
                <span className="bg-red-500 text-white px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-bold shrink-0">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;