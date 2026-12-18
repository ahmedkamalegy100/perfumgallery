// App.jsx - FINAL VERSION WITH CATEGORY LANDING PAGES
import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import NavBar from "./components/NavBar/NavBar";
import Hero from "./components/Hero/Hero";
import CategoryWomen from "./components/Category/Categorywomen";
import CategoryMen from "./components/Category/Categorymen";
import Watches from "./components/Watches/Watches.jsx";
import Clothes from "./components/Clothes/Clothes.jsx";
import Bags from "./components/Bags/Bags.jsx";
import Perfumes from "./components/Perfumes/Perfumes.jsx";
import Footer from "./components/Footer/Footer.jsx";
import Popup from "./components/Popup/Popup.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";

import AOS from "aos";
import "aos/dist/aos.css";

import Orders from "./pages/Orders/Orders.jsx";
import WatchesBrand from "./pages/Watches/WatchesBrand.jsx";
import ClothesBrand from "./pages/Clothes/ClothesBrand.jsx";
import BagsBrand from "./pages/Bags/BagsBrand.jsx";
import PerfumeBrand from "./pages/Perfumes/PerfumesBrand.jsx";
import ProductPage from "./pages/Product/ProductPages.jsx";

// Landing Pages
import Women from "./pages/Women/Women.jsx";
import Men from "./pages/Men/Men.jsx";
import Contact from "./pages/Contact/Contact.jsx";
import AdminDashboard from "./pages/Admin/AdminDashboard.jsx";
import AdminLogin from "./pages/Admin/AdminLogin.jsx";

// Category Landing Pages - Women
import WomenWatches from "./pages/Women/WomenWatches.jsx";
import WomenBags from "./pages/Women/WomenBags.jsx";
import WomenClothes from "./pages/Women/WomenClothes.jsx";
import WomenPerfumes from "./pages/Women/WomenPerfumes.jsx";

// Category Landing Pages - Men
import MenWatches from "./pages/Men/MenWatches.jsx";
import MenBags from "./pages/Men/MenBags.jsx";
import MenClothes from "./pages/Men/MenClothes.jsx";
import MenPerfumes from "./pages/Men/MenPerfumes.jsx";

import CartPage from "./pages/Cart/CartPage";
import AddressPage from "./pages/Checkout/AddressPage";
import PaymentPage from "./pages/Checkout/PaymentPage";
import ConfirmationPage from "./pages/Checkout/ConfirmationPage";

import { CartProvider, useCart } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import NotifyMe from "./pages/NotifyMe/NotifyMe.jsx";

function AppContent() {
  const [orderPopup, setOrderPopup] = useState(false);

  const { cart } = useCart();
  const cartCount = cart.length;

  const handleOrderPopup = () => setOrderPopup(!orderPopup);

  useEffect(() => {
    AOS.init({ duration: 2000, easing: "ease-in-sine", offset: 100 });
  }, []);

  return (
    <div className="app-shell bg-gray-50 dark:bg-gray-900 dark:text-white duration-200">
      <NavBar cartCount={cartCount} />

      <main>
        <Routes>
          {/* HOME PAGE */}
          <Route
            path="/"
            element={
              <>
                <Hero handleOrderPopup={handleOrderPopup} />

                {/* WOMEN'S SECTION */}
                <div className="section-women bg-pink-50 dark:bg-pink-900/10">
                  <CategoryWomen />
                  <Watches
                    title="The Time Meister Collection"
                    gender="women"
                    autoplayDelay={3000}
                  />
                  <Clothes
                    title="Brand Clothes Collection"
                    gender="women"
                    autoplayDelay={3500}
                  />
                  <Bags
                    title="Luxury Bags Collection"
                    gender="women"
                    autoplayDelay={3500}
                  />
                  <Perfumes
                    title="Luxury Perfumes Collection"
                    gender="women"
                    autoplayDelay={3500}
                  />
                </div>

                {/* MEN'S SECTION */}
                <div className="section-men bg-blue-50 dark:bg-blue-900/10">
                  <CategoryMen />
                  <Watches
                    title="Men's Watch Collection"
                    gender="men"
                    autoplayDelay={3000}
                  />
                  <Clothes
                    title="Men's Clothes Collection"
                    gender="men"
                    autoplayDelay={3500}
                  />
                  <Bags
                    title="Men's Bags Collection"
                    gender="men"
                    autoplayDelay={3500}
                  />
                  <Perfumes
                    title="Men's Perfumes Collection"
                    gender="men"
                    autoplayDelay={3500}
                  />
                </div>
              </>
            }
          />

          {/* PRODUCT DETAIL PAGE */}
          <Route
            path="/product/:category/:code"
            element={<div className="page-top-offset"><ProductPage /></div>}
          />

          {/* CATEGORY LANDING PAGES - WOMEN */}
          <Route path="/women/watches"  element={<div className="page-top-offset"><WomenWatches /></div>} />
          
          <Route path="/women/clothes"  element={<div className="page-top-offset"><WomenClothes /></div>} />
          <Route path="/women/bags"     element={<div className="page-top-offset"><WomenBags /></div>} />
          <Route path="/women/perfumes" element={<div className="page-top-offset"><WomenPerfumes /></div>} />

          {/* CATEGORY LANDING PAGES - MEN */}
          <Route path="/men/watches"    element={<div className="page-top-offset"><MenWatches /></div>} />
          
          <Route path="/men/clothes"    element={<div className="page-top-offset"><MenClothes /></div>} />
          <Route path="/men/bags"       element={<div className="page-top-offset"><MenBags /></div>} />
          <Route path="/men/perfumes"   element={<div className="page-top-offset"><MenPerfumes /></div>} />

          {/* BRAND PAGES - OLD ROUTES (backward compatibility) */}
          <Route path="/watches/:brand"  element={<div className="page-top-offset"><WatchesBrand /></div>} />
          <Route path="/clothes/:brand"  element={<div className="page-top-offset"><ClothesBrand /></div>} />
          <Route path="/bags/:brand"     element={<div className="page-top-offset"><BagsBrand /></div>} />
          
          <Route path="/perfumes/:brand" element={<div className="page-top-offset"><PerfumeBrand /></div>} />

          {/* LANDING PAGES */}
          <Route path="/women"   element={<div className="page-top-offset"><Women /></div>} />
          <Route path="/men"     element={<div className="page-top-offset"><Men /></div>} />
          <Route path="/contact" element={<div className="page-top-offset"><Contact /></div>} />

          {/* ADMIN ROUTES */}
          <Route path="/admin/login" element={<div className="page-top-offset"><AdminLogin /></div>} />
          <Route
            path="/admin"
            element={
              <div className="page-top-offset">
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              </div>
            }
          />

          {/* BRAND PAGES - NEW GENDER-BASED ROUTES */}
          <Route path="/:gender/watches/:brand"  element={<div className="page-top-offset"><WatchesBrand /></div>} />
          <Route path="/:gender/clothes/:brand"  element={<div className="page-top-offset"><ClothesBrand /></div>} />
          <Route path="/:gender/bags/:brand"     element={<div className="page-top-offset"><BagsBrand /></div>} />
          
          <Route path="/:gender/perfumes/:brand" element={<div className="page-top-offset"><PerfumeBrand /></div>} />

          {/* CHECKOUT & CART */}
          <Route path="/cart"                    element={<div className="page-top-offset"><CartPage /></div>} />
          <Route path="/checkout/address"        element={<div className="page-top-offset"><AddressPage /></div>} />
          <Route path="/checkout/payment"        element={<div className="page-top-offset"><PaymentPage /></div>} />
          <Route path="/checkout/confirmation"   element={<div className="page-top-offset"><ConfirmationPage /></div>} />

          <Route path="/orders"    element={<div className="page-top-offset"><Orders /></div>} />
          <Route path="/notify-me" element={<div className="page-top-offset"><NotifyMe /></div>} />
        </Routes>
      </main>

      <Footer />
      <Popup orderPopup={orderPopup} handleOrderPopup={handleOrderPopup} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppContent />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}