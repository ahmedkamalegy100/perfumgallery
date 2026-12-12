// src/components/Clothes/Clothes.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import { useBrands } from "../../hooks/useBrands";

// FOR EGP price formatting//

import { formatPrice } from "../../utils/formatPrice";

//FOR EGP price formatting//

const slugifyBrand = (brand) =>
  brand?.toLowerCase().trim().replace(/\s+/g, "-") || "unknown";

const Clothes = ({ title = "Clothes Collection", gender = "women" }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [activeBrand, setActiveBrand] = useState(null);
  const { products: clothesData, loading, error } = useProductsByCategory('clothes', { gender });
  const uniqueBrands = useBrands(clothesData);

  // ── Loading state ────────────────────────────────────────
  if (loading) {
    return (
      <section className="clothes-section">
        <div className="clothes-container clothes-state">
          <h2 className="clothes-state-title">{title}</h2>
          <div className="clothes-spinner-wrap">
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
      <section className="clothes-section">
        <div className="clothes-container clothes-state">
          <h2 className="clothes-state-title">{title}</h2>
          <p className="clothes-state-msg" style={{ color: '#dc2626' }}>
            Error loading clothes: {error}
          </p>
        </div>
      </section>
    );
  }

  // ── Empty state ──────────────────────────────────────────
  if (clothesData.length === 0) {
    return (
      <section className="clothes-section">
        <div className="clothes-container clothes-state">
          <h2 className="clothes-state-title">{title}</h2>
          <p className="clothes-state-msg">No clothes available</p>
        </div>
      </section>
    );
  }

  // ── Success state ────────────────────────────────────────
  return (
    <section className="clothes-section">

      {/* Background blobs */}
      <div className="clothes-blobs">
        <div className="clothes-blob clothes-blob--tl"></div>
        <div className="clothes-blob clothes-blob--tr"></div>
        <div className="clothes-blob clothes-blob--bl"></div>
      </div>

      <div className="clothes-container">

        {/* ── Header ────────────────────────────────────────── */}
        <div className="clothes-header" data-aos="fade-down">
          <div className="clothes-header__inner">
            <div className="clothes-header__icon"></div>
            <p className="clothes-header__eyebrow">Fashion Forward</p>
            <h2 className="clothes-header__title">
              <span className="clothes-header__title-gradient">{title}</span>
            </h2>
            <div className="clothes-header__divider">
              <div className="clothes-header__divider-line clothes-header__divider-line--left"></div>
              <div className="clothes-header__divider-dot clothes-header__divider-dot--ping"></div>
              <div className="clothes-header__divider-dot"></div>
              <div className="clothes-header__divider-line clothes-header__divider-line--right"></div>
            </div>
          </div>
        </div>

        {/* ── Product Grid ───────────────────────────────────── */}
        <div className="clothes-grid">
          {clothesData.map((item, index) => {
            const routeName = slugifyBrand(item.brand);
            const isActive = activeIndex === index;

            return (
              <div
                key={item.code}
                data-aos="zoom-in"
                data-aos-delay={index * 80}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  setActiveIndex(activeIndex === index ? null : index);
                }}
                className="group"
              >
                <div className={`clothes-card${isActive ? ' clothes-card--active' : ''}`}>
                  <div className="clothes-card__top-bar"></div>

                  {/* Image */}
                  <div className="clothes-card__img-wrap">
                    {/* Image inner wrapper — scales + rotates on active */}
                    <div className={`clothes-card__img-inner${isActive ? ' clothes-card__img-inner--active' : ''}`}>
                      <img
                        src={item.image_front}
                        alt={item.name}
                        className="clothes-card__img"
                        loading="lazy"
                      />
                    </div>

                    {/* Dynamic overlay */}
                    <div className={`clothes-card__overlay${isActive ? ' clothes-card__overlay--active' : ''}`}></div>

                    {/* Brand badge */}
                    <div className={`clothes-card__badge${isActive ? ' clothes-card__badge--active' : ''}`}>
                      <span className="clothes-card__badge-text">{item.brand}</span>
                    </div>

                    {/* Arrow button — fades in on active */}
                    <div className={`clothes-card__arrow-wrap${isActive ? ' clothes-card__arrow-wrap--active' : ''}`}>
                      <Link
                        to={`/${gender}/clothes/${routeName}`}
                        className="clothes-card__arrow"
                        aria-label={`View ${item.brand} collection`}
                      >
                        <svg
                          className="clothes-card__arrow-icon"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M14 5l7 7m0 0l-7 7m7-7H3"
                          />
                        </svg>
                      </Link>
                    </div>

                    <div className="clothes-card__bottom-fade"></div>

                    {/* Price */}
                    <div className="clothes-card__price-wrap">
                      <div className="clothes-card__price-pill">
                        <p className="clothes-card__price">{formatPrice(item.price)}</p>
                      </div>
                    </div>

                    {/* Stock */}
                    {item.stock !== undefined && item.stock !== null && (
                      <div
                        className={`clothes-card__stock${
                          item.stock > 0
                            ? " clothes-card__stock--in"
                            : " clothes-card__stock--out"
                        }`}
                        aria-label={
                          item.stock > 0 ? `${item.stock} in stock` : "Out of stock"
                        }
                      >
                        {item.stock > 0 ? `Stock: ${item.stock}` : "Out of Stock"}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="clothes-card__content">
                    <h3 className="clothes-card__name">{item.name}</h3>

                    <div className="clothes-card__code-row">
                      <div className="clothes-card__code-dots">
                        <div className="clothes-card__code-dot clothes-card__code-dot--blue"></div>
                        <div className="clothes-card__code-dot clothes-card__code-dot--indigo"></div>
                        <div className="clothes-card__code-dot clothes-card__code-dot--violet"></div>
                      </div>
                      <p className="clothes-card__code-text">{item.code}</p>
                    </div>

                    <div className="flex flex-col items-center gap-2 w-full">
                      <Link
                        to={`/${gender}/clothes/${routeName}`}
                        className="clothes-card__cta w-full text-center"
                        aria-label={`Explore ${item.name ?? item.brand ?? "clothes"}`}
                      >
                        Explore Now
                      </Link>

                      {item.code && (
                        <Link
                          to={`/product/clothes/${encodeURIComponent(item.code)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mx-auto inline-flex items-center justify-center border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Corner accent — fades in on active */}
                  <div className={`clothes-card__corner${isActive ? ' clothes-card__corner--active' : ''}`}></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Brands ────────────────────────────────────────── */}
        {uniqueBrands.length > 0 && (
          <div className="clothes-brands" data-aos="fade-up">
            <div className="clothes-brands__header">
              <div className="clothes-brands__header-inner">
                <div className="clothes-brands__header-glow"></div>
                <p className="clothes-brands__eyebrow">Top Brands</p>
                <h3 className="clothes-brands__title">Shop by Brand</h3>
              </div>
            </div>

            <div className="clothes-brands__list">
              {uniqueBrands.map((brand, index) => (
                <Link
                  key={brand}
                  to={`/${gender}/clothes/${slugifyBrand(brand)}`}
                  data-aos="flip-up"
                  data-aos-delay={index * 60}
                  onMouseEnter={() => setActiveBrand(brand)}
                  onMouseLeave={() => setActiveBrand(null)}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    setActiveBrand(activeBrand === brand ? null : brand);
                  }}
                  className="group"
                >
                  <div className={`clothes-brand-chip${activeBrand === brand ? ' clothes-brand-chip--active' : ''}`}>
                    <div className={`clothes-brand-chip__bg${activeBrand === brand ? ' clothes-brand-chip__bg--active' : ''}`}></div>
                    <div className={`clothes-brand-chip__top-bar${activeBrand === brand ? ' clothes-brand-chip__top-bar--active' : ''}`}></div>
                    <span className={`clothes-brand-chip__label${activeBrand === brand ? ' clothes-brand-chip__label--active' : ''}`}>{brand}</span>
                    <div className={`clothes-brand-chip__underline${activeBrand === brand ? ' clothes-brand-chip__underline--active' : ''}`}></div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default Clothes;