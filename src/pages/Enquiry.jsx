import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";
import "./Enquiry.css";

const Enquiry = () => {
  const { t } = useLanguage();
  const [properties, setProperties] = useState([]);
  const [customer, setCustomer] = useState(() => JSON.parse(localStorage.getItem("customerData") || "null"));
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", property_id: "", enquiry_type: "Rent", message: "" });
  const [error, setError] = useState(""); const [submitted, setSubmitted] = useState(false); const [loading, setLoading] = useState(false);
  useEffect(() => {
    fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/properties").then(r => r.json()).then(d => { if (d.success) setProperties(d.properties || []); }).catch(() => {});
    const token = localStorage.getItem("customerToken");
    if (token) fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/customers/profile", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => { if (d.success) { setCustomer(d.customer); localStorage.setItem("customerData", JSON.stringify(d.customer)); } }).catch(() => {});
  }, []);
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "property_id") {
      const selected = properties.find(p => String(p.id) === value);
      setFormData(prev => ({ ...prev, property_id: value, enquiry_type: selected?.property_type || prev.enquiry_type }));
    } else setFormData(prev => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setSubmitted(false); setLoading(true);
    try {
      const token = localStorage.getItem("customerToken");
          const response = await fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ customer_name: customer?.name || formData.name, phone: customer?.phone || formData.phone, email: customer?.email || formData.email || null, property_id: formData.property_id || null, enquiry_type: formData.enquiry_type, message: formData.message }) });
      const data = await response.json(); if (!response.ok || !data.success) throw new Error(data.message || t("enquirySubmitFailed"));
      setSubmitted(true); setFormData({ name: "", phone: "", email: "", property_id: "", enquiry_type: "Rent", message: "" });
    } catch (err) { setError(err.message || t("backendConnectionFailed")); }
    finally { setLoading(false); }
  };
  return <div className="enquiry-page">
    <div className="enquiry-banner"><span>KD PROPERTIES</span><h1>{t("propertyEnquiry")}</h1><p>{t("enquiryIntro")}</p></div>
    <div className="enquiry-container">
      <div className="enquiry-info"><h2>{t("letsFindProperty")}</h2><p>{t("enquiryInfoText")}</p>
        <div className="enquiry-info-item"><span>🏠</span><div><h3>{t("propertyDetails")}</h3><p>{t("availablePropertyInfo")}</p></div></div>
        <div className="enquiry-info-item"><span>📍</span><div><h3>{t("localAssistance")}</h3><p>{t("shrigondaPropertyHelp")}</p></div></div>
        <div className="enquiry-info-item"><span>🤝</span><div><h3>{t("personalSupport")}</h3><p>{t("shareRequirements")}</p></div></div>
        <Link to="/properties" className="enquiry-back-link">{t("browseProperties")} →</Link>
      </div>
      <div className="enquiry-form-box"><h2>{t("sendYourEnquiry")}</h2><p>{t("fillDetailsBelow")}</p>
        {submitted && <div className="enquiry-success">{t("enquirySubmitted")}</div>}{error && <p role="alert" className="form-error">{error}</p>}
        <form onSubmit={handleSubmit}>
          {!customer && <><div className="enquiry-field"><label>{t("fullName")} *</label><input name="name" value={formData.name} onChange={handleChange} placeholder={t("enterFullName")} required /></div><div className="enquiry-field"><label>{t("mobileNumber")} *</label><input type="tel" name="phone" pattern="[0-9]{10}" maxLength="10" value={formData.phone} onChange={handleChange} placeholder={t("enterMobileNumber")} required /></div><div className="enquiry-field"><label>{t("emailAddress")}</label><input type="email" name="email" value={formData.email} onChange={handleChange} placeholder={t("enterEmail")} /></div></>}
          <div className="enquiry-field"><label>{t("selectPropertyOptional")}</label><select name="property_id" value={formData.property_id} onChange={handleChange}><option value="">{t("generalEnquiry")}</option>{properties.map(p => <option key={p.id} value={p.id}>{p.title} — {p.location}</option>)}</select></div>
          <div className="enquiry-field"><label>{t("enquiryType")}</label><select name="enquiry_type" value={formData.enquiry_type} onChange={handleChange}><option value="Rent">{t("rent")}</option><option value="Sale">{t("sale")}</option></select></div>
          <div className="enquiry-field"><label>{t("yourMessage")}</label><textarea name="message" placeholder={t("messagePlaceholder")} rows="4" value={formData.message} onChange={handleChange} /></div>
          <button type="submit" className="enquiry-submit-btn" disabled={loading}>{loading ? t("submitting") : t("submitEnquiry")} →</button>
        </form>
      </div>
    </div>
  </div>;
};
export default Enquiry;
