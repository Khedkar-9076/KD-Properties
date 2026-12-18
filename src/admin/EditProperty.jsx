
import "./EditProperty.css";
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const categoryMap = {
  Room: "rooms",
  Plot: "plots",
  House: "houses",
  Shop: "shops"
};

const reverseCategoryMap = {
  rooms: "Room",
  plots: "Plot",
  houses: "House",
  shops: "Shop"
};

const API_URL = "https://acceptable-illumination-production-fb25924e.up.railway.app";

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    purpose: "",
    price: "",
    location: "",
    area: "",
    bedrooms: "",
    description: ""
  });

  const [existingImage, setExistingImage] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${API_URL}/api/properties/${id}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || t("editPropertyFetchFailed"));
        }

        const property = data.property || data.data;

        if (!property) {
          throw new Error(t("propertyNotFound"));
        }

        setExistingImage(property.image || "");

        setFormData({
          title: property.title || "",
          category: categoryMap[property.category] || "",
          purpose: (property.property_type || "").toLowerCase(),
          price: property.price ?? "",
          location: property.location || "",
          area: property.area ?? "",
          bedrooms: property.bedrooms ?? "",
          description: property.description || ""
        });

        setPreview(
          property.image
            ? property.image.startsWith("http")
              ? property.image
              : `${API_URL}${property.image}`
            : ""
        );

      } catch (err) {
        setError(err.message || t("editPropertyFetchFailed"));
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id, t]);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setNewImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("adminToken");

    if (!token) {
      setError(t("adminLoginRequired"));
      return;
    }

    setSaving(true);

    const propertyData = new FormData();

    propertyData.append("title", formData.title);
    propertyData.append(
      "category",
      reverseCategoryMap[formData.category]
    );
    propertyData.append(
      "property_type",
      formData.purpose === "rent" ? "Rent" : "Sale"
    );
    propertyData.append("price", formData.price || "");
    propertyData.append("location", formData.location);
    propertyData.append("area", formData.area || "");
    propertyData.append("bedrooms", formData.bedrooms || "");
    propertyData.append("description", formData.description);

    if (newImage) {
      propertyData.append("image", newImage);
    }

    try {
      const response = await fetch(
        `${API_URL}/api/properties/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: propertyData
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || t("propertyUpdateFailed"));
      }

      alert(t("propertyUpdated"));
      navigate("/admin-properties");

    } catch (err) {
      setError(err.message || t("propertyUpdateFailed"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="edit-property-page">
        <p>{t("loadingProperty")}</p>
      </main>
    );
  }

  if (error && !formData.title) {
    return (
      <main className="edit-property-page">
        <div className="edit-not-found">
          <h2>{t("propertyNotFound")}</h2>
          <p>{error}</p>
          <Link to="/admin-properties">
            {t("backToProperties")}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="edit-property-page">

      <div className="edit-property-header">
        <div>
          <span>{t("adminPanel")}</span>
          <h1>{t("editProperty")}</h1>
          <p>{t("editPropertySubtitle")}</p>
        </div>

        <Link to="/admin-properties" className="edit-back-btn">
          ← {t("backToProperties")}
        </Link>
      </div>

      <form className="edit-property-form" onSubmit={handleSubmit}>

        <section className="edit-form-section">
          <h2>{t("propertyInformation")}</h2>
          <p>{t("updatePropertyDetails")}</p>

          <div className="edit-form-grid">

            <div className="edit-form-group full-width">
              <label>{t("propertyTitle")} *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-form-group">
              <label>{t("propertyCategory")} *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">{t("selectCategory")}</option>
                <option value="rooms">{t("rooms")}</option>
                <option value="plots">{t("plots")}</option>
                <option value="houses">{t("houses")}</option>
                <option value="shops">{t("shops")}</option>
              </select>
            </div>

            <div className="edit-form-group">
              <label>{t("propertyPurpose")} *</label>
              <select
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                required
              >
                <option value="">{t("selectPurpose")}</option>
                <option value="rent">{t("rent")}</option>
                <option value="sale">{t("sale")}</option>
              </select>
            </div>

            <div className="edit-form-group">
              <label>{t("price")} (₹) *</label>
              <input
                type="number"
                name="price"
                min="0"
                value={formData.price}
                onChange={handleChange}
              />
            </div>

            <div className="edit-form-group">
              <label>{t("location")} *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-form-group">
              <label>{t("area")}</label>
              <input
                type="number"
                name="area"
                min="0"
                value={formData.area}
                onChange={handleChange}
              />
            </div>

            <div className="edit-form-group">
              <label>{t("bedrooms")}</label>
              <input
                type="number"
                name="bedrooms"
                min="0"
                value={formData.bedrooms}
                onChange={handleChange}
              />
            </div>

            <div className="edit-form-group full-width">
              <label>{t("propertyDescription")} *</label>
              <textarea
                name="description"
                rows="5"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

          </div>
        </section>

        <section className="edit-form-section">
          <h2>{t("propertyImage")}</h2>
          <p>{t("selectNewImage")}</p>
          <small>JPG, PNG, WEBP — Maximum 5 MB</small>

          <div className="edit-image-upload">
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleImage}
            />

            {preview && (
              <div className="edit-image-preview">
                <img src={preview} alt="Property preview" />
                <p>{newImage ? t("selectedImage") : t("imagePreview")}</p>
              </div>
            )}

            {!preview && (
              <p>No image selected</p>
            )}
          </div>
        </section>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <div className="edit-property-actions">
          <Link to="/admin-properties" className="edit-cancel-btn">
            {t("cancel")}
          </Link>

          <button
            type="submit"
            className="edit-save-btn"
            disabled={saving}
          >
            {saving ? t("updating") : t("saveChanges")}
          </button>
        </div>

      </form>
    </main>
  );
};

export default EditProperty;
