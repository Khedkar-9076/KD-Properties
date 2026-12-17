import "./AdminDashboard.css";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const AdminDashboard = () => {
  const navigate = useNavigate(); const { t } = useLanguage();
  const [properties, setProperties] = useState([]); const [enquiryCount, setEnquiryCount] = useState(0); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const token = localStorage.getItem("adminToken"); const admin = JSON.parse(localStorage.getItem("adminData") || "null");
  useEffect(() => {
    if (!token) { navigate("/admin-login"); return; }
    Promise.all([
      fetch("http://localhost:5000/api/properties").then(async r => { const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message); return d.properties || []; }),
      fetch("http://localhost:5000/api/enquiries", { headers: { Authorization: `Bearer ${token}` } }).then(async r => { const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message); return d.enquiries || []; })
    ]).then(([p, e]) => { setProperties(p); setEnquiryCount(e.length); }).catch(e => setError(e.message || t("backendConnectionFailed"))).finally(() => setLoading(false));
  }, [token, navigate, t]);
  const handleLogout = () => { localStorage.removeItem("adminToken"); localStorage.removeItem("adminData"); navigate("/admin-login"); };
  const rentCount = properties.filter(p => p.property_type === "Rent").length; const saleCount = properties.filter(p => p.property_type === "Sale").length;
  const stats = [[t("totalProperties"), properties.length, "🏠", "blue"], [t("forRent"), rentCount, "🔑", "green"], [t("forSale"), saleCount, "🏡", "orange"], [t("totalEnquiries"), enquiryCount, "📩", "purple"]];
  const formatPrice = (price, type) => !price || Number(price) === 0 ? t("priceRequest") : `₹${Number(price).toLocaleString("en-IN")}${type === "Rent" ? ` / ${t("month")}` : ""}`;
  return <main className="admin-dashboard">
    <aside className="admin-sidebar"><div className="admin-sidebar-logo">KD <span>PROPERTIES</span></div><p className="sidebar-label">{t("mainMenu")}</p>
      <Link to="/admin-dashboard" className="sidebar-link active">📊 {t("dashboard")}</Link><Link to="/admin-properties" className="sidebar-link">🏠 {t("properties")}</Link><Link to="/admin-add-property" className="sidebar-link">➕ {t("addProperty")}</Link><Link to="/admin-enquiries" className="sidebar-link">📩 {t("enquiries")}</Link><Link to="/admin-customers" className="sidebar-link">👥 {t("customers")}</Link>
      <div className="sidebar-bottom"><Link to="/">↩ {t("visitWebsite")}</Link><button type="button" className="sidebar-link logout-link" onClick={handleLogout}>🚪 {t("logout")}</button></div>
    </aside>
    <section className="admin-main"><header className="admin-topbar"><div><h1>{t("dashboard")}</h1><p>{t("adminWelcome")}</p></div><div className="admin-profile"><span>👤</span><div><strong>{admin?.name || t("administrator")}</strong><small>{t("administrator")}</small></div></div></header>
      {loading && <p>{t("loadingDashboard")}</p>}{error && <p role="alert" className="form-error">{error}</p>}
      {!loading && !error && <><section className="admin-stats">{stats.map(([title, value, icon, color]) => <div className="admin-stat-card" key={title}><div className={`stat-icon ${color}`}>{icon}</div><div><p>{title}</p><h2>{value}</h2></div></div>)}</section>
        <section className="admin-content-card"><div className="admin-section-heading"><div><h2>{t("recentProperties")}</h2><p>{t("latestPropertyListings")}</p></div><Link to="/admin-properties">{t("viewAll")} →</Link></div><div className="admin-table-wrapper"><table className="admin-table"><thead><tr><th>{t("property")}</th><th>{t("location")}</th><th>{t("type")}</th><th>{t("price")}</th></tr></thead><tbody>{properties.slice(0, 5).map(p => <tr key={p.id}><td>{p.title}</td><td>{p.location}</td><td><span className={`admin-type ${(p.property_type || "").toLowerCase()}`}>{p.property_type === "Rent" ? t("rent") : t("sale")}</span></td><td>{formatPrice(p.price, p.property_type)}</td></tr>)}{properties.length === 0 && <tr><td colSpan="4">{t("noPropertiesYet")}</td></tr>}</tbody></table></div></section>
        <section className="admin-quick-actions"><h2>{t("quickActions")}</h2><div className="quick-action-grid"><Link to="/admin-add-property">➕ {t("addNewProperty")}</Link><Link to="/admin-enquiries">📩 {t("viewEnquiries")}</Link><Link to="/admin-properties">🏠 {t("manageProperties")}</Link></div></section></>}
    </section>
  </main>;
};
export default AdminDashboard;
