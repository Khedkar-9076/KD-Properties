
import "./PropertyDetails.css";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const API_URL = "https://acceptable-illumination-production-fb25924e.up.railway.app";

const PropertyDetails = () => {
  const { id } = useParams();
  const { t } = useLanguage();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEnquiry, setShowEnquiry] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/properties/${id}`)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || t("propertyNotFound"));
        }

        setProperty(data.property);
      })
      .catch((err) => {
        setError(err.message || t("propertyNotFound"));
      })
      .finally(() => setLoading(false));
  }, [id, t]);

  const getImageUrl = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = localStorage.getItem("customerToken");

      const response = await fetch(`${API_URL}/api/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          customer_name: formData.name,
          phone: formData.phone,
          email: formData.email || null,
          property_id: property.id,
          enquiry_type: property.property_type,
          message: formData.message
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || t("enquirySubmitFailed"));
      }

      alert(t("enquirySubmitted"));

      setFormData({
        name: "",
        phone: "",
        email: "",
        message: ""
      });

      setShowEnquiry(false);
    } catch (err) {
      alert(err.message || t("backendConnectionFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="property-details-page">
        <p>{t("loadingProperty")}</p>
      </main>
    );
  }

  if (error || !property) {
    return (
      <main className="property-details-page">
        <div className="property-not-found">
          <h2>{t("propertyNotFound")}</h2>
          <p>{error}</p>
          <Link to="/properties">{t("backToProperties")}</Link>
        </div>
      </main>
    );
  }

  const price =
    property.price == null || Number(property.price) === 0
      ? t("priceRequest")
      : `₹${Number(property.price).toLocaleString("en-IN")}${
          property.property_type === "Rent" ? ` / ${t("month")}` : ""
        }`;

  const categoryKey = {
    Room: "rooms",
    Plot: "plots",
    House: "houses",
    Shop: "shops"
  };

  return (
    <main className="property-details-page">
      <section className="details-banner">
        <h1>{property.title}</h1>
        <p>📍 {property.location}</p>
      </section>

      <section className="details-container">
        <div className="details-image">
          {property.image ? (
            <img
              src={getImageUrl(property.image)}
              alt={property.title}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span>🏡</span>
          )}

          <small>
            {property.property_type === "Rent" ? t("rent") : t("sale")}
          </small>
        </div>

        <div className="details-info">
          <div className="details-heading">
            <div>
              <h2>{property.title}</h2>
              <p>📍 {property.location}</p>
            </div>

            <h3>{price}</h3>
          </div>

          <div className="details-description">
            <h3>{t("propertyDescription")}</h3>
            <p>{property.description || t("noDescription")}</p>
          </div>

          <div className="details-features">
            <h3>{t("propertyInformation")}</h3>

            <ul>
              <li>
                {t("propertyCategory")}:{" "}
                {t(categoryKey[property.category] || property.category)}
              </li>

              {property.area && (
                <li>
                  {t("area")}: {property.area} sq.ft.
                </li>
              )}

              {property.bedrooms && (
                <li>
                  {t("bedrooms")}: {property.bedrooms}
                </li>
              )}
            </ul>
          </div>

          <button
            className="enquiry-btn"
            onClick={() => setShowEnquiry(!showEnquiry)}
          >
            {showEnquiry ? t("cancel") : t("enquireNow")}
          </button>

          {showEnquiry && (
            <form className="enquiry-form" onSubmit={handleSubmit}>
              <h3>{t("sendYourEnquiry")}</h3>

              <input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder={t("fullName")}
                required
              />

              <input
                type="tel"
                pattern="[0-9]{10}"
                maxLength="10"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder={t("mobileNumber")}
                required
              />

              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder={t("emailAddress")}
              />

              <textarea
                rows="4"
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                placeholder={t("messagePlaceholder")}
              />

              <button type="submit" disabled={submitting}>
                {submitting ? t("submitting") : t("submitEnquiry")}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default PropertyDetails;
