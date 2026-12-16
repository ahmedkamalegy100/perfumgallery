import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import watches from "../../assets/category/women-watches.jpg";
import apparel from "../../assets/category/women-apparel.jpg";
import perfumes from "../../assets/category/women-perfumes.jpg";

const serif = { fontFamily: '"Playfair Display", Georgia, serif' };
const filters = [["ALL", "ALL"], ["WATCHES", "WATCHES"], ["APPAREL", "APPAREL"], ["FRAGRANCE", "FRAGRANCE"]];

const Photo = ({ src, className }) => (
  <div
    aria-hidden="true"
    className={`absolute inset-0 bg-no-repeat transition-transform duration-700 group-hover:scale-[1.03] ${className}`}
    style={{ backgroundImage: `url("${src}")` }}
  />
);

const Pill = ({ children }) => (
  <span className="absolute top-4 right-4 z-20 rounded-full bg-white/70 px-4 py-1.5 text-[11px] font-semibold text-stone-900 shadow backdrop-blur">
    {children}
  </span>
);

const Cta = ({ children, className }) => (
  <span className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[11px] font-semibold shadow-md transition-transform group-hover:-translate-y-0.5 ${className}`}>
    {children} <span aria-hidden="true">→</span>
  </span>
);

const CategoryWomen = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState("ALL");

  const card = (key, path, label) => ({
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    onClick: () => navigate(`/women/${path}`),
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        navigate(`/women/${path}`);
      }
    },
    "data-dim": selected !== "ALL" && selected !== key,
  });

  const base =
    "group relative cursor-pointer overflow-hidden rounded-3xl shadow-lg transition-all duration-500 hover:shadow-2xl data-[dim=true]:opacity-45";

  return (
    <section className="bg-[#f7f2eb] px-4 py-16 sm:px-6 lg:px-8 dark:bg-neutral-950">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs text-[#8a5534] dark:text-amber-400">01 / DEPARTMENTS</span>
            <h2 style={serif} className="text-4xl text-stone-950 sm:text-5xl dark:text-stone-100">
              Women's{" "}
              <span className="relative inline-block italic text-[#a34a1c] dark:text-amber-400">
                Collection
                <svg aria-hidden="true" viewBox="0 0 200 10" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full">
                  <path d="M2 7C60 2 130 2 198 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            </h2>
            <p className="mt-3 text-sm text-stone-700 dark:text-stone-400">Curated Modern Luxury</p>
          </div>

          <div role="group" aria-label="Filter collection" className="flex flex-wrap items-center gap-1">
            {filters.map(([key, label], i) => (
              <React.Fragment key={key}>
                {i > 0 && <span aria-hidden="true" className="text-stone-400">•</span>}
                <button
                  type="button"
                  aria-pressed={selected === key}
                  onClick={() => setSelected(key)}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] ${
                    selected === key
                      ? "bg-white font-bold text-stone-900 shadow"
                      : "text-stone-700 dark:text-stone-400"
                  }`}
                >
                  {label}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:h-[512px] lg:grid-cols-2">
          <div {...card("WATCHES", "watches", "Explore watches")} className={`${base} h-[520px] border-4 border-white/70 bg-[#d8c4ad] lg:h-full`}>
            <Photo src={watches} className="bg-size-[auto_75%] bg-position-[65%_100%] mask-[linear-gradient(to_bottom,transparent_25%,black_50%)] lg:bg-cover lg:bg-center lg:mask-none" />
            <Pill>WATCHES</Pill>
            <div className="relative z-10 p-6 text-stone-950 sm:p-8">
              <span className="text-xs text-[#5c2f14]">01 / WATCHES</span>
              <h3 style={serif} className="mt-1 text-3xl">THE TIMEPIECES</h3>
              <p className="mt-1 mb-5 text-sm">A celebration of legacy &amp; sculptural form</p>
              <Cta className="border-white bg-white/70">EXPLORE COLLECTION</Cta>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-rows-2">
            <div {...card("APPAREL", "clothes", "Explore clothes")} className={`${base} min-h-60 border border-white bg-[#f5ebdd] p-6`}>
              <Photo src={apparel} className="bg-cover bg-right" />
              <div className="absolute inset-0 bg-linear-to-r from-[#f5ebdd] to-transparent sm:hidden" />
              <Pill>CLOTHES</Pill>
              <div className="relative z-10 text-stone-950">
                <span className="text-xs text-[#5c2f14]">02 / CLOTHES</span>
                <h3 style={serif} className="mt-1 text-3xl">THE APPAREL</h3>
                <p className="mt-1 mb-4 max-w-[60%] text-sm">An effortless, lasting &amp; designed shades</p>
                <Cta className="absolute! right-4 bottom-4 border-white/10 bg-stone-900/80 text-white">SHOP THE LOOK</Cta>
              </div>
            </div>

            <div {...card("FRAGRANCE", "perfumes", "Explore perfumes")} className={`${base} min-h-60 border border-white/10 bg-[#140d07] p-6`}>
              <Photo src={perfumes} className="bg-cover bg-right" />
              <div className="absolute inset-0 bg-linear-to-r from-black/70 to-transparent sm:hidden" />
              <Pill>PERFUMES</Pill>
              <div className="relative z-10 text-amber-50">
                <span className="text-xs text-amber-200">03 / PERFUMES</span>
                <h3 style={serif} className="mt-1 text-3xl leading-tight">SIGNATURE<br />PERFUMES</h3>
                <p className="mt-1 mb-3 max-w-[60%] text-sm">Elevate the everyday to its rarest notes</p>
                <Cta className="border-amber-300/50 bg-amber-900/40">DISCOVER THE SCENTS</Cta>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoryWomen;