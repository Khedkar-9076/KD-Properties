
import "./Header.css";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/LangContext";
import { useTheme } from "../context/ThemeContext";

const Header = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  const navLinks = [
    { path: "/", label: t("home") },
    { path: "/properties", label: t("properties") },
    { path: "/about", label: t("about") },
    { path: "/contact", label: t("contact") }
  ];

  return (
    <header className="header">
      <div className="header-top">
        <Link to="/" className="logo" onClick={closeMenu}>
          KD <span>PROPERTIES</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      <div className={`header-content ${menuOpen ? "show-menu" : ""}`}>
        <nav className="nav-links">
          {navLinks.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={closeMenu}
              className={location.pathname === item.path ? "active-link" : ""}
            >
              {item.label}
            </Link>
          ))}

          <Link
            to="/customer-login"
            className="header-auth-link"
            onClick={closeMenu}
          >
            {t("Customer Login")}
          </Link>

          <Link
            to="/admin-login"
            className="header-admin-link"
            onClick={closeMenu}
          >
            {t("Admin Login")}
          </Link>
        </nav>

        <div className="header-controls">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
          >
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>

          <div className="language">
            <button
              className={language === "en" ? "active" : ""}
              onClick={() => toggleLanguage("en")}
            >
              English
            </button>

            <button
              className={language === "mr" ? "active" : ""}
              onClick={() => toggleLanguage("mr")}
            >
              मराठी
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
