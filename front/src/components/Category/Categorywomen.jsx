import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Image1 from "../../assets/category/watch-add-3.png";
//import Image2 from "../../assets/category/bags-2.png";
import Image3 from "../../assets/category/clothes.png";
import Image4 from "../../assets/category/perfumes-6.png";

const CategoryWomen = () => {
  const navigate = useNavigate();
  const [hoveredCard, setHoveredCard] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice(window.matchMedia("(hover: none)").matches);
    const handleMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const categories = [
    {
      id: 1,
      title: "WATCHES",
      subtitle: "ELEGANCE",
      description: "Timeless Beauty",
      image: Image1,
      path: "/women/watches",
      spotlight: "rgba(218, 178, 124, 0.14)",
      glowColor: "rgba(218, 178, 124, 0.22)",
    },
    //{
    //  id: 2,
    //  title: "BAGS",
    //  subtitle: "LUXURY",
    //  description: "Statement Pieces",
    //  image: Image2,
    //  path: "/women/bags",
    //  spotlight: "rgba(212, 175, 110, 0.13)",
    //  glowColor: "rgba(212, 175, 110, 0.2)",
    //},
    {
      id: 3,
      title: "CLOTHES",
      subtitle: "FASHION",
      description: "Elegant Style",
      image: Image3,
      path: "/women/clothes",
      spotlight: "rgba(196, 181, 214, 0.12)",
      glowColor: "rgba(196, 181, 214, 0.2)",
    },
    {
      id: 4,
      title: "PERFUMES",
      subtitle: "FRAGRANCE",
      description: "Divine Scent",
      image: Image4,
      path: "/women/perfumes",
      spotlight: "rgba(217, 167, 96, 0.15)",
      glowColor: "rgba(217, 167, 96, 0.24)",
    },
  ];

  return (
    <section className="cat-section bg-white dark:bg-black overflow-hidden relative transition-colors duration-300">
      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-15 pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 animate-grid-drift"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,163,184,0.18) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,0.18) 1px,transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
      </div>

      {/* Cursor glow — desktop only */}
      {!isTouchDevice && (
        <div
          aria-hidden="true"
          className="cat-cursor-glow cat-cursor-glow--women fixed rounded-full pointer-events-none z-50 mix-blend-screen"
          style={{
            background:
              "radial-gradient(circle,rgba(218,178,124,0.12) 0%,rgba(148,163,184,0.06) 55%,transparent 70%)",
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
          }}
        />
      )}

      <div className="cat-container relative z-10">
        {/* ── Title ── */}
        <div className="text-center cat-title-gap">
          <div className="inline-block relative animate-elegant-entry">
            <div
              aria-hidden="true"
              className="absolute -inset-8 blur-3xl animate-glow-gentle"
              style={{
                background:
                  "radial-gradient(circle, rgba(218,178,124,0.14), rgba(148,163,184,0.08) 65%, transparent)",
              }}
            />
            <div className="relative">
              <h2
                className="cat-heading font-semibold tracking-wide text-slate-900 dark:text-slate-100"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                Women's <span className="text-amber-700 dark:text-amber-100/95">Collection</span>
              </h2>
              <div className="flex items-center justify-center gap-3 mt-5 sm:mt-6">
                <div
                  className="h-px w-14 xs:w-20 sm:w-24 animate-flow-line"
                  style={{ background: "linear-gradient(to right, transparent, rgba(148,163,184,0.55))" }}
                />
                <div className="w-2 h-2 rounded-full bg-amber-600/80 dark:bg-amber-200/80" />
                <div
                  className="h-px w-14 xs:w-20 sm:w-24 animate-flow-line"
                  style={{ background: "linear-gradient(to left, transparent, rgba(148,163,184,0.55))" }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Cards ── */}
        <div className="cat-grid grid-cols-[repeat(auto-fit,minmax(min(100%,342px),342px))]! justify-center!">
          {categories.map((category, index) => {
            const isHovered = hoveredCard === category.id;
            return (
              <div
                key={category.id}
                className="cat-card-wrapper group"
                onMouseEnter={() => !isTouchDevice && setHoveredCard(category.id)}
                onMouseLeave={() => !isTouchDevice && setHoveredCard(null)}
                style={{ animation: `float-up-stagger 1.2s ease-out ${index * 0.2}s both` }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Explore women's ${category.title}`}
                  onClick={() => navigate(category.path)}
                  onKeyDown={(e) => e.key === "Enter" && navigate(category.path)}
                  className="cat-card relative rounded-3xl overflow-hidden cursor-pointer flex flex-col"
                  style={
                    !isTouchDevice
                      ? {
                          transform: isHovered
                            ? "rotateY(-4deg) rotateX(4deg) translateY(-4px)"
                            : "rotateY(0) rotateX(0) translateY(0)",
                          transformStyle: "preserve-3d",
                          transition: "all 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
                          boxShadow: isHovered
                            ? `0 26px 55px rgba(0, 0, 0, 0.72), 0 0 32px ${category.glowColor}`
                            : "0 20px 45px rgba(0, 0, 0, 0.55)",
                        }
                      : { transition: "all 0.3s ease" }
                  }
                >
                  {/* Card face (dark obsidian) */}
                  <div
                    className="relative h-full w-full rounded-3xl border border-white/10 group-hover:border-white/20 overflow-hidden transition-colors duration-300 flex flex-col justify-between px-5 py-6"
                    style={{
                      background: `radial-gradient(circle at 50% 62%, ${category.spotlight}, transparent 60%), linear-gradient(165deg, #161821 0%, #101218 55%, #0c0d12 100%)`,
                      boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.07)",
                    }}
                  >
                    {/* Subtle top sheen */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-b from-white/5 via-transparent to-black/30 pointer-events-none"
                    />

                    {/* Header & badge */}
                    <div className="relative z-10 text-center flex flex-col items-center shrink-0">
                      <div
                        aria-hidden="true"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/4 border border-white/10 text-[10px] font-medium tracking-[0.14em] text-slate-300/80 uppercase"
                      >
                        <span>{category.subtitle}</span>
                        <span className="text-white/35">/</span>
                        <span>WOMEN</span>
                      </div>

                      <h3
                        className="mt-3 cat-card-title font-semibold tracking-[0.08em] text-slate-50 uppercase"
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                      >
                        {category.title}
                      </h3>

                      <div className="mt-1 cat-card-desc text-slate-400 font-normal">
                        {category.description}
                      </div>
                    </div>

                    {/* Product image in middle flex space so button never clips */}
                    <div className="relative z-10 my-2 flex-1 min-h-0 flex items-center justify-center">
                      <img
                        src={category.image}
                        alt={category.title}
                        className={`cat-product-img max-h-40 sm:max-h-48 w-auto object-contain transition-all duration-500 ${
                          isHovered
                            ? "scale-105 drop-shadow-[0_18px_28px_rgba(0,0,0,0.75)]"
                            : "scale-100 drop-shadow-[0_14px_22px_rgba(0,0,0,0.65)]"
                        }`}
                      />
                    </div>

                    {/* Pill CTA button */}
                    <div className="relative z-10 flex justify-center shrink-0">
                      <div
                        aria-hidden="true"
                        className="cat-btn relative group/btn inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-white/5 group-hover:bg-white/11 border border-white/15 group-hover:border-white/30 transition-all duration-300"
                      >
                        <span className="relative cat-btn-text text-xs font-medium tracking-[0.14em] text-slate-100 uppercase flex items-center gap-2">
                          EXPLORE NOW
                          <svg
                            className="cat-btn-icon w-3.5 h-3.5 transform group-hover/btn:translate-x-1 transition-transform duration-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17 8l4 4m0 0l-4 4m4-4H3"
                            />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryWomen;