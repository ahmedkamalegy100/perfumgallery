import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Image1 from "../../assets/category/watch-add-3.png";
//import Image2 from "../../assets/category/bags-2.png";
import Image3 from "../../assets/category/clothes.png";
import Image4 from "../../assets/category/perfumes-6.png";

const CategoryMen = () => {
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
      subtitle: "Precision",
      description: "Timeless Elegance",
      image: Image1,
      path: "/men/watches",
      gradient: "from-cyan-600 via-blue-600 to-indigo-600",
    },
    //{
     // id: 2,
      //title: "BAGS",
     // subtitle: "Utility",
     // description: "Essential Style",
     // image: Image2,
     // path: "/men/bags",
     // gradient: "from-slate-600 via-gray-600 to-zinc-600",
   // },
    {
      id: 3,
      title: "CLOTHES",
      subtitle: "Fashion",
      description: "Modern Aesthetic",
      image: Image3,
      path: "/men/clothes",
      gradient: "from-blue-600 via-indigo-600 to-purple-600",
    },
    {
      id: 4,
      title: "PERFUMES",
      subtitle: "Essence",
      description: "Signature Scent",
      image: Image4,
      path: "/men/perfumes",
      gradient: "from-teal-600 via-cyan-600 to-sky-600",
    },
  ];

  return (
    <section className="cat-section bg-black overflow-hidden relative">

      {/* Animated grid background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 animate-grid-flow"
          style={{
            backgroundImage:
              "linear-gradient(rgba(6,182,212,0.3) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,0.3) 1px,transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      {/* Scan lines */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 animate-scan-vertical"
          style={{
            background:
              "repeating-linear-gradient(0deg,transparent,transparent 4px,rgba(6,182,212,0.5) 4px,rgba(6,182,212,0.5) 6px)",
          }}
        />
      </div>

      {/* Cursor glow — desktop only */}
      {!isTouchDevice && (
        <div
          aria-hidden="true"
          className="cat-cursor-glow fixed rounded-full pointer-events-none z-50 mix-blend-screen"
          style={{
            background: "radial-gradient(circle,rgba(6,182,212,0.15) 0%,transparent 70%)",
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
          }}
        />
      )}

      <div className="cat-container relative z-10">

        {/* ── Title ── */}
        <div className="text-center cat-title-gap">
          <div className="inline-block relative animate-fade-in-down">
            <div
              aria-hidden="true"
              className="absolute -inset-6 blur-3xl animate-pulse-slow"
              style={{ background: "linear-gradient(to right, rgba(6,182,212,0.2), rgba(59,130,246,0.2))" }}
            />
            <div className="relative">
              <div className="cat-eyebrow text-cyan-400 animate-fade-in">
                Men's Collection
              </div>
              <h2 className="cat-heading font-black tracking-tighter">
                <span
                  className="bg-clip-text text-transparent animate-gradient-x"
                  style={{
                    backgroundImage: "linear-gradient(to right, #22d3ee, #60a5fa, #818cf8)",
                    backgroundSize: "200% auto",
                  }}
                >
                  CHOOSE YOUR
                </span>
                <br />
                <span
                  className="bg-clip-text text-transparent animate-gradient-x"
                  style={{
                    backgroundImage: "linear-gradient(to right, #60a5fa, #818cf8, #c084fc)",
                    backgroundSize: "200% auto",
                    animationDelay: "0.5s",
                  }}
                >
                  CATEGORY
                </span>
              </h2>
              <div className="flex items-center justify-center gap-3 mt-5 sm:mt-6">
                <div
                  className="h-px w-14 xs:w-20 sm:w-24 animate-expand-width"
                  style={{ background: "linear-gradient(to right, transparent, #22d3ee, #60a5fa)" }}
                />
                <div className="relative">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  <div className="absolute inset-0 w-2 h-2 rounded-full bg-blue-400" />
                </div>
                <div
                  className="h-px w-14 xs:w-20 sm:w-24 animate-expand-width"
                  style={{ background: "linear-gradient(to left, transparent, #60a5fa, #818cf8)" }}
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
                style={{ animation: `slide-up-stagger 1s ease-out ${index * 0.2}s both` }}
              >
                {/* Using role="button" on a div avoids nested <a>/<button> hydration errors */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Explore men's ${category.title}`}
                  onClick={() => navigate(category.path)}
                  onKeyDown={(e) => e.key === "Enter" && navigate(category.path)}
                  className="cat-card relative rounded-3xl overflow-hidden cursor-pointer"
                  style={
                    !isTouchDevice
                      ? {
                          transform: isHovered
                            ? "rotateY(5deg) rotateX(-5deg) scale(1.05)"
                            : "rotateY(0) rotateX(0) scale(1)",
                          transformStyle: "preserve-3d",
                          transition: "all 0.7s cubic-bezier(0.34,1.56,0.64,1)",
                          boxShadow: isHovered ? "0 25px 50px rgba(6,182,212,0.2)" : "none",
                        }
                      : { transition: "all 0.3s ease" }
                  }
                >
                  {/* Border glow */}
                  <div
                    aria-hidden="true"
                    className={`absolute -inset-0.5 bg-linear-to-r ${category.gradient} rounded-3xl blur-lg opacity-0 group-hover:opacity-75 transition-opacity duration-700 animate-rotate-border`}
                  />

                  {/* Card face */}
                  <div
                    className={`relative h-full bg-linear-to-br ${category.gradient} rounded-3xl border border-white/10 overflow-hidden backdrop-blur-xl`}
                  >
                    {/* Shine */}
                    <div aria-hidden="true" className="absolute inset-0 bg-linear-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                    {/* Scan beam */}
                    <div aria-hidden="true" className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                      <div className="absolute inset-x-0 top-0 h-28 sm:h-32 bg-linear-to-b from-white/20 via-white/5 to-transparent animate-scan-beam" />
                    </div>

                    {/* Particles — pointer devices only */}
                    {isHovered && !isTouchDevice && (
                      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                        {[...Array(12)].map((_, i) => (
                          <div
                            key={i}
                            className="absolute w-1 h-1 bg-white/60 rounded-full animate-particle-float"
                            style={{
                              left: `${15 + i * 7}%`,
                              bottom: `${20 + (i % 3) * 10}%`,
                              animationDelay: `${i * 0.1}s`,
                              animationDuration: `${2 + (i % 3) * 0.4}s`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Badge */}
                    <div aria-hidden="true" className="absolute top-4 right-4 xs:top-5 xs:right-5 sm:top-6 sm:right-6 z-20 animate-fade-in-scale">
                      <div className="px-3 py-1 xs:px-3.5 xs:py-1.5 sm:px-4 sm:py-2 bg-white/10 backdrop-blur-md border border-white/30 rounded-full shadow-lg">
                        <span className="text-[9px] xs:text-[10px] sm:text-xs font-black tracking-[0.2em] text-white uppercase">
                          MEN
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="relative h-full cat-card-padding flex flex-col justify-between z-10">
                      <div className="space-y-1 xs:space-y-1.5 sm:space-y-2 md:space-y-3">
                        <div className="cat-eyebrow-sm text-white/70 animate-slide-in-left-cat">
                          {category.subtitle}
                        </div>
                        <h3
                          className="cat-card-title font-black tracking-tighter text-white animate-slide-in-left-cat"
                          style={{ animationDelay: "0.1s" }}
                        >
                          {category.title}
                        </h3>
                        <div
                          className="cat-card-desc text-white/80 animate-slide-in-left-cat"
                          style={{ animationDelay: "0.2s" }}
                        >
                          {category.description}
                        </div>
                        <div
                          className={`h-0.5 sm:h-1 bg-white/30 rounded-full transition-all duration-700 ${
                            isHovered ? "w-24 sm:w-32" : "w-10 sm:w-16"
                          }`}
                        />
                      </div>

                      {/* Div-based CTA — avoids button-inside-interactive-div issues */}
                      <div
                        aria-hidden="true"
                        className="cat-btn relative group/btn w-full bg-white/10 hover:bg-white/20 backdrop-blur-md border-2 border-white/20 hover:border-white/40 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl"
                      >
                        <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
                        <span className="relative cat-btn-text font-black tracking-[0.12em] xs:tracking-[0.15em] sm:tracking-[0.2em] text-white uppercase flex items-center justify-center gap-2 sm:gap-3">
                          EXPLORE NOW
                          <svg
                            className="cat-btn-icon transform group-hover/btn:translate-x-2 transition-transform duration-300"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                          </svg>
                        </span>
                      </div>
                    </div>

                    {/* Product image */}
                    <img
                      src={category.image}
                      alt={category.title}
                      className={`cat-product-img object-contain drop-shadow-2xl transition-all duration-700 ${
                        isHovered
                          ? "scale-110 rotate-3 drop-shadow-[0_0_40px_rgba(6,182,212,0.6)]"
                          : "scale-100 rotate-0"
                      }`}
                    />

                    {/* Corner accents */}
                    <div aria-hidden="true" className="absolute top-0 left-0 w-14 h-14 sm:w-20 sm:h-20 border-t-2 border-l-2 border-white/20 rounded-tl-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div aria-hidden="true" className="absolute bottom-0 right-0 w-14 h-14 sm:w-20 sm:h-20 border-b-2 border-r-2 border-white/20 rounded-br-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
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

export default CategoryMen;