
import "./ManageProperties.css";
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const API_URL = "https://acceptable-illumination-production-fb25924e.up.railway.app";

const ManageProperties = () => {
  const { t } = useLanguage();

  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/properties`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || t("manageFetchFailed"));
      }

      setProperties(data.properties || []);
    } catch (err) {
      setError(err.message || t("backendConnectionFailed"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(t("confirmDeleteProperty"));

    if (!confirmDelete) return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
      setError(t("adminLoginRequired"));
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/properties/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || t("propertyDeleteFailed"));
      }

      setProperties((previous) =>
        previous.filter((property) => property.id !== id)
      );

      alert(t("propertyDeleted"));
    } catch (err) {
      setError(err.message || t("propertyDeleteFailed"));
    }
  };

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title?.toLowerCase().includes(search.toLowerCase()) ||
      property.location?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || property.property_type === filter;

    return matchesSearch && matchesFilter;
  });

  const formatPrice = (price, purpose) => {
    if (price === null || price === "" || Number(price) === 0) {
      return t("priceOnRequest");
    }

    const formattedPrice = Number(price).toLocaleString("en-IN");

    return purpose === "Rent"
      ? `₹${formattedPrice} / ${t("month")}`
      : `₹${formattedPrice}`;
  };

  const getCategory = (category) => {
    const categoryKeys = {
      Room: "rooms",
      Plot: "plots",
      House: "houses",
      Shop: "shops"
    };

    return t(categoryKeys[category] || category);
  };

  return (
    <main className="manage-properties-page">
      <div className="manage-header">
        <div>
          <span>{t("adminPanel")}</span>
          <h1>{t("manageProperties")}</h1>
          <p>{t("managePropertiesSubtitle")}</p>
        </div>

        <Link to="/admin-add-property" className="add-new-property">
          + {t("addProperty")}
        </Link>
      </div>

      <section className="manage-summary">
        <div>
          <span>{t("totalProperties")}</span>
          <h2>{properties.length}</h2>
        </div>

        <div>
          <span>{t("forRent")}</span>
          <h2>
            {properties.filter((p) => p.property_type === "Rent").length}
          </h2>
        </div>

        <div>
          <span>{t("forSale")}</span>
          <h2>
            {properties.filter((p) => p.property_type === "Sale").length}
          </h2>
        </div>
      </section>

      <section className="manage-content">
        <div className="manage-toolbar">
          <input
            type="text"
            placeholder={t("searchPropertyPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">{t("allProperties")}</option>
            <option value="Rent">{t("rent")}</option>
            <option value="Sale">{t("sale")}</option>
          </select>
        </div>

        {loading && <p>{t("loadingProperties")}</p>}

        {error && <p style={{ color: "red" }}>{error}</p>}

        {!loading && !error && (
          <>
            <div className="manage-property-grid">
              {filteredProperties.map((property) => (
                <div className="manage-property-card" key={property.id}>
                  <div className="manage-property-image">
                    {property.image ? (
                      <img
                        src={getImageUrl(property.image)}
                        alt={property.title || "Property"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="no-property-image">
                        {t("noImage")}
                      </div>
                    )}

                    <span
                      className={`manage-badge ${(property.property_type || "").toLowerCase()}`}
                    >
                      {property.property_type === "Rent"
                        ? t("rent")
                        : t("sale")}
                    </span>
                  </div>

                  <div className="manage-property-info">
                    <h3>{property.title}</h3>

                    <p>📍 {property.location}</p>

                    <span className="manage-category">
                      {getCategory(property.category)}
                    </span>

                    <h4>
                      {formatPrice(property.price, property.property_type)}
                    </h4>

                    <div className="manage-actions">
                      <Link
                        to={`/admin-edit-property/${property.id}`}
                        className="edit-property-btn"
                      >
                        {t("edit")}
                      </Link>

                      <button
                        onClick={() => handleDelete(property.id)}
                        className="delete-property-btn"
                      >
                        {t("delete")}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredProperties.length === 0 && (
              <div className="manage-empty">
                <h3>{t("noPropertiesFound")}</h3>
                <p>{t("changeSearchFilter")}</p>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default ManageProperties;
