
import "./Header.css";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const Header = () => {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header className="header">
      <div className="logo">
        KD <span>PROPERTIES</span>
      </div>

      <nav className="nav-links">
        <Link to="/">{t("home")}</Link>
        <Link to="/properties">{t("properties")}</Link>
        <Link to="/about">{t("about")}</Link>
        <Link to="/contact">{t("contact")}</Link>
        <Link to="/customer-login" className="header-auth-link">{t("Customer Login")}</Link>
        <Link to="/admin-login" className="header-admin-link">{t("Admin Login")}</Link>
      </nav>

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
    </header>
  );
};

export default Header;
