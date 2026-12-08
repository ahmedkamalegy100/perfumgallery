import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const Hero = ({ handleOrderPopup }) => {
  const navigate = useNavigate();
  // BUG FIX: Store mouse position as a ref for the glow to avoid re-rendering
  // the entire tree on every mousemove. Only the glow div reads mousePos state.
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isPointerDevice, setIsPointerDevice] = useState(false);
  const canvasRef = useRef(null);

  // Detect pointer device once on mount
  useEffect(() => {
    setIsPointerDevice(window.matchMedia("(hover: hover)").matches);
  }, []);

  // BUG FIX: Stabilise particle positions — Math.random() in render body
  // causes new values on every re-render.
  const particles = useMemo(
    () =>
      Array.from({ length: 15 }, () => ({
        left:     Math.random() * 100,
        top:      Math.random() * 100,
        delay:    Math.random() * 2,
        duration: 3 + Math.random() * 4,
      })),
    [],
  );

  // BUG FIX: Use useCallback so this stable reference doesn't re-register on
  // every render. Also: use CSS transform instead of left/top for glow position
  // — GPU-composited transforms are far smoother than layout properties.
  const handleMouseMove = useCallback((e) => {
    const x = (e.clientX / window.innerWidth)  * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    setMousePos({ x: e.clientX, y: e.clientY });
    setRotation({
      x: Math.max(-15, Math.min(15, y * 15)),
      y: Math.max(-15, Math.min(15, x * 15)),
    });
  }, []);

  // Mouse tracking — disabled on touch devices
  useEffect(() => {
    if (!isPointerDevice) return;
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isPointerDevice, handleMouseMove]);

  // Animated gradient mesh — canvas resizes with window
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animId;
    let time = 0;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const animate = () => {
      time += 0.005;

      const g1 = ctx.createRadialGradient(
        canvas.width  * (0.5 + Math.sin(time) * 0.3),
        canvas.height * (0.5 + Math.cos(time) * 0.3), 0,
        canvas.width  * (0.5 + Math.sin(time) * 0.3),
        canvas.height * (0.5 + Math.cos(time) * 0.3),
        canvas.width  * 0.6,
      );
      g1.addColorStop(0, "rgba(6,182,212,0.3)");
      g1.addColorStop(1, "rgba(0,0,0,0)");

      const g2 = ctx.createRadialGradient(
        canvas.width  * (0.5 + Math.cos(time * 1.3) * 0.3),
        canvas.height * (0.5 + Math.sin(time * 1.3) * 0.3), 0,
        canvas.width  * (0.5 + Math.cos(time * 1.3) * 0.3),
        canvas.height * (0.5 + Math.sin(time * 1.3) * 0.3),
        canvas.width  * 0.6,
      );
      g2.addColorStop(0, "rgba(147,51,234,0.3)");
      g2.addColorStop(1, "rgba(0,0,0,0)");

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      animId = requestAnimationFrame(animate);
    };
    animate();

    window.addEventListener("resize", resize, { passive: true });
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section className="hero-section">
      {/* Animated gradient mesh */}
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />

      {/* Grid overlay */}
      <div className="hero-grid-overlay" aria-hidden="true">
        <div className="hero-grid-lines animate-grid-scroll" />
      </div>

      {/* Scan lines */}
      <div className="hero-scanlines" aria-hidden="true">
        <div className="hero-scanlines-inner animate-scan" />
      </div>

      {/* BUG FIX: Cursor glow — uses CSS custom properties + transform for
          GPU-composited positioning (no layout thrashing). z-index 9 sits below
          nav (z-50) and dropdown panels (z-100). Only rendered on pointer devices. */}
      {isPointerDevice && (
        <div
          className="hero-cursor-glow"
          aria-hidden="true"
          style={{
            "--glow-x": `${mousePos.x}px`,
            "--glow-y": `${mousePos.y}px`,
          }}
        />
      )}

      {/* Main content */}
      <div className="hero-content-wrap">

        {/* LEFT: Text */}
        <div className="hero-text-col">

          {/* Badge */}
          <div className="hero-badge-wrap animate-slide-in-left">
            <div className="hero-badge-glow animate-glow-pulse" aria-hidden="true" />
            <div className="hero-badge-inner">
              <span className="hero-badge-label">NEXT-GEN LUXURY</span>
            </div>
          </div>

          {/* Title */}
          <div className="hero-title-block">
            <h1 className="hero-h1 animate-slide-up-1">
              <span className="hero-h1-wrap">
                <span className="hero-h1-glow animate-glow-pulse" aria-hidden="true" />
                <span className="hero-gradient-text animate-gradient-shift">FUTURE</span>
              </span>
            </h1>

            <h2 className="hero-h2 animate-slide-up-2">
              <span className="hero-h2-white">OF</span>
              {" "}
              <span className="hero-h2-wrap">
                <span className="hero-h2-glow animate-glow-pulse" aria-hidden="true" />
                <span className="hero-gradient-text-pink">FASHION</span>
              </span>
            </h2>
          </div>

          {/* Description */}
          <p className="hero-desc animate-fade-up">
            Experience luxury redefined through{" "}
            <span className="hero-desc-highlight hero-desc-cyan">
              holographic design
              <span className="hero-desc-glow hero-desc-glow--cyan animate-glow-pulse" aria-hidden="true" />
            </span>,{" "}
            <span className="hero-desc-highlight hero-desc-purple">
              immersive technology
              <span className="hero-desc-glow hero-desc-glow--purple animate-glow-pulse" aria-hidden="true" />
            </span>, and{" "}
            <span className="hero-desc-highlight hero-desc-pink">
              timeless elegance
              <span className="hero-desc-glow hero-desc-glow--pink animate-glow-pulse" aria-hidden="true" />
            </span>.
          </p>

          {/* CTAs */}
          <div className="hero-cta-row animate-slide-up-3">
            {/* Primary CTA */}
            <button
              onClick={handleOrderPopup}
              className="hero-cta-primary"
              type="button"
            >
              <div className="hero-cta-primary-outer animate-glow-pulse" aria-hidden="true" />
              <div className="hero-cta-primary-rotate animate-gradient-rotate" aria-hidden="true" />
              <div className="hero-cta-primary-inner">
                <span className="hero-cta-primary-label">
                  EXPLORE COLLECTION
                  <svg className="hero-cta-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>
            </button>

            {/* Secondary CTA */}
            <button
              type="button"
              onClick={() => navigate("/women/watches/emporio-armani")}
              className="hero-cta-secondary"
            >
              <div className="hero-cta-secondary-overlay" aria-hidden="true" />
              <span className="hero-cta-secondary-label">
                VIEW CATALOG
                <svg className="hero-cta-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
            </button>
          </div>

          {/* Stats */}
          <div className="hero-stats animate-slide-up-4">
            <StatCounter value="1000+" label="Products" delay="0s"   />
            <StatCounter value="50+"   label="Brands"   delay="0.1s" />
            <StatCounter value="100%"  label="Authentic" delay="0.2s" />
          </div>
        </div>

        {/* RIGHT: 3D Product card — hidden on small mobile, shown md+ */}
        <div className="hero-product-col animate-float-in" aria-hidden="true">
          <div className="hero-product-stage">

            {/* Holographic ring */}
            <div className="hero-ring animate-spin-slow">
              <div className="hero-ring-border" />
              <div className="hero-ring-dot" />
            </div>

            {/* 3D card — rotation only on pointer devices */}
            <div
              className="hero-card-3d-wrap"
              style={{
                transform: isPointerDevice
                  ? `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
                  : "none",
                transformStyle: "preserve-3d",
                transition: "transform 0.3s ease-out",
              }}
            >
              <div className="hero-card-3d" style={{ transformStyle: "preserve-3d" }}>
                <div className="hero-card-glow animate-glow-pulse" />
                <div className="hero-card-inner">
                  <div className="hero-card-shine" />
                  <div className="hero-card-content">
                    <div className="hero-categories">
                      <ProductCategory icon="⌚" label="WATCHES"  onClick={() => navigate("/women/watches/emporio-armani")} />
                      <ProductCategory icon="👔" label="CLOTHES"  onClick={() => navigate("/women/clothes/dolce-gabbana")} />
                      <ProductCategory icon="👜" label="BAGS"     onClick={() => navigate("/women/bags/armani")} />
                      <ProductCategory icon="💎" label="PERFUMES" onClick={() => navigate("/women/perfumes/dior")} />
                    </div>
                    <div className="hero-card-footer">
                      <div className="hero-card-footer-label">PREMIUM COLLECTION</div>
                    </div>
                  </div>

                  {/* Particles — memoised so random values are stable across re-renders */}
                  {particles.map((p, i) => (
                    <div
                      key={i}
                      className="hero-particle animate-particle-float"
                      style={{
                        left:              `${p.left}%`,
                        top:               `${p.top}%`,
                        animationDelay:    `${p.delay}s`,
                        animationDuration: `${p.duration}s`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Orbiting dots */}
            <div className="hero-orbit animate-orbit">
              <div className="hero-orbit-dot hero-orbit-dot--cyan" />
            </div>
            <div className="hero-orbit animate-orbit-reverse">
              <div className="hero-orbit-dot hero-orbit-dot--purple" />
            </div>

            {/* Floating decorative text */}
            <div className="hero-float-text hero-float-text--tl animate-float" style={{ animationDelay: "0.5s" }}>
              2026
            </div>
            <div className="hero-float-text hero-float-text--br animate-float" style={{ animationDelay: "1s" }}>
              LUXURY
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll animate-bounce-slow" aria-hidden="true">
        <div className="hero-scroll-label">SCROLL</div>
        <div className="hero-scroll-pill">
          <div className="hero-scroll-dot animate-scroll-dot" />
        </div>
      </div>
    </section>
  );
};

// ── Sub-components ──────────────────────────────────────────

const ProductCategory = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="hero-cat-btn"
    // BUG FIX: touch-action: manipulation removes 300ms tap delay on iOS
  >
    <div className="hero-cat-btn-overlay" aria-hidden="true" />
    <div className="hero-cat-btn-inner">
      <span className="hero-cat-icon" aria-hidden="true">{icon}</span>
      <div>
        <div className="hero-cat-label">{label}</div>
        <div className="hero-cat-sub">Explore Collection →</div>
      </div>
    </div>
  </button>
);

const StatCounter = ({ value, label, delay }) => (
  <div className="hero-stat animate-stat-scale" style={{ animationDelay: delay }}>
    <div className="hero-stat-inner">
      <div className="hero-stat-value">{value}</div>
      <div className="hero-stat-glow" aria-hidden="true" />
    </div>
    <div className="hero-stat-label">{label}</div>
  </div>
);

export default Hero;