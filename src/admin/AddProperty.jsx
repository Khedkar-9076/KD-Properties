
import "./AddProperty.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const AddProperty = () => {
  const { t } = useLanguage();

  const initialForm = {
    title: "",
    category: "",
    purpose: "",
    price: "",
    location: "",
    area: "",
    bedrooms: "",
    description: ""
  };

  const [formData, setFormData] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setImage(null);
    setPreview("");
    setFileKey((prev) => prev + 1);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const token = localStorage.getItem("adminToken");

    if (!token) {
      setError(t("adminLoginRequired"));
      setLoading(false);
      return;
    }

    const categoryMap = {
      rooms: "Room",
      plots: "Plot",
      houses: "House",
      shops: "Shop"
    };

    const purposeMap = {
      rent: "Rent",
      sale: "Sale"
    };

    const propertyData = new FormData();

    propertyData.append("title", formData.title);
    propertyData.append("category", categoryMap[formData.category]);
    propertyData.append("property_type", purposeMap[formData.purpose]);
    propertyData.append("price", formData.price || "");
    propertyData.append("location", formData.location);
    propertyData.append("area", formData.area || "");
    propertyData.append("bedrooms", formData.bedrooms || "");
    propertyData.append("description", formData.description);

    if (image) {
      propertyData.append("image", image);
    }

    try {
      const response = await fetch(
        "https://acceptable-illumination-production-fb25924e.up.railway.app/api/properties",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: propertyData
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || t("propertyAddFailed"));
        return;
      }

      alert(t("propertyAdded"));
      resetForm();

    } catch (err) {
      console.error("Add Property Error:", err);
      setError(t("backendConnectionFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-property-page">

      <div className="add-property-header">
        <div>
          <span>{t("adminPanel")}</span>
          <h1>{t("addNewProperty")}</h1>
          <p>{t("addPropertySubtitle")}</p>
        </div>

        <Link to="/admin-dashboard" className="back-dashboard">
          ← {t("dashboard")}
        </Link>
      </div>

      <form className="add-property-form" onSubmit={handleSubmit}>

        <div className="form-section">
          <h2>{t("basicPropertyInfo")}</h2>
          <p>{t("enterPropertyDetails")}</p>

          <div className="add-form-grid">

            <div className="add-form-group full-width">
              <label>{t("propertyTitle")} *</label>
              <input
                type="text"
                name="title"
                placeholder={t("propertyTitlePlaceholder")}
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="add-form-group">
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

            <div className="add-form-group">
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

            <div className="add-form-group">
              <label>{t("price")} (₹) *</label>
              <input
                type="number"
                name="price"
                placeholder={t("enterPrice")}
                min="0"
                value={formData.price}
                onChange={handleChange}
              />
            </div>

            <div className="add-form-group">
              <label>{t("location")} *</label>
              <input
                type="text"
                name="location"
                placeholder={t("locationPlaceholder")}
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="add-form-group">
              <label>{t("area")}</label>
              <input
                type="number"
                name="area"
                placeholder={t("enterArea")}
                min="0"
                value={formData.area}
                onChange={handleChange}
              />
            </div>

            <div className="add-form-group">
              <label>{t("bedrooms")}</label>
              <input
                type="number"
                name="bedrooms"
                placeholder={t("enterBedrooms")}
                min="0"
                value={formData.bedrooms}
                onChange={handleChange}
              />
            </div>

            <div className="add-form-group full-width">
              <label>{t("propertyDescription")} *</label>
              <textarea
                name="description"
                rows="5"
                placeholder={t("writeDescription")}
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

          </div>
        </div>

        <div className="form-section">
          <h2>{t("propertyImage")}</h2>
          <p>{t("uploadPropertyImage")}</p>
          <small>JPG, PNG, WEBP — Maximum 5 MB</small>

          <div className="image-upload-box">
            <input
              key={fileKey}
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleImage}
            />

            {preview && (
              <div className="image-preview">
                <img src={preview} alt="Property Preview" />
                <p>{t("selectedImage")}</p>
              </div>
            )}
          </div>
        </div>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <div className="add-property-actions">
          <button
            type="button"
            className="cancel-property"
            onClick={resetForm}
          >
            {t("resetForm")}
          </button>

          <button
            type="submit"
            className="save-property"
            disabled={loading}
          >
            {loading ? t("saving") : t("addProperty")}
          </button>
        </div>

      </form>
    </main>
  );
};

export default AddProperty;
