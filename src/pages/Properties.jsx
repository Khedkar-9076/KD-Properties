
import "./Properties.css";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "../context/LangContext";

const API_URL = "https://acceptable-illumination-production-fb25924e.up.railway.app";

const categoryKeys = {
  Room: "rooms",
  Plot: "plots",
  House: "houses",
  Shop: "shops"
};

const Properties = () => {
  const { t } = useLanguage();

  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/properties`)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || t("propertiesLoadFailed"));
        }

        setProperties(data.properties || []);
      })
      .catch((err) => {
        setError(err.message || t("backendConnectionFailed"));
      })
      .finally(() => setLoading(false));
  }, [t]);

  const filteredProperties = useMemo(
    () =>
      properties.filter((property) => {
        const text = search.toLowerCase();

        const matchesSearch =
          (property.title || "").toLowerCase().includes(text) ||
          (property.location || "").toLowerCase().includes(text);

        const matchesType =
          type === "all" ||
          (property.property_type || "").toLowerCase() === type;

        const matchesCategory =
          category === "all" ||
          categoryKeys[property.category] === category;

        return matchesSearch && matchesType && matchesCategory;
      }),
    [properties, search, type, category]
  );

  const formatPrice = (price, purpose) => {
    if (price == null || Number(price) === 0) {
      return t("priceRequest");
    }

    const value = `₹${Number(price).toLocaleString("en-IN")}`;

    return purpose === "Rent"
      ? `${value} / ${t("month")}`
      : value;
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  return (
    <main className="properties-page">
      <section className="properties-banner">
        <div className="properties-banner-content">
          <span>KD PROPERTIES | SHRIGONDA</span>
          <h1>{t("exploreProperties")}</h1>
          <p>{t("propertiesBannerText")}</p>
        </div>
      </section>

      <section className="properties-content">
        <div className="filter-section">
          <div className="filter-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder={t("searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">{t("all")}</option>
            <option value="rent">{t("rent")}</option>
            <option value="sale">{t("sale")}</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">{t("allProperties")}</option>
            <option value="rooms">{t("rooms")}</option>
            <option value="plots">{t("plots")}</option>
            <option value="houses">{t("houses")}</option>
            <option value="shops">{t("shops")}</option>
          </select>
        </div>

        <div className="properties-results">
          <div>
            <span>{t("propertyCollection")}</span>
            <h2>{t("properties")}</h2>
          </div>
          <p>
            {filteredProperties.length} {t("propertiesFound")}
          </p>
        </div>

        {loading && <p>{t("loadingProperties")}</p>}

        {error && (
          <p role="alert" className="page-error">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="properties-grid">
            {filteredProperties.length ? (
              filteredProperties.map((property) => (
                <article className="property-card" key={property.id}>
                  <div className="property-card-image">
                    
                    {property.image ? (
                      <img
  src={getImageUrl(property.image)}
  alt={property.title || "Property"}
  onError={(e) => {
    e.currentTarget.style.display = "none";
    e.currentTarget.parentElement.classList.add("image-error");
  }}
/>
                    
                    ) : (
                      <div className="no-property-image">
                        {t("noImage")}
                      </div>
                    )}

                    <span
                      className={`property-badge ${(property.property_type || "").toLowerCase()}`}
                    >
                      {property.property_type === "Rent"
                        ? t("rent")
                        : t("sale")}
                    </span>
                  </div>

                  <div className="property-card-info">
                    <div className="property-location">
                      <span>📍</span> {property.location}
                    </div>

                    <h3>{property.title}</h3>

                    <span className="property-category-label">
                      {t(
                        categoryKeys[property.category] ||
                          property.category
                      )}
                    </span>

                    <p className="property-description">
                      {property.description}
                    </p>

                    <div className="property-card-bottom">
                      <h4>
                        {formatPrice(
                          property.price,
                          property.property_type
                        )}
                      </h4>

                      <Link to={`/property/${property.id}`}>
                        {t("viewDetails")} →
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="no-properties">
                <span>🏡</span>
                <h3>{t("noPropertiesFound")}</h3>
                <p>{t("tryAnotherSearch")}</p>

                <button
                  onClick={() => {
                    setSearch("");
                    setType("all");
                    setCategory("all");
                  }}
                >
                  {t("clearFilters")}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default Properties;
