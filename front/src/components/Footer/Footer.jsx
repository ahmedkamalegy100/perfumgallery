import React from "react";
import { Link } from "react-router-dom";
import {
  FaFacebook,
  FaInstagram,
  FaLocationArrow,
  FaMobileAlt,
  FaWhatsapp,
} from "react-icons/fa";

const footerLinks = [
  { title: "Home",    link: "/" },
  { title: "About",   link: "/about" },
  { title: "Contact", link: "/contact" },
  { title: "Blog",    link: "/blog" },
];

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">

          {/* Company details */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo inline-block" aria-label="BRANDATY home">
              {/* Light mode logo */}
              <img
                src="/mai-logo-light.png"
                alt="BRANDATY"
                width="192"
                height="64"
                loading="lazy"
                decoding="async"
                className="footer-logo-img footer-logo-img--light"
              />
              {/* Dark mode logo */}
              <img
                src="/mai-logo.png"
                alt=""
                aria-hidden="true"
                width="192"
                height="64"
                loading="lazy"
                decoding="async"
                className="footer-logo-img footer-logo-img--dark"
              />
            </Link>
            <p className="footer-description">
              Where time meets fragrance. Discover timeless watches and
              signature scents, curated for those who live in style.
            </p>
            <p className="footer-made-with">
              Made with 💖{" "}
              <a
                href="https://www.facebook.com/ahmed.elkhateeb.7127e"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-made-with-link"
              >
                BRANDATY Brand
              </a>
            </p>
            <a
              href="https://whatsapp.com/channel/your-channel-id"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-whatsapp-btn"
            >
              Visit our WhatsApp Channel
            </a>
          </div>

          {/* Footer links grid */}
          <div className="footer-links-grid">

            {/* Important Links */}
            <div className="footer-links-col">
              <h2 className="footer-col-title">Important Links</h2>
              <ul className="footer-links-list">
                {footerLinks.map((item) => (
                  <li key={item.link}>
                    <Link to={item.link} className="footer-link">{item.title}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links */}
            <div className="footer-links-col">
              <h2 className="footer-col-title">Quick Links</h2>
              <ul className="footer-links-list">
                {footerLinks.map((item) => (
                  <li key={`quick-${item.link}`}>
                    <Link to={item.link} className="footer-link">{item.title}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Address */}
            <div className="footer-address-col">
              <h2 className="footer-col-title">Address</h2>
              <div className="footer-address-list">
                <div className="footer-address-row">
                  <FaLocationArrow className="footer-address-icon" />
                  <p className="footer-address-text">Madinet Nasr, Cairo</p>
                </div>
                <div className="footer-address-row">
                  <FaMobileAlt className="footer-address-icon" />
                  <p className="footer-address-text">02 01005532183</p>
                </div>
                <div className="footer-social">
                  <a href="#" aria-label="Instagram">
                    <FaInstagram className="footer-social-icon hover:text-red-600" />
                  </a>
                  <a href="#" aria-label="Facebook">
                    <FaFacebook className="footer-social-icon hover:text-blue-600" />
                  </a>
                  <a href="#" aria-label="WhatsApp">
                    <FaWhatsapp className="footer-social-icon hover:text-green-600" />
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} BRANDATY. All rights reserved.</p>
          {/* <div className="mt-3">
            <Link
              to="/admin/login"
              className="footer-admin-dot"
              aria-label="Admin Portal"
              title="Admin Access"
            />
          </div> */}
        </div>
      </div>
    </footer>
  );
};

export default Footer;