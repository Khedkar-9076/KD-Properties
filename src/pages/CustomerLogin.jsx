import "./CustomerLogin.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useLanguage } from "../context/LangContext";

const CustomerLogin = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/customers/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || t("loginFailed"));
      localStorage.setItem("customerToken", data.token);
      localStorage.setItem("customerData", JSON.stringify(data.customer));
      navigate("/customer-dashboard");
    } catch (err) { setError(err.message || t("backendConnectionFailed")); }
    finally { setLoading(false); }
  };
  return <main className="customer-login-page"><div className="login-card">
    <div className="login-welcome"><div className="login-logo">KD</div><h2>{t("welcomeBack")}</h2><p>{t("loginToExplore")}</p></div>
    <form onSubmit={handleSubmit}><label>{t("emailAddress")}</label><input type="email" name="email" placeholder={t("enterEmail")} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
      <label>{t("password")}</label><input type="password" name="password" placeholder={t("enterPassword")} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
      {error && <p role="alert" className="form-error">{error}</p>}<button type="submit" disabled={loading}>{loading ? t("loggingIn") : t("login")}</button>
    </form>
    <p className="register-text">{t("dontHaveAccount")} <Link to="/customer-register">{t("register")}</Link></p><Link to="/" className="back-home">← {t("backToHome")}</Link>
  </div></main>;
};
export default CustomerLogin;
