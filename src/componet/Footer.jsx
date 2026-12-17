
import "./Footer.css";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="footer-container">

        {/* ABOUT */}
        <div className="footer-about">
          <h2>
            KD <span>PROPERTIES</span>
          </h2>
          <p>{t("footerDescription")}</p>
        </div>

        {/* QUICK LINKS */}
        <div className="footer-links">
          <h3>{t("quickLinks")}</h3>
          <Link to="/">{t("home")}</Link>
          <Link to="/properties">{t("properties")}</Link>
          <Link to="/about">{t("about")}</Link>
          <Link to="/contact">{t("contact")}</Link>
        </div>

        {/* CONTACT */}
        <div className="footer-contact">
          <h3>{t("contact")}</h3>
          <p>📍 {t("shrigondaIndia")}</p>
          <p>📞 {t("contactNumberComingSoon")}</p>
          <p>✉️ {t("emailComingSoon")}</p>
        </div>

      </div>

      {/* COPYRIGHT */}
      <div className="footer-bottom">
        <p>{t("copyright")}</p>
      </div>
    </footer>
  );
};

export default Footer;
