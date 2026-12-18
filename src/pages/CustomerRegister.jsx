import "./CustomerRegister.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useLanguage } from "../context/LangContext";

const CustomerRegister = () => {
  const { t } = useLanguage(); const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault(); setError("");
    if (formData.password !== formData.confirmPassword) { setError(t("passwordMismatch")); return; }
    setLoading(true);
    try {
      const payload = { name: formData.name, email: formData.email, phone: formData.phone, password: formData.password };
      const response = await fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/customers/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || t("registrationFailed"));
      alert(t("registrationSuccess")); navigate("/customer-login");
    } catch (err) { setError(err.message || t("backendConnectionFailed")); }
    finally { setLoading(false); }
  };
  return <main className="customer-register-page"><div className="register-card">
    <div className="register-welcome"><div className="register-logo">KD</div><h2>{t("createAccount")}</h2><p>{t("joinKDProperties")}</p></div>
    <form onSubmit={handleSubmit}>
      <label>{t("fullName")}</label><input type="text" name="name" placeholder={t("enterFullName")} value={formData.name} onChange={handleChange} required />
      <label>{t("emailAddress")}</label><input type="email" name="email" placeholder={t("enterEmail")} value={formData.email} onChange={handleChange} required />
      <label>{t("mobileNumber")}</label><input type="tel" name="phone" placeholder={t("enterMobileNumber")} pattern="[0-9]{10}" maxLength="10" value={formData.phone} onChange={handleChange} required />
      <label>{t("password")}</label><input type="password" name="password" placeholder={t("createPassword")} minLength="6" value={formData.password} onChange={handleChange} required />
      <label>{t("confirmPassword")}</label><input type="password" name="confirmPassword" placeholder={t("confirmPassword")} minLength="6" value={formData.confirmPassword} onChange={handleChange} required />
      {error && <p role="alert" className="form-error">{error}</p>}<button type="submit" disabled={loading}>{loading ? t("creatingAccount") : t("createAccount")}</button>
    </form>
    <p className="register-login-text">{t("alreadyHaveAccount")} <Link to="/customer-login">{t("login")}</Link></p><Link to="/" className="register-back-home">← {t("backToHome")}</Link>
  </div></main>;
};
export default CustomerRegister;
