
import "./Home.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const API_URL = "https://acceptable-illumination-production-fb25924e.up.railway.app";

const categoryKeys = [
  { key: "rooms", description: "roomDescription", icon: "🏠" },
  { key: "plots", description: "plotDescription", icon: "🌳" },
  { key: "houses", description: "houseDescription", icon: "🏡" },
  { key: "shops", description: "shopDescription", icon: "🏬" }
];

const Home = () => {
  const { t } = useLanguage();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/properties`)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Unable to load properties");
        }

        setProperties((data.properties || []).slice(0, 3));
      })
      .catch((error) => {
        console.error("Home properties error:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  // Image URL function - same as Properties page
  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const price = (p) =>
    p.price == null || Number(p.price) === 0
      ? t("priceRequest")
      : `₹${Number(p.price).toLocaleString("en-IN")}${
          p.property_type === "Rent" ? ` / ${t("month")}` : ""
        }`;

  return (
    <main className="home">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            {t("trustedPropertyPartner")}
          </span>

          <h1>
            KD Properties
            <span>{t("heroTitleInShrigonda")}</span>
          </h1>

          <p>{t("heroSubtitle")}</p>

          <div className="hero-buttons">
            <Link to="/properties" className="hero-btn">
              {t("searchProperties")} →
            </Link>

            <Link to="/contact" className="hero-contact-btn">
              {t("contact")}
            </Link>
          </div>

          <div className="hero-trust">
            <div>
              <span>🤝</span>
              <p>{t("trustedService")}</p>
            </div>

            <div>
              <span>✓</span>
              <p>{t("transparentDeals")}</p>
            </div>

            <div>
              <span>📍</span>
              <p>{t("localSupport")}</p>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-image-label">
            <span>🏡</span>
            <div>
              <h3>KD Properties</h3>
              <p>{t("propertiesForRentSale")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="categories-section">
        <div className="section-heading">
          <span>{t("exploreProperties")}</span>
          <h2>{t("categories")}</h2>
          <p>{t("categorySubtitle")}</p>
        </div>

        <div className="category-grid">
          {categoryKeys.map((c) => (
            <Link
              to="/properties"
              className="category-card"
              key={c.key}
            >
              <div className="category-icon">{c.icon}</div>
              <h3>{t(c.key)}</h3>
              <p>{t(c.description)}</p>
              <span className="category-link">
                {t("exploreProperties")} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="featured-section">
        <div className="section-heading">
          <span>{t("ourCollection")}</span>
          <h2>{t("featured")}</h2>
          <p>{t("featuredSubtitle")}</p>
        </div>

        {loading ? (
          <p className="home-empty">{t("loadingProperties")}</p>
        ) : (
          <>
            <div className="property-grid">
              {properties.map((p) => (
                <article className="home-property-card" key={p.id}>

                  <div className="property-image">
                    {p.image ? (
                      <img
                        src={getImageUrl(p.image)}
                        alt={p.title || "Property"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          e.currentTarget.parentElement.classList.add(
                            "image-error"
                          );
                        }}
                      />
                    ) : (
                      <span>🏡</span>
                    )}

                    <small>
                      {p.property_type === "Rent"
                        ? t("rent")
                        : t("sale")}
                    </small>
                  </div>

                  <div className="property-info">
                    <h3>{p.title}</h3>

                    <p>📍 {p.location}</p>

                    <h4>{price(p)}</h4>

                    <Link to={`/property/${p.id}`}>
                      {t("viewDetails")} →
                    </Link>
                  </div>

                </article>
              ))}
            </div>

            {!properties.length && (
              <p className="home-empty">
                {t("propertiesWillAppear")}
              </p>
            )}
          </>
        )}

        <div className="view-all">
          <Link to="/properties">
            {t("viewAllProperties")} →
          </Link>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="home-about">
        <div>
          <span>{t("aboutOurBusiness")}</span>
          <h2>{t("welcome")}</h2>
          <p>{t("welcomeText")}</p>

          <Link to="/about">
            {t("about")} →
          </Link>
        </div>
      </section>

    </main>
  );
};

export default Home;
