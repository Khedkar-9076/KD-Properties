
import "./AdminLogin.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://acceptable-illumination-production-fb25924e.up.railway.app/api/customers/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || t("loginFailed"));
        return;
      }

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminData", JSON.stringify(data.admin));

      alert(t("adminLoginSuccess"));
      navigate("/admin-dashboard");

    } catch {
      setError(t("backendConnectionFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-heading">
          <div className="admin-logo">KD</div>
          <span>{t("adminPanel")}</span>
          <h2>{t("adminLogin")}</h2>
          <p>{t("adminLoginIntro")}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>{t("emailAddress")}</label>
          <input
            type="email"
            name="email"
            placeholder={t("enterEmail")}
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>{t("password")}</label>
          <input
            type="password"
            name="password"
            placeholder={t("enterPassword")}
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && <p style={{ color: "red" }}>{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? t("loggingIn") : t("loginToDashboard")}
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/">← {t("backToWebsite")}</Link>
        </div>

      </div>
    </main>
  );
};

export default AdminLogin;
