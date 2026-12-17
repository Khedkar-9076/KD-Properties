import "./CustomerDashboard.css";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const CustomerDashboard = () => {
  const { t } = useLanguage(); const navigate = useNavigate();
  const [customer, setCustomer] = useState(JSON.parse(localStorage.getItem("customerData") || "null"));
  const [enquiries, setEnquiries] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => {
    const token = localStorage.getItem("customerToken");
    if (!token) { navigate("/customer-login"); return; }
    Promise.all([
      fetch("http://localhost:5000/api/customers/profile", { headers: { Authorization: `Bearer ${token}` } }).then(async r => { const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message); return d.customer; }),
      fetch("http://localhost:5000/api/enquiries/mine", { headers: { Authorization: `Bearer ${token}` } }).then(async r => { const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message); return d.enquiries || []; })
    ]).then(([profile, items]) => { setCustomer(profile); setEnquiries(items); localStorage.setItem("customerData", JSON.stringify(profile)); }).catch(e => setError(e.message || t("backendConnectionFailed"))).finally(() => setLoading(false));
  }, [navigate, t]);
  const pending = enquiries.filter(e => e.status === "Pending").length; const completed = enquiries.filter(e => e.status === "Completed").length;
  const handleLogout = () => { if (window.confirm(t("confirmLogout"))) { localStorage.removeItem("customerToken"); localStorage.removeItem("customerData"); navigate("/customer-login"); } };
  return <main className="customer-dashboard">
    <section className="customer-welcome"><div><span>{t("myAccount")}</span><h1>{t("welcome")}, {customer?.name || ""}!</h1><p>{t("customerDashboardIntro")}</p></div><button type="button" className="customer-logout-btn" onClick={handleLogout}>{t("logout")}</button></section>
    {loading && <p>{t("loadingDashboard")}</p>}{error && <p role="alert" className="form-error">{error}</p>}
    {!loading && !error && <>
      <section className="customer-dashboard-stats"><div className="customer-dashboard-stat"><div className="customer-stat-icon">📋</div><div><p>{t("totalEnquiries")}</p><h2>{enquiries.length}</h2></div></div><div className="customer-dashboard-stat"><div className="customer-stat-icon pending-icon">⏳</div><div><p>{t("pendingEnquiries")}</p><h2>{pending}</h2></div></div><div className="customer-dashboard-stat"><div className="customer-stat-icon completed-icon">✓</div><div><p>{t("completedEnquiries")}</p><h2>{completed}</h2></div></div></section>
      <div className="customer-dashboard-layout"><section className="customer-profile-card"><div className="customer-profile-heading"><h2>{t("myProfile")}</h2><span>👤</span></div><div className="customer-profile-avatar">{customer?.name?.charAt(0) || "?"}</div><h3>{customer?.name}</h3><p className="customer-profile-label">{t("kdPropertiesCustomer")}</p><div className="customer-profile-details"><div><span>{t("emailAddress")}</span><p>{customer?.email}</p></div><div><span>{t("mobileNumber")}</span><p>{customer?.phone}</p></div></div><Link to="/contact" className="customer-profile-contact">{t("contactUs")}</Link></section>
      <section className="my-enquiries-section"><div className="my-enquiries-header"><div><h2>{t("myEnquiries")}</h2><p>{t("trackEnquiries")}</p></div><Link to="/properties" className="browse-properties-btn">+ {t("browseProperties")}</Link></div><div className="my-enquiries-list">{enquiries.length ? enquiries.map(item => <article className="my-enquiry-card" key={item.id}><div className="my-enquiry-top"><div><h3>{item.property_title || t("generalEnquiry")}</h3><span>{item.category || ""} • {item.property_type || item.enquiry_type}</span></div><span className={`my-enquiry-status ${item.status.toLowerCase()}`}>{t(item.status.toLowerCase())}</span></div><p className="my-enquiry-message">{item.message || "—"}</p><div className="my-enquiry-footer"><span>{t("enquiryDate")}: {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}</span><Link to="/properties">{t("viewProperties")}</Link></div></article>) : <div className="no-customer-enquiries"><h3>{t("noEnquiriesYet")}</h3><p>{t("browseFirstEnquiry")}</p><Link to="/properties">{t("exploreProperties")}</Link></div>}</div></section></div>
      <section className="customer-quick-action"><div><h2>{t("lookingForProperty")}</h2><p>{t("propertyTypesInShrigonda")}</p></div><Link to="/properties">{t("exploreProperties")} →</Link></section>
    </>}
  </main>;
};
export default CustomerDashboard;
