// src/pages/Perfumes/PerfumesBrand.jsx
import React, { useState, useCallback, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import { useBrands } from "../../hooks/useBrands";
import GenderToggle from "../../components/GenderToggle/GenderToggle";

// "Calvin Klein" and "calvin-klein" both become "calvin-klein", so the URL slug
// matches the brand stored in the database whether or not it contains spaces.
const slugify = (s) => s?.toLowerCase().trim().replace(/\s+/g, "-");

// "calvin-klein" -> "calvin klein" (for display only)
const unslug = (s) => s?.replace(/-/g, " ");

const PerfumesBrand = () => {
  const { brand, gender } = useParams();
  const navigate = useNavigate();
  const [activeBrand, setActiveBrand] = useState(null);
  const [flippedCards, setFlippedCards] = useState(new Set());
  // Ghost-hover guard: suppress the fake mouseenter that fires after touch on iOS
  const isTouchRef = useRef(false);

  const normalizedBrand = slugify(brand);
  const currentGender = gender || "women";

  const { products: allPerfumes, loading, error } = useProductsByCategory("perfumes", {
    gender: currentGender,
  });

  // useBrands keeps doing the brand listing; we only convert each name to its
  // hyphenated slug so links and the active-brand check match the URL.
  const brandList = useBrands(allPerfumes);
  const uniqueBrands = Array.from(new Set(brandList.map(slugify))).filter(Boolean);

  const filteredPerfumes = allPerfumes.filter(
    (p) => slugify(p.brand) === normalizedBrand
  );

  // Toggle flip — works for both mouse (via hover CSS) and touch tap
  const toggleFlip = useCallback((code) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      next.has(code) ? next.delete(code) : next.add(code);
      return next;
    });
  }, []);

  const handleCardTouch = useCallback(
    (e, code) => {
      if (e.target.closest("button") || e.target.closest("a")) return;
      e.preventDefault();
      isTouchRef.current = true;
      toggleFlip(code);
    },
    [toggleFlip]
  );

  // Toggle active brand on touch
  const handleBrandTouch = useCallback(
    (e, b) => {
      e.preventDefault();
      isTouchRef.current = true;
      setActiveBrand((prev) => (prev === b ? null : b));
    },
    []
  );

  const handleBrandMouseEnter = useCallback((b) => {
    if (isTouchRef.current) { isTouchRef.current = false; return; }
    setActiveBrand(b);
  }, []);

  /* ── Loading ─────────────────────────────────────────── */
  if (loading) {
    return (
      <section className="pb-page" aria-label="Loading perfumes">
        <div className="pb-container">
          <div className="pb-state-wrap">
            <div
              className="pb-spinner"
              role="status"
              aria-label="Loading"
            >
              <div className="pb-spinner__ring pb-spinner__ring--outer"></div>
              <div className="pb-spinner__ring pb-spinner__ring--mid"></div>
              <div className="pb-spinner__ring pb-spinner__ring--inner"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ── Error ───────────────────────────────────────────── */
  if (error) {
    return (
      <section className="pb-page" aria-label="Error">
        <div className="pb-container">
          <div className="pb-state-wrap">
            <h2 className="pb-state__title pb-state__title--error" role="alert">
              Error loading perfumes
            </h2>
            <p className="pb-state__msg">{error}</p>
            <Link to="/" className="pb-state__back-btn">Back Home</Link>
          </div>
        </div>
      </section>
    );
  }

  /* ── Empty ───────────────────────────────────────────── */
  if (filteredPerfumes.length === 0) {
    return (
      <section className="pb-page" aria-label={`No perfumes for ${unslug(brand)}`}>
        <div className="pb-container">
          <div className="pb-empty">
            <h2 className="pb-empty__title">No perfumes found for "{unslug(brand)}"</h2>
            <Link to="/" className="pb-empty__link">Back Home</Link>
          </div>
        </div>
      </section>
    );
  }

  /* ── Main render ─────────────────────────────────────── */
  return (
    <section
      className="pb-page"
      aria-label={`${unslug(brand)} ${currentGender === "men" ? "Men's" : "Women's"} Fragrance Collection`}
    >
      <div className="pb-container">

        {/* ── Gender Toggle ──────────────────────────────── */}
        <div className="pb-gender-toggle-wrap">
          <GenderToggle
            currentGender={currentGender}
            category="perfumes"
            brand={normalizedBrand}
          />
        </div>

        {/* ── Page Heading ───────────────────────────────── */}
        <div className="pb-heading-wrap">
          <p className="pb-heading__eyebrow">Fragrance Collection</p>
          <h1 className="pb-heading__title">
            <span className="pb-heading__brand">{unslug(brand)}</span>
            <span className="pb-heading__suffix">
              {currentGender === "men" ? "Men's Collection" : "Women's Collection"}
            </span>
          </h1>
          <div className="pb-heading__divider" aria-hidden="true">
            <div className="pb-heading__divider-line pb-heading__divider-line--left"></div>
            <div className="pb-heading__divider-dot pb-heading__divider-dot--ping"></div>
            <div className="pb-heading__divider-dot"></div>
            <div className="pb-heading__divider-line pb-heading__divider-line--right"></div>
          </div>
        </div>

        {/* ── Card Grid ──────────────────────────────────── */}
        <div className="pb-grid" role="list" aria-label={`${unslug(brand)} perfumes`}>
          {filteredPerfumes.map((perfume) => {
            const isFlipped = flippedCards.has(perfume.code);

            return (
              <div
                key={perfume.code}
                role="listitem"
                aria-label={`${perfume.name}, $${perfume.price}`}
                className={`pb-card-wrap${isFlipped ? " pb-card-wrap--flipped" : ""}`}
                /* Touch: tap to flip */
                onTouchEnd={(e) => handleCardTouch(e, perfume.code)}
                /* Keyboard: Enter/Space to flip */
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleFlip(perfume.code);
                  }
                }}
                tabIndex={0}
                style={{ touchAction: "manipulation" }}
              >
                <div
                  className="pb-card"
                  aria-live="polite"
                  aria-label={isFlipped ? "Back of card" : "Front of card"}
                >
                  {/* ── Front face ───────────────────── */}
                  <div
                    className="pb-card__face pb-card__face--front"
                    aria-hidden={isFlipped}
                  >
                    <img
                      src={perfume.image_front}
                      alt={`${perfume.name} front`}
                      className="pb-card__img"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                    />
                    {/* Top accent */}
                    <div className="pb-card__accent" aria-hidden="true"></div>
                    {/* Brand badge */}
                    <div
                      className="pb-card__brand-badge"
                      aria-label={`Brand: ${perfume.brand}`}
                    >
                      <span className="pb-card__brand-text">{perfume.brand}</span>
                    </div>
                    {/* Price chip */}
                    <div
                      className="pb-card__price-chip"
                      aria-label={`Price: $${perfume.price}`}
                    >
                      <span className="pb-card__price-text">${perfume.price}</span>
                    </div>
                    {/* Tap hint — touch devices only */}
                    <div className="pb-card__hint" aria-hidden="true">
                      <span className="pb-card__hint-text">Tap to see details</span>
                    </div>
                  </div>

                  {/* ── Back face ────────────────────── */}
                  <div
                    className="pb-card__face pb-card__face--back"
                    aria-hidden={!isFlipped}
                  >
                    <img
                      src={perfume.image_back}
                      alt={`${perfume.name} back`}
                      className="pb-card__img"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                    />
                    <div className="pb-card__back-overlay">
                      <div className="pb-card__back-info">
                        <p className="pb-card__back-name">{perfume.name}</p>
                        <p className="pb-card__back-price">${perfume.price}</p>
                        <p className="pb-card__back-code">{perfume.code}</p>
                        <p
                          className={`pb-card__back-stock${
                            perfume.stock > 0
                              ? " pb-card__back-stock--in"
                              : " pb-card__back-stock--out"
                          }`}
                        >
                          {perfume.stock > 0
                            ? `In Stock: ${perfume.stock}`
                            : "Out of Stock"}
                        </p>
                      </div>

                      <div className="flex flex-col items-center gap-2 w-full">
                        <button
                          onClick={() =>
                            navigate("/orders", {
                              state: {
                                product: { ...perfume, category: "perfumes" },
                              },
                            })
                          }
                          aria-label={
                            perfume.stock > 0
                              ? `Buy ${perfume.name}`
                              : `${perfume.name} is out of stock — get notified`
                          }
                          className={`pb-card__buy-btn w-full${
                            perfume.stock === 0 ? " pb-card__buy-btn--out-of-stock" : ""
                          }`}
                        >
                          {perfume.stock > 0 ? "Shop Now" : "Out of Stock"}
                        </button>
                        {perfume.code && (
                          <Link
                            to={`/product/perfumes/${encodeURIComponent(perfume.code)}`}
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

        {/* ── Brand Navigation ───────────────────────────── */}
        <nav className="pb-brands" aria-label="Other brands">
          <div className="pb-brands__header">
            <p className="pb-brands__eyebrow">Explore More</p>
            <h2 className="pb-brands__title">Other Brands</h2>
          </div>

          <div className="pb-brands__grid" role="list">
            {uniqueBrands.map((b) => (
              <Link
                key={b}
                to={`/${currentGender}/perfumes/${b}`}
                role="listitem"
                onMouseEnter={() => handleBrandMouseEnter(b)}
                onMouseLeave={() => setActiveBrand(null)}
                onTouchEnd={(e) => handleBrandTouch(e, b)}
                aria-label={`Shop ${unslug(b)} perfumes`}
                aria-current={b === normalizedBrand ? "page" : undefined}
                className={`pb-brand-btn group${
                  b === normalizedBrand || activeBrand === b
                    ? " pb-brand-btn--active"
                    : ""
                }`}
                style={{ touchAction: "manipulation" }}
              >
                <div className="pb-brand-btn__accent" aria-hidden="true"></div>
                <div className="pb-brand-btn__bg" aria-hidden="true"></div>
                <span className="pb-brand-btn__label">{unslug(b)}</span>
                <span className="pb-brand-btn__underline" aria-hidden="true"></span>
              </Link>
            ))}
          </div>
        </nav>

      </div>
    </section>
  );
};

export default PerfumesBrand;