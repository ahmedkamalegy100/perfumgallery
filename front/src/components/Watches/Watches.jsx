// src/components/Watches/Watches.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useProductsByCategory } from "../../hooks/useProducts";
import { useBrands } from "../../hooks/useBrands";
import { formatPrice } from "../../utils/formatPrice";

const Watches = ({ title = "Watch Collection", gender = "women" }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [activeBrand, setActiveBrand] = useState(null);
  const { products: watchesData, loading, error } = useProductsByCategory("watches", { gender });
  const uniqueWatchBrands = useBrands(watchesData);

  const handleCardPointerEnter = (e, index) => {
    if (e.pointerType === "mouse") {
      setActiveIndex(index);
    }
  };

  const handleCardPointerLeave = (e) => {
    if (e.pointerType === "mouse") {
      setActiveIndex(null);
    }
  };

  const handleCardTouchStart = (e, index) => {
    if (e.pointerType === "touch") {
      setActiveIndex((prev) => (prev === index ? null : index));
    }
  };

  // ── Loading state ────────────────────────────────────────
  if (loading) {
    return (
      <section className="watches-section">
        <div className="watches-container watches-state">
          <h2 className="watches-state-title">{title}</h2>
          <div className="watches-spinner-wrap">
            <div className="watches-spinner-ring watches-spinner-ring--outer"></div>
            <div className="watches-spinner-ring watches-spinner-ring--mid"></div>
            <div className="watches-spinner-ring watches-spinner-ring--inner"></div>
          </div>
        </div>
      </section>
    );
  }

  // ── Error state ──────────────────────────────────────────
  if (error) {
    return (
      <section className="watches-section">
        <div className="watches-container watches-state">
          <h2 className="watches-state-title">{title}</h2>
          <p className="watches-state-msg text-red-600 dark:text-red-400">
            Error loading watches: {error}
          </p>
        </div>
      </section>
    );
  }

  // ── Empty state ──────────────────────────────────────────
  if (!watchesData || watchesData.length === 0) {
    return (
      <section className="watches-section">
        <div className="watches-container watches-state">
          <h2 className="watches-state-title">{title}</h2>
          <p className="watches-state-msg">No watches available</p>
        </div>
      </section>
    );
  }

  // ── Success state ────────────────────────────────────────
  return (
    <section className="watches-section">
      {/* Background blobs */}
      <div className="watches-blobs" aria-hidden="true">
        <div className="watches-blob watches-blob--tl"></div>
        <div className="watches-blob watches-blob--tr"></div>
        <div className="watches-blob watches-blob--bl"></div>
      </div>

      <div className="watches-container">
        {/* ── Header ────────────────────────────────────────── */}
        <div className="watches-header" data-aos="fade-down">
          <div className="watches-header__inner">
            <div className="watches-header__icon" aria-hidden="true"></div>
            <p className="watches-header__eyebrow">Timeless Elegance</p>
            <h2 className="watches-header__title">
              <span className="watches-header__title-gradient">{title}</span>
            </h2>
            <div className="watches-header__divider" aria-hidden="true">
              <div className="watches-header__divider-line watches-header__divider-line--left"></div>
              <div className="watches-header__divider-dot watches-header__divider-dot--ping"></div>
              <div className="watches-header__divider-dot"></div>
              <div className="watches-header__divider-line watches-header__divider-line--right"></div>
            </div>
          </div>
        </div>

        {/* ── Product Grid ───────────────────────────────────── */}
        <div className="watches-grid">
          {watchesData.slice(0, 8).map((watch, index) => {
            const routeName = watch.brand?.toLowerCase().replace(/\s+/g, "-") || "unknown";
            const isActive = activeIndex === index;

            return (
              <div
                key={watch.code ?? `${watch.name ?? "watch"}-${index}`}
                data-aos="zoom-in"
                data-aos-delay={index * 80}
                onPointerEnter={(e) => handleCardPointerEnter(e, index)}
                onPointerLeave={handleCardPointerLeave}
                onPointerDown={(e) => handleCardTouchStart(e, index)}
                className="group"
              >
                <div className={`watches-card${isActive ? " watches-card--active" : ""}`}>
                  <div className="watches-card__top-bar"></div>

                  {/* Image */}
                  <div className="watches-card__img-wrap">
                    <div
                      className={`watches-card__img-inner${
                        isActive ? " watches-card__img-inner--active" : ""
                      }`}
                    >
                      <img
                        src={watch.image_front}
                        alt={`${watch.brand ?? ""} ${watch.name ?? "Watch"}`.trim()}
                        className="watches-card__img"
                        loading={index < 8 ? "eager" : "lazy"}
                        decoding="async"
                      />
                    </div>

                    {/* Dynamic overlay */}
                    <div
                      className={`watches-card__overlay${
                        isActive ? " watches-card__overlay--active" : ""
                      }`}
                    ></div>

                    {/* Brand badge */}
                    {watch.brand && (
                      <div
                        className={`watches-card__badge${
                          isActive ? " watches-card__badge--active" : ""
                        }`}
                      >
                        <span className="watches-card__badge-text">{watch.brand}</span>
                      </div>
                    )}

                    {/* Arrow button */}
                    <div
                      className={`watches-card__arrow-wrap${
                        isActive ? " watches-card__arrow-wrap--active" : ""
                      }`}
                    >
                      <Link
                        to={`/${gender}/watches/${routeName}`}
                        onClick={(e) => e.stopPropagation()}
                        className="watches-card__arrow"
                        aria-label={`View ${watch.brand ?? "watch"} collection`}
                      >
                        <svg
                          className="watches-card__arrow-icon"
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

                    <div className="watches-card__bottom-fade"></div>

                    {/* Price */}
                    {watch.price != null && (
                      <div className="watches-card__price-wrap">
                        <div className="watches-card__price-pill">
                          <p className="watches-card__price">
                            {formatPrice(watch.price)}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Stock */}
                    {watch.stock !== undefined && watch.stock !== null && (
                      <div
                        className={`watches-card__stock${
                          Number(watch.stock) > 0
                            ? " watches-card__stock--in"
                            : " watches-card__stock--out"
                        }`}
                        aria-label={
                          Number(watch.stock) > 0
                            ? `${watch.stock} in stock`
                            : "Out of stock"
                        }
                      >
                        {Number(watch.stock) > 0 ? `Stock: ${watch.stock}` : "Out of Stock"}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="watches-card__content">
                    <h3 className="watches-card__name">{watch.name}</h3>

                    {watch.code && (
                      <div className="watches-card__code-row">
                        <div className="watches-card__code-dots" aria-hidden="true">
                          <div className="watches-card__code-dot watches-card__code-dot--stone"></div>
                          <div className="watches-card__code-dot watches-card__code-dot--slate"></div>
                          <div className="watches-card__code-dot watches-card__code-dot--stone-light"></div>
                        </div>
                        <p className="watches-card__code-text">{watch.code}</p>
                      </div>
                    )}

                    <div className="flex flex-col items-center gap-2 w-full">
                      <Link
                        to={`/${gender}/watches/${routeName}`}
                        onClick={(e) => e.stopPropagation()}
                        className="watches-card__cta w-full text-center"
                        aria-label={`Explore ${watch.name ?? watch.brand ?? "watch"}`}
                      >
                        Explore Now
                      </Link>

                      {watch.code && (
                        <Link
                          to={`/product/watches/${encodeURIComponent(watch.code)}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mx-auto inline-flex items-center justify-center border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Corner accent */}
                  <div
                    className={`watches-card__corner${
                      isActive ? " watches-card__corner--active" : ""
                    }`}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Brands ────────────────────────────────────────── */}
        {uniqueWatchBrands.length > 0 && (
          <div className="watches-brands" data-aos="fade-up">
            <div className="watches-brands__header">
              <div className="watches-brands__header-inner">
                <div className="watches-brands__header-glow" aria-hidden="true"></div>
                <p className="watches-brands__eyebrow">Discover More</p>
                <h3 className="watches-brands__title">Featured Brands</h3>
              </div>
            </div>

            <div className="watches-brands__list">
              {uniqueWatchBrands.map((brand, index) => {
                const brandRoute =
                  brand?.toLowerCase().replace(/\s+/g, "-") || "unknown";
                const isBrandActive = activeBrand === brand;

                return (
                  <Link
                    key={brand}
                    to={`/${gender}/watches/${brandRoute}`}
                    data-aos="flip-up"
                    data-aos-delay={index * 60}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActiveBrand(brand);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") setActiveBrand(null);
                    }}
                    onPointerDown={(e) => {
                      if (e.pointerType === "touch") {
                        setActiveBrand((prev) => (prev === brand ? null : brand));
                      }
                    }}
                    className="group"
                  >
                    <div
                      className={`watches-brand-chip${
                        isBrandActive ? " watches-brand-chip--active" : ""
                      }`}
                    >
                      <div
                        className={`watches-brand-chip__bg${
                          isBrandActive ? " watches-brand-chip__bg--active" : ""
                        }`}
                      ></div>
                      <div
                        className={`watches-brand-chip__top-bar${
                          isBrandActive ? " watches-brand-chip__top-bar--active" : ""
                        }`}
                      ></div>
                      <span
                        className={`watches-brand-chip__label${
                          isBrandActive ? " watches-brand-chip__label--active" : ""
                        }`}
                      >
                        {brand}
                      </span>
                      <div
                        className={`watches-brand-chip__underline${
                          isBrandActive ? " watches-brand-chip__underline--active" : ""
                        }`}
                      ></div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Watches;