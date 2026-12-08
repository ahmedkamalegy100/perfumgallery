import React from "react";
import { Link } from "react-router-dom";

// Navbar logo: a larger "hanging badge" image (gold ring + shadow).
// Size, ring and position are controlled by the ".nb-badge" block at the end of index.css.
// Images live in front/public: mai-logo-light.png (light mode) and mai-logo.png (dark mode)
const AnimatedLogo = () => {
  return (
    <div className="flex justify-center items-center">
      <Link to="/" aria-label="BRANDATY home" className="block">
        {/* Light mode logo */}
        <img
          src="/mai-logo-light.png"
          alt="BRANDATY"
          width="252"
          height="84"
          decoding="async"
          className="nb-badge nb-badge--light"
        />
        {/* Dark mode logo (shown when <html> has the "dark" class) */}
        <img
          src="/mai-logo.png"
          alt=""
          aria-hidden="true"
          width="252"
          height="84"
          decoding="async"
          className="nb-badge nb-badge--dark"
        />
      </Link>
    </div>
  );
};

export default AnimatedLogo;