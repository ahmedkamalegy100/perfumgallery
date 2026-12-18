// src/pages/Bags/BagsBrand.jsx
import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import GenderToggle from "../../components/GenderToggle/GenderToggle";
import { formatPrice } from "../../utils/formatPrice";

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

  /*
   * BUG FIX: flippedCode tracks touch-flipped cards.
   * Desktop flip is handled by CSS (.cb-card-wrap:hover .cb-flip).
   * Touch flip is handled via inline style on .cb-flip.
   * These two mechanisms are intentionally kept separate — the `cb-group`
   * class has been REMOVED from .cb-flip (it was causing double-flip on
   * desktop: both .cb-card-wrap:hover AND .cb-group:hover fired).
   */
  const [flippedCode, setFlippedCode] = useState(null);

  const { products: allBags, loading, error } = useProductsByCategory("bags", {
    gender: currentGender,
  });

  // ── Loading state ────────────────────────────────────────
  if (loading) {
    return (
      <section className="cb-page">
        <div className="cb-container">
          <div className="cb-loading-wrap">
            <div className="clothes-spinner-ring clothes-spinner-ring--outer"></div>
            <div className="clothes-spinner-ring clothes-spinner-ring--mid"></div>
            <div className="clothes-spinner-ring clothes-spinner-ring--inner"></div>
          </div>
        </div>
      </section>
    );
  }

  // ── Error state ──────────────────────────────────────────
  if (error) {
    return (
      <section className="cb-page">
        <div className="cb-container">
          <div className="cb-empty">
            <h2 className="cb-empty-title" style={{ color: '#dc2626' }}>
              Error loading products
            </h2>
            <p style={{ color: '#6b7280', fontSize: 'clamp(0.8rem,1.5vw,1rem)', marginBottom: '1rem' }}>
              {error}
            </p>
            <Link to="/" className="cb-empty-link">Back Home</Link>
          </div>
        </div>
      </section>
    );
  }

  /*
   * BUG FIX: uniqueBrands and filteredBags are derived AFTER the loading
   * check, so we never show "No clothes found" while data is still fetching.
   * Previously uniqueBrands was computed before the loading guard,
   * meaning it always started as [] during the loading phase.
   */
  const uniqueBrands = Array.from(
    new Set(allBags.map(c => slugify(c.brand)))
  ).filter(Boolean);

  const filteredBags = allBags.filter(
    c => slugify(c.brand) === normalizedBrand
  );

  // ── Empty state (only after loading is confirmed done) ───
  if (filteredBags.length === 0) {
    return (
      <section className="cb-page">
        <div className="cb-container">
          <div className="cb-empty">
            <h2 className="cb-empty-title">No bags found for "{unslug(brand)}"</h2>
            <Link to="/" className="cb-empty-link">Back Home</Link>
          </div>
        </div>
      </section>
    );
  }

  // ── Success state ────────────────────────────────────────
  return (
    <section className="cb-page">
      <div className="cb-container">

        {/* Gender Toggle */}
        <GenderToggle
          currentGender={currentGender}
          category="bags"
          brand={normalizedBrand}
        />

        <h2 className="cb-title">
          {unslug(brand)} {currentGender === "men" ? "Men's" : "Women's"} Collection
        </h2>

        {/* ── Flip-card grid ─────────────────────────────────── */}
        <div className="cb-grid">
          {filteredBags.map(item => {
            const isFlipped = flippedCode === item.code;

            return (
              <div
                key={item.code}
                className="cb-card-wrap"
                /*
                 * BUG FIX (touch):
                 * Previously e.preventDefault() was called BEFORE the
                 * e.target.closest('button') check, which meant that even
                 * tapping the "Shop Now" button on touch devices was
                 * intercepted and navigate() never fired.
                 *
                 * Fix: check the target FIRST. Only call preventDefault()
                 * (to suppress the ghost-click / navigation on the Link)
                 * if we're toggling the card, not clicking the button.
                 */
                onTouchEnd={(e) => {
                  if (e.target.closest('button') || e.target.closest('a')) return;
                  e.preventDefault();
                  setFlippedCode(isFlipped ? null : item.code);
                }}
              >
                {/*
                 * BUG FIX (desktop double-flip):
                 * The `cb-group` class was placed on the inner .cb-flip div,
                 * so BOTH of these CSS rules fired on hover:
                 *   1. .cb-card-wrap:hover .cb-flip  → rotate 180deg
                 *   2. .cb-group:hover               → rotate 180deg (again)
                 * This caused the card to flip back to 0deg on hover.
                 *
                 * Fix: removed `cb-group` from this element entirely.
                 * Desktop flip is now driven ONLY by .cb-card-wrap:hover .cb-flip.
                 * Touch flip is driven by the inline `transform` style below.
                 */}
                <div
                  className="cb-flip"
                  style={isFlipped ? { transform: 'rotateY(180deg)' } : undefined}
                >

                  {/* ── Front face ─────────────────────────────── */}
                  <div className="cb-face">
                    <img
                      src={item.image_front}
                      alt={`${item.name} front`}
                      className="cb-face__img"
                      loading="lazy"
                    />
                  </div>

                  {/* ── Back face ──────────────────────────────── */}
                  <div className="cb-face cb-face--back">
                    <img
                      src={item.image_back}
                      alt={`${item.name} back`}
                      className="cb-face__img"
                      loading="lazy"
                    />
                    <div className="cb-back-overlay">
                      <div>
                        <h3 className="cb-back__name">{item.name}</h3>
                        <p className="cb-back__code">{item.code}</p>
                        <p className="cb-back__price">{formatPrice(item.price)}</p>
                        {item.stock > 0
                          ? <p className="text-green-400 text-xs mt-2">In Stock: {item.stock}</p>
                          : <p className="text-red-400 text-xs mt-2">Out of Stock</p>
                        }
                      </div>
                      <div className="flex flex-col items-center gap-2 w-full">
                        <button
                          onClick={() => navigate("/orders", { state: { product: { ...item, category: "bags" } } })}
                          className="cb-back__btn w-full"
                          type="button"
                        >
                          {item.stock > 0 ? "Shop Now" : "Out of Stock"}
                        </button>
                        {item.code && (
                          <Link
                            to={`/product/bags/${encodeURIComponent(item.code)}`}
                            onClick={(e) => e.stopPropagation()}
                            className="mx-auto inline-flex items-center justify-center bg-white/90 text-black px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium hover:bg-white transition"
                          >
                            View Details
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* ── Brand navigation ───────────────────────────────── */}
        {uniqueBrands.length > 0 && (
          <nav className="cb-brand-nav" aria-label="Browse by brand">
            {uniqueBrands.map(b => (
              <Link
                key={b}
                to={`/${currentGender}/bags/${b}`}
                className={`cb-brand-nav__pill ${
                  b === normalizedBrand ? 'cb-brand-nav__pill--active' : ''
                }`}
              >
                {unslug(b)}
              </Link>
            ))}
          </nav>
        )}

      </div>
    </section>
  );
};

export default BagsBrand;