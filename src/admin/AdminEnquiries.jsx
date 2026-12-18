import "./AdminEnquiries.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const AdminEnquiries = () => {
  const { t } = useLanguage();
  const [enquiries, setEnquiries] = useState([]); const [search, setSearch] = useState(""); const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const token = localStorage.getItem("adminToken");
  const load = useCallback(async () => {
    try { setLoading(true); setError(""); const r = await fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/enquiries", { headers: { Authorization: `Bearer ${token}` } }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message || t("enquiriesLoadFailed")); setEnquiries(d.enquiries || []); }
    catch (e) { setError(e.message || t("backendConnectionFailed")); } finally { setLoading(false); }
  }, [token, t]);
  useEffect(() => { load(); }, [load]);
  const filtered = useMemo(() => enquiries.filter(x => `${x.customer_name} ${x.phone} ${x.property_title || ""}`.toLowerCase().includes(search.toLowerCase()) && (filter === "All" || x.status === filter)), [enquiries, search, filter]);
  const updateStatus = async (id, status) => {
    try { const r = await fetch(`https://acceptable-illumination-production-fb25924e.up.railway.app/api/enquiries/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }) }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message || t("statusUpdateFailed")); setEnquiries(prev => prev.map(x => x.id === id ? { ...x, status } : x)); }
    catch (e) { setError(e.message); }
  };
  const deleteEnquiry = async (id) => {
    if (!window.confirm(t("confirmDeleteEnquiry"))) return;
    try { const r = await fetch(`https://acceptable-illumination-production-fb25924e.up.railway.app/api/enquiries/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }); const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.message || t("enquiryDeleteFailed")); setEnquiries(prev => prev.filter(x => x.id !== id)); }
    catch (e) { setError(e.message); }
  };
  const dateLabel = value => value ? new Date(value).toLocaleDateString() : "—";
  return <main className="admin-enquiries">
    <div className="enquiries-header"><div><span>{t("adminPanel")}</span><h1>{t("manageEnquiries")}</h1><p>{t("manageEnquiriesSubtitle")}</p></div><Link to="/admin-dashboard" className="enquiries-back-btn">← {t("dashboard")}</Link></div>
    <div className="enquiry-stats">{[[t("totalEnquiries"), enquiries.length], [t("pending"), enquiries.filter(e => e.status === "Pending").length], [t("contacted"), enquiries.filter(e => e.status === "Contacted").length], [t("completed"), enquiries.filter(e => e.status === "Completed").length]].map(([label, value]) => <div className="enquiry-stat-card" key={label}><span>{label}</span><h2>{value}</h2></div>)}</div>
    <div className="enquiries-content"><div className="enquiries-toolbar"><input type="search" placeholder={t("searchEnquiriesPlaceholder")} value={search} onChange={e => setSearch(e.target.value)} /><select value={filter} onChange={e => setFilter(e.target.value)}><option value="All">{t("allEnquiries")}</option><option value="Pending">{t("pending")}</option><option value="Contacted">{t("contacted")}</option><option value="Completed">{t("completed")}</option></select></div>
      {loading && <p>{t("loadingEnquiries")}</p>}{error && <p role="alert" className="form-error">{error}</p>}
      {!loading && !error && <div className="enquiries-list">{filtered.length ? filtered.map(item => <article className="enquiry-card" key={item.id}>
        <div className="enquiry-card-top"><div><h3>{item.customer_name}</h3><span>{item.property_title || t("generalEnquiry")}</span></div><span className={`enquiry-status ${(item.status || "pending").toLowerCase()}`}>{t((item.status || "Pending").toLowerCase())}</span></div>
        <div className="enquiry-details"><p><strong>{t("phone")}:</strong> {item.phone}</p><p><strong>{t("date")}:</strong> {dateLabel(item.created_at)}</p><p><strong>{t("enquiryType")}:</strong> {item.enquiry_type === "Rent" ? t("rent") : t("sale")}</p>{item.email && <p><strong>{t("email")}:</strong> {item.email}</p>}</div>
        <div className="enquiry-message"><strong>{t("customerMessage")}</strong><p>{item.message || "—"}</p></div>
        <div className="enquiry-card-actions"><select value={item.status} onChange={e => updateStatus(item.id, e.target.value)} aria-label={t("changeStatus")}><option value="Pending">{t("pending")}</option><option value="Contacted">{t("contacted")}</option><option value="Completed">{t("completed")}</option></select><a href={`tel:${item.phone}`} className="enquiry-call-btn">{t("callCustomer")}</a><button type="button" className="enquiry-delete-btn" onClick={() => deleteEnquiry(item.id)}>{t("delete")}</button></div>
      </article>) : <div className="enquiry-empty"><h3>{t("noEnquiriesFound")}</h3><p>{t("tryAnotherSearch")}</p></div>}</div>}
    </div>
  </main>;
};
export default AdminEnquiries;
