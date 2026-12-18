import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoMdSearch, IoMdClose, IoMdMenu } from "react-icons/io";
import { FaCaretDown, FaCartShopping } from "react-icons/fa6";
import DarkMode from "./DarkMode";
import AnimatedLogo from "./AnimatedLogo";
import { useBrandCards } from "../../hooks/useBrandCards";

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
  bags: [
    { id: 1, name: "Armani",         link: "/women/bags/armani" },
    { id: 2, name: "Emporio Armani", link: "/women/bags/emporio-armani" },
    { id: 3, name: "Guess",          link: "/women/bags/guess" },
    { id: 4, name: "Michael Kors",   link: "/women/bags/mk" },
  ],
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
  bags: [
    { id: 1, name: "Armani",         link: "/men/bags/armani" },
    { id: 2, name: "Emporio Armani", link: "/men/bags/emporio-armani" },
    { id: 3, name: "Guess",          link: "/men/bags/guess" },
    { id: 4, name: "Michael Kors",   link: "/men/bags/mk" },
  ],
  perfumes: [
    { id: 1, name: "Dior",   link: "/men/perfumes/dior" },
    { id: 2, name: "Chanel", link: "/men/perfumes/chanel" },
    { id: 3, name: "Armani", link: "/men/perfumes/armani" },
    { id: 4, name: "Oud",    link: "/men/perfumes/oud" },
  ],
};

// ── Search-to-section & route destinations ─────────────────
const SEARCH_TARGETS = [
  // Gender + category combos first so "men clothes" / "women clothes" match specifically
  { keywords: ["men clothes", "mens clothes", "men clothing", "mens clothing", "men fashion", "men wear"], route: MenLinks.clothes[0].link, sectionId: "clothes" },
  { keywords: ["women clothes", "womens clothes", "women clothing", "womens clothing", "women fashion", "women wear"], route: WomenLinks.clothes[0].link, sectionId: "clothes" },
  { keywords: ["men bags", "mens bags", "men bag", "mens bag"], route: "/men", sectionId: "bags" },
  { keywords: ["women bags", "womens bags", "women bag", "womens bag", "handbags"], route: "/women", sectionId: "bags" },
  { keywords: ["men watches", "mens watches", "men watch", "mens watch"], route: MenLinks.watches[0].link, sectionId: "watches" },
  { keywords: ["women watches", "womens watches", "women watch", "womens watch"], route: WomenLinks.watches[0].link, sectionId: "watches" },
  { keywords: ["men perfumes", "mens perfumes", "men perfume", "mens perfume", "men fragrance"], route: MenLinks.perfumes[0].link, sectionId: "perfumes" },
  { keywords: ["women perfumes", "womens perfumes", "women perfume", "womens perfume", "women fragrance"], route: WomenLinks.perfumes[0].link, sectionId: "perfumes" },

  // General categories & pages
  { keywords: ["home", "hero", "top", "main"], route: "/", sectionId: "hero" },
  { keywords: ["contact", "message", "support", "email", "phone", "address"], route: "/contact", sectionId: "contact" },
  { keywords: ["cart", "checkout", "basket"], route: "/cart", sectionId: "cart" },
  { keywords: ["watch", "watches", "timepiece", "clock"], route: "/", sectionId: "watches" },
  { keywords: ["cloth", "clothes", "clothing", "fashion", "wear", "apparel", "shirt", "dress"], route: "/", sectionId: "clothes" },
  { keywords: ["perfume", "perfumes", "fragrance", "scent", "cologne"], route: "/", sectionId: "perfumes" },
  { keywords: ["bag", "bags", "handbag", "purse", "tote"], route: "/", sectionId: "bags" },
  { keywords: ["women", "woman", "ladies", "female"], route: "/", sectionId: "women" },
  { keywords: ["men", "man", "gentlemen", "male"], route: "/", sectionId: "men" },
];

// Search entries for every brand in a menu, including new ones
const brandTargets = (gender, links) =>
  Object.entries(links).flatMap(([cat, items]) =>
    items.map((item) => {
      const name = item.name.toLowerCase();
      return {
        keywords: [
          `${gender} ${name}`, `${gender}s ${name}`,
          `${gender} ${cat} ${name}`, `${gender}s ${cat} ${name}`, name,
        ],
        route: item.link,
        sectionId: cat,
      };
    })
  );

const findSearchTarget = (rawQuery, activeRoute = "/", extraTargets = []) => {
  const q = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return null;

  for (const target of [...SEARCH_TARGETS, ...extraTargets]) {
    if (target.keywords.some((kw) => kw === q)) {
      return target;
    }
  }

  for (const target of [...SEARCH_TARGETS, ...extraTargets]) {
    if (target.keywords.some((kw) => kw.includes(q))) {
      return target;
    }
  }

  for (const target of [...SEARCH_TARGETS, ...extraTargets]) {
    if (target.keywords.some((kw) => q.includes(kw))) {
      return target;
    }
  }

  const domMatch = Array.from(document.querySelectorAll("[id], [data-section]")).find((el) => {
    const idVal = (el.id || "").toLowerCase();
    const secVal = (el.getAttribute("data-section") || "").toLowerCase();
    return (idVal && idVal.includes(q)) || (secVal && secVal.includes(q));
  });

  if (domMatch) {
    return { route: activeRoute, sectionId: domMatch.id, domElement: domMatch };
  }

  return null;
};

// ── Main NavBar ────────────────────────────────────────────
const NavBar = ({ cartCount = 0 }) => {
  const location    = useLocation();
  const navigate    = useNavigate();
  const currentPath = location.pathname;

  const women = {
    watches:  useBrandCards("watches",  "women", WomenLinks.watches),
    clothes:  useBrandCards("clothes",  "women", WomenLinks.clothes),
    bags:     useBrandCards("bags",     "women", WomenLinks.bags),
    perfumes: useBrandCards("perfumes", "women", WomenLinks.perfumes),
  };
  const men = {
    watches:  useBrandCards("watches",  "men", MenLinks.watches),
    clothes:  useBrandCards("clothes",  "men", MenLinks.clothes),
    bags:     useBrandCards("bags",     "men", MenLinks.bags),
    perfumes: useBrandCards("perfumes", "men", MenLinks.perfumes),
  };

  const [mobileMenuOpen,  setMobileMenuOpen]  = useState(false);
  const [mobileWomenOpen, setMobileWomenOpen] = useState(false);
  const [mobileMenOpen,   setMobileMenOpen]   = useState(false);
  const [searchQuery,     setSearchQuery]     = useState("");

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

  const findSectionElement = (sectionId, domElement) => {
    if (domElement && document.body.contains(domElement)) return domElement;
    if (!sectionId) return null;
    return (
      document.getElementById(sectionId) ||
      document.querySelector(`[data-section="${sectionId}"]`) ||
      document.querySelector(`.${sectionId}-section`) ||
      document.querySelector(`.section-${sectionId}`)
    );
  };

  const scrollToSectionIfPresent = (sectionId, domElement, attemptsLeft = 8) => {
    const el = findSectionElement(sectionId, domElement);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }
    if (attemptsLeft > 0) {
      setTimeout(() => scrollToSectionIfPresent(sectionId, domElement, attemptsLeft - 1), 120);
    }
    return false;
  };

  const navigateToQueryMatch = (value, { closeDrawer = false, clearInput = false } = {}) => {
    const trimmed = value.trim();
    if (!trimmed) return false;

    const match = findSearchTarget(trimmed, currentPath, [...brandTargets("men", men), ...brandTargets("women", women)]);
    if (!match) return false;

    if (clearInput) setSearchQuery("");
    if (closeDrawer) closeMobileMenu();

    if (match.route && match.route !== currentPath) {
      navigate(match.route, { state: { scrollTo: match.sectionId } });
      setTimeout(() => {
        scrollToSectionIfPresent(match.sectionId, match.domElement);
      }, 120);
    } else {
      scrollToSectionIfPresent(match.sectionId, match.domElement);
    }
    return true;
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const matched = navigateToQueryMatch(trimmed, { closeDrawer: true, clearInput: true });
    if (!matched) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
      setSearchQuery("");
      closeMobileMenu();
    }
  };

  return (
    <>
      {/* ── Backdrop overlay (mobile) ─────────────────────── */}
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
                links={women}
                activePrefix="/women"
                isDropdownActive={isDropdownActive}
                currentPath={currentPath}
              />

              <GenderDropdown
                title="Men"
                links={men}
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
              <MobileCategorySection title="Watches"  links={women.watches}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />
              <MobileCategorySection title="Clothes"  links={women.clothes}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />
              {women.bags.length > 0 && <MobileCategorySection title="Bags"     links={women.bags}     onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />}
              <MobileCategorySection title="Perfumes" links={women.perfumes} onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileWomenOpen} />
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
              <MobileCategorySection title="Watches"  links={men.watches}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />
              <MobileCategorySection title="Clothes"  links={men.clothes}  onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />
              {men.bags.length > 0 && <MobileCategorySection title="Bags"     links={men.bags}     onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />}
              <MobileCategorySection title="Perfumes" links={men.perfumes} onLinkClick={closeMobileMenu} currentPath={currentPath} parentOpen={mobileMenOpen} />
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

  useEffect(() => {
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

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
            { key: "bags",     label: "Bags"     },
            { key: "perfumes", label: "Perfumes" },
          ].filter(({ key }) => links[key]?.length > 0).map(({ key, label }, i) => (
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