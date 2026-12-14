import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoMdSearch, IoMdClose, IoMdMenu } from "react-icons/io";
import { FaCaretDown, FaCartShopping } from "react-icons/fa6";
import DarkMode from "./DarkMode";
import AnimatedLogo from "./AnimatedLogo";

// ── Navigation data ────────────────────────────────────────
const MenuLinks = [
  { id: 1, name: "Home", link: "/" },
];

const ContactLink = { id: 2, name: "Contact", link: "/contact" };

const WomenLinks = {
  watches: [
    { id: 1, name: "Emporio Armani",  link: "/women/watches/emporio-armani" },
    { id: 2, name: "Armani Exchange", link: "/women/watches/armani-exchange" },
    { id: 3, name: "Guess",           link: "/women/watches/guess" },
    { id: 4, name: "Boss",            link: "/women/watches/boss" },
    { id: 5, name: "MK",              link: "/women/watches/mk" },
    { id: 6, name: "Cavalli",         link: "/women/watches/cavalli" },
  ],
  clothes: [
    { id: 1, name: "Dolce & Gabbana", link: "/women/clothes/dolce-gabbana" },
    { id: 2, name: "Michael Kors",    link: "/women/clothes/mk" },
    { id: 3, name: "Valentino",       link: "/women/clothes/valentino" },
    { id: 4, name: "Armani",          link: "/women/clothes/armani" },
  ],
 /* bags: [
    { id: 1, name: "Armani",          link: "/women/bags/armani" },
    { id: 2, name: "Emporio Armani",  link: "/women/bags/emporio-armani" },
    { id: 3, name: "Guess",           link: "/women/bags/guess" },
    { id: 4, name: "Michael Kors",    link: "/women/bags/mk" },
  ],*/
  perfumes: [
    { id: 1, name: "Dior",   link: "/women/perfumes/dior" },
    { id: 2, name: "Chanel", link: "/women/perfumes/chanel" },
    { id: 3, name: "Armani", link: "/women/perfumes/armani" },
    { id: 4, name: "Oud",    link: "/women/perfumes/oud" },
  ],
};

const MenLinks = {
  watches: [
    { id: 1, name: "Emporio Armani",  link: "/men/watches/emporio-armani" },
    { id: 2, name: "Armani Exchange", link: "/men/watches/armani-exchange" },
    { id: 3, name: "Guess",           link: "/men/watches/guess" },
    { id: 4, name: "Boss",            link: "/men/watches/boss" },
    { id: 5, name: "MK",              link: "/men/watches/mk" },
    { id: 6, name: "Cavalli",         link: "/men/watches/cavalli" },
  ],
  clothes: [
    { id: 1, name: "Dolce & Gabbana", link: "/men/clothes/dolce-gabbana" },
    { id: 2, name: "Michael Kors",    link: "/men/clothes/mk" },
    { id: 3, name: "Valentino",       link: "/men/clothes/valentino" },
    { id: 4, name: "Armani",          link: "/men/clothes/armani" },
  ],
/*  bags: [
    { id: 1, name: "Armani",          link: "/men/bags/armani" },
    { id: 2, name: "Emporio Armani",  link: "/men/bags/emporio-armani" },
    { id: 3, name: "Guess",           link: "/men/bags/guess" },
    { id: 4, name: "Michael Kors",    link: "/men/bags/mk" },
  ],*/
  perfumes: [
    { id: 1, name: "Dior",   link: "/men/perfumes/dior" },
    { id: 2, name: "Chanel", link: "/men/perfumes/chanel" },
    { id: 3, name: "Armani", link: "/men/perfumes/armani" },
    { id: 4, name: "Oud",    link: "/men/perfumes/oud" },
  ],
};

// ── Route lookup for direct search navigation ──────────────
const normalizeTerm = (str = "") =>
  str
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const BRAND_ALIASES = {
  "emporio armani": ["emporio armani"],
  "armani exchange": ["armani exchange", "ax"],
  guess: ["guess"],
  boss: ["boss", "hugo boss"],
  mk: ["mk", "michael kors"],
  cavalli: ["cavalli", "roberto cavalli"],
  "dolce gabbana": ["dolce gabbana", "dolce and gabbana", "d g", "dg"],
  valentino: ["valentino"],
  armani: ["armani", "giorgio armani"],
  dior: ["dior", "christian dior"],
  chanel: ["chanel"],
  oud: ["oud"],
};

const buildDirectRoutes = () => {
  const routes = [
    { terms: ["home", "/"], path: "/" },
    { terms: ["contact", "contact us", "support"], path: "/contact" },
    { terms: ["cart", "bag", "checkout"], path: "/cart" },
    { terms: ["women", "woman", "ladies"], path: "/women" },
    { terms: ["men", "man", "gentlemen"], path: "/men" },
    { terms: ["watches", "watch"], path: "/watches" },
    { terms: ["clothes", "clothing", "apparel"], path: "/clothes" },
    { terms: ["perfumes", "perfume", "fragrances", "fragrance"], path: "/perfumes" },
  ];

  const genderGroups = [
    { gender: "women", aliases: ["women", "woman", "ladies"], data: WomenLinks },
    { gender: "men",   aliases: ["men", "man", "gentlemen"],     data: MenLinks },
  ];

  for (const { aliases, data } of genderGroups) {
    for (const [category, items] of Object.entries(data)) {
      const catSingular = category.endsWith("s") ? category.slice(0, -1) : category;

      for (const gAlias of aliases) {
        routes.push({
          terms: [`${gAlias} ${category}`, `${gAlias} ${catSingular}`],
          path: `/${aliases[0]}/${category}`,
        });
      }

      for (const item of items) {
        const slug = item.link.split("/").pop();
        const extraAliases = BRAND_ALIASES[slug] || [normalizeTerm(item.name)];
        const terms = new Set([normalizeTerm(item.name), ...extraAliases]);

        for (const alias of extraAliases) {
          for (const gAlias of aliases) {
            terms.add(`${gAlias} ${alias}`);
            terms.add(`${gAlias} ${catSingular} ${alias}`);
            terms.add(`${gAlias} ${category} ${alias}`);
          }
        }

        routes.push({ terms: Array.from(terms), path: item.link });
      }
    }
  }

  return routes;
};

const DIRECT_ROUTES = buildDirectRoutes();

const resolveSearchTarget = (rawQuery) => {
  const q = normalizeTerm(rawQuery);
  if (!q) return null;

  // 1. Exact match on full route term
  for (const route of DIRECT_ROUTES) {
    if (route.terms.includes(q)) {
      return route.path;
    }
  }

  // 2. Prefix match when typing a known page/brand/category name
  if (q.length >= 2) {
    const prefixMatches = DIRECT_ROUTES.filter((route) =>
      route.terms.some((term) => term.startsWith(q))
    );
    if (prefixMatches.length === 1) {
      return prefixMatches[0].path;
    }
  }

  // 3. Fallback to product search page
  return `/search?q=${encodeURIComponent(rawQuery.trim())}`;
};

// ── Main NavBar ────────────────────────────────────────────
const NavBar = ({ cartCount = 0 }) => {
  const location    = useLocation();
  const navigate    = useNavigate();
  const currentPath = location.pathname;

  const urlSearchQuery = useMemo(() => {
    if (currentPath !== "/search") return "";
    return new URLSearchParams(location.search).get("q") ?? "";
  }, [currentPath, location.search]);

  const [mobileMenuOpen,  setMobileMenuOpen]  = useState(false);
  const [mobileWomenOpen, setMobileWomenOpen] = useState(false);
  const [mobileMenOpen,   setMobileMenOpen]   = useState(false);
  const [searchQuery,     setSearchQuery]     = useState(urlSearchQuery);

  // Sync input when arriving on or leaving /search
  useEffect(() => {
    setSearchQuery(urlSearchQuery);
  }, [urlSearchQuery]);

  // Navigate automatically as the user types (debounced)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const timer = setTimeout(() => {
      const targetUrl  = resolveSearchTarget(trimmed);
      const currentUrl = `${location.pathname}${location.search}`;

      if (targetUrl && currentUrl !== targetUrl) {
        const isSearchRoute = targetUrl.startsWith("/search");
        navigate(targetUrl, { replace: isSearchRoute && currentPath === "/search" });
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, navigate, location.pathname, location.search, currentPath]);

  // Close drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileWomenOpen(false);
    setMobileMenOpen(false);
  }, [currentPath]);

  // Lock body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  // Close mobile menu on desktop resize (≥ 1024px)
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
        setMobileWomenOpen(false);
        setMobileMenOpen(false);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isActive         = (link)   => currentPath === link;
  const isDropdownActive = (prefix) => currentPath.startsWith(prefix);

  const toggleMobileMenu = () => {
    setMobileMenuOpen((v) => {
      if (v) {
        setMobileWomenOpen(false);
        setMobileMenOpen(false);
      }
      return !v;
    });
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileWomenOpen(false);
    setMobileMenOpen(false);
  };

  const handleCartClick = (e) => {
    e.preventDefault();
    closeMobileMenu();
    navigate("/cart");
  };

  const handleSearchChange = (e) => {
    const nextValue = e.target.value;
    setSearchQuery(nextValue);

    if (nextValue === "" && currentPath === "/search") {
      navigate("/search", { replace: true });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const targetUrl = resolveSearchTarget(trimmed);
    if (targetUrl) {
      navigate(targetUrl);
      closeMobileMenu();
    }
  };

  return (
    <>
      {/* ── Backdrop overlay (mobile) ─────────────────────── */}
      {/* BUG FIX: Overlay is conditionally rendered so it only exists (and
          catches pointer events) when the drawer is actually open */}
      {mobileMenuOpen && (
        <div
          className="nb-overlay"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* ── Nav bar ──────────────────────────────────────── */}
      <nav className="nb-nav" role="navigation" aria-label="Main navigation">
        <div className="nb-inner">

          {/* LEFT: hamburger (mobile) + desktop links */}
          <div className="nb-left">
            {/* Hamburger — visible only on mobile/tablet */}
            <button
              type="button"
              onClick={toggleMobileMenu}
              className="nb-hamburger"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen
                ? <IoMdClose  className="nb-hamburger-icon" aria-hidden="true" />
                : <IoMdMenu   className="nb-hamburger-icon" aria-hidden="true" />}
            </button>

            {/* Desktop nav links — hidden on mobile/tablet */}
            <div className="nb-desktop-links">
              {MenuLinks.map((data) => (
                <Link
                  key={data.id}
                  to={data.link}
                  className={`nb-link ${isActive(data.link) ? "nb-link--active" : ""}`}
                  aria-current={isActive(data.link) ? "page" : undefined}
                >
                  {data.name}
                </Link>
              ))}

              <GenderDropdown
                title="Women"
                links={WomenLinks}
                activePrefix="/women"
                isDropdownActive={isDropdownActive}
                currentPath={currentPath}
              />

              <GenderDropdown
                title="Men"
                links={MenLinks}
                activePrefix="/men"
                isDropdownActive={isDropdownActive}
                currentPath={currentPath}
              />

              <Link
                to={ContactLink.link}
                className={`nb-link ${isActive(ContactLink.link) ? "nb-link--active" : ""}`}
                aria-current={isActive(ContactLink.link) ? "page" : undefined}
              >
                {ContactLink.name}
              </Link>
            </div>
          </div>

          {/* CENTER: logo — absolutely centred */}
          <div className="nb-logo">
            <AnimatedLogo />
          </div>

          {/* RIGHT: search (desktop only), cart, dark mode */}
          <div className="nb-right">
            {/* Desktop search — hidden on mobile/tablet */}
            <form
              onSubmit={handleSearchSubmit}
              className="nb-search-form"
              role="search"
              aria-label="Search products"
            >
              <div className="nb-search-wrap">
                <input
                  type="search"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="nb-search-input"
                  aria-label="Search products"
                  autoComplete="off"
                  spellCheck="false"
                />
                <button
                  type="submit"
                  className="nb-search-btn"
                  aria-label="Submit search"
                >
                  <IoMdSearch className="nb-search-icon" aria-hidden="true" />
                </button>
              </div>
            </form>

            {/* Cart */}
            <button
              type="button"
              onClick={handleCartClick}
              className="nb-cart-btn"
              aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} item${cartCount !== 1 ? "s" : ""}` : ", empty"}`}
            >
              <FaCartShopping className="nb-cart-icon" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="nb-cart-badge" aria-hidden="true">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            {/* Dark mode toggle */}
            <div className="nb-darkmode">
              <DarkMode />
            </div>
          </div>
        </div>

        {/* ── Mobile drawer ──────────────────────────────── */}
        {/* BUG FIX: drawer is inside <nav> (which is position:fixed), so
            position:absolute + top:100% correctly anchors it below the navbar
            bar across all viewport sizes without an extra fixed wrapper. */}
        <div
          id="mobile-menu"
          className={`nb-drawer ${mobileMenuOpen ? "nb-drawer--open" : ""}`}
          role="navigation"
          aria-label="Mobile navigation"
          aria-hidden={!mobileMenuOpen}
        >
          {/* Mobile search */}
          <div className="nb-drawer-search">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Search products"
              className="nb-drawer-search-form"
            >
              <div className="nb-drawer-search-wrap">
                <IoMdSearch className="nb-drawer-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="nb-drawer-search-input"
                  aria-label="Search products"
                  autoComplete="off"
                  spellCheck="false"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                />
                <button
                  type="submit"
                  className="nb-drawer-search-btn"
                  aria-label="Submit search"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                >
                  Search
                </button>
              </div>
            </form>
          </div>

          {/* Home */}
          <div className="nb-drawer-section">
            {MenuLinks.map((data) => (
              <Link
                key={data.id}
                to={data.link}
                onClick={closeMobileMenu}
                className={`nb-drawer-link ${isActive(data.link) ? "nb-drawer-link--active" : ""}`}
                aria-current={isActive(data.link) ? "page" : undefined}
                tabIndex={mobileMenuOpen ? 0 : -1}
              >
                {data.name}
              </Link>
            ))}
          </div>

          {/* Women accordion */}
          <div className="nb-drawer-section">
            <button
              type="button"
              onClick={() => setMobileWomenOpen((v) => !v)}
              className={`nb-drawer-toggle ${isDropdownActive("/women") ? "nb-drawer-toggle--active" : ""}`}
              aria-expanded={mobileWomenOpen}
              aria-controls="mobile-women-menu"
              tabIndex={mobileMenuOpen ? 0 : -1}
            >
              <span>Women</span>
              <FaCaretDown
                className={`nb-drawer-caret ${mobileWomenOpen ? "nb-drawer-caret--open" : ""}`}
                aria-hidden="true"
              />
            </button>

            <div
              id="mobile-women-menu"
              className={`nb-drawer-sub ${mobileWomenOpen ? "nb-drawer-sub--open" : ""}`}
            >
              <MobileCategorySection title="Watches"  links={WomenLinks.watches}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />
              <MobileCategorySection title="Clothes"  links={WomenLinks.clothes}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />
              
              <MobileCategorySection title="Perfumes" links={WomenLinks.perfumes} onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />
            </div>
          </div>

          {/* Men accordion */}
          <div className="nb-drawer-section">
            <button
              type="button"
              onClick={() => setMobileMenOpen((v) => !v)}
              className={`nb-drawer-toggle ${isDropdownActive("/men") ? "nb-drawer-toggle--active" : ""}`}
              aria-expanded={mobileMenOpen}
              aria-controls="mobile-men-menu"
              tabIndex={mobileMenuOpen ? 0 : -1}
            >
              <span>Men</span>
              <FaCaretDown
                className={`nb-drawer-caret ${mobileMenOpen ? "nb-drawer-caret--open" : ""}`}
                aria-hidden="true"
              />
            </button>

            <div
              id="mobile-men-menu"
              className={`nb-drawer-sub ${mobileMenOpen ? "nb-drawer-sub--open" : ""}`}
            >
              <MobileCategorySection title="Watches"  links={MenLinks.watches}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />
              <MobileCategorySection title="Clothes"  links={MenLinks.clothes}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />
              
              <MobileCategorySection title="Perfumes" links={MenLinks.perfumes} onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />
            </div>
          </div>

          {/* Contact */}
          <div className="nb-drawer-section nb-drawer-section--last">
            <Link
              to={ContactLink.link}
              onClick={closeMobileMenu}
              className={`nb-drawer-link ${isActive(ContactLink.link) ? "nb-drawer-link--active" : ""}`}
              aria-current={isActive(ContactLink.link) ? "page" : undefined}
              tabIndex={mobileMenuOpen ? 0 : -1}
            >
              {ContactLink.name}
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Spacer: same height as the fixed nav ─────────── */}
      <div className="nb-spacer" aria-hidden="true" />
    </>
  );
};

export default NavBar;

// ── Desktop Gender Dropdown ────────────────────────────────
const GenderDropdown = ({ title, links, activePrefix, isDropdownActive, currentPath }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close on outside click/tap
  useEffect(() => {
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Close on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div
      className={`nb-dropdown ${isOpen ? "nb-dropdown--open" : ""}`}
      ref={containerRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        className={`nb-dropdown-btn ${isDropdownActive(activePrefix) ? "nb-dropdown-btn--active" : ""}`}
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
      >
        {title}
        <FaCaretDown
          className={`nb-dropdown-caret ${isOpen ? "nb-dropdown-caret--open" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div
        className="nb-dropdown-panel"
        role="menu"
        aria-label={`${title} categories`}
      >
        <div className="nb-dropdown-scroll">
          {[
            { key: "watches",  label: "Watches"  },
            { key: "clothes",  label: "Clothes"  },
           
            { key: "perfumes", label: "Perfumes" },
          ].map(({ key, label }, i) => (
            <React.Fragment key={key}>
              {i > 0 && <div className="nb-dropdown-divider" role="separator" />}
              <div className="nb-dropdown-group">
                <h4 className="nb-dropdown-group-title">{label}</h4>
                {links[key].map((item) => (
                  <Link
                    key={item.id}
                    to={item.link}
                    role="menuitem"
                    className={`nb-dropdown-item ${currentPath === item.link ? "nb-dropdown-item--active" : ""}`}
                    aria-current={currentPath === item.link ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Mobile Category Accordion ──────────────────────────────
const MobileCategorySection = ({ title, links, onLinkClick, currentPath, parentOpen }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Collapse sub-accordion when parent (Women/Men) closes
  useEffect(() => {
    if (!parentOpen) setIsOpen(false);
  }, [parentOpen]);

  return (
    <div className="nb-cat">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="nb-cat-toggle"
        aria-expanded={isOpen}
        tabIndex={parentOpen ? 0 : -1}
      >
        {title}
        <FaCaretDown
          className={`nb-drawer-caret ${isOpen ? "nb-drawer-caret--open" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div className={`nb-cat-links ${isOpen ? "nb-cat-links--open" : ""}`}>
        {links.map((item) => (
          <Link
            key={item.id}
            to={item.link}
            onClick={onLinkClick}
            className={`nb-cat-link ${currentPath === item.link ? "nb-cat-link--active" : ""}`}
            aria-current={currentPath === item.link ? "page" : undefined}
            tabIndex={isOpen && parentOpen ? 0 : -1}
          >
            {item.name}
          </Link>
        ))}
      </div>
    </div>
  );
};
