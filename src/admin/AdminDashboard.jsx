
import "./AdminDashboard.css";
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const API = "https://acceptable-illumination-production-fb25924e.up.railway.app/api";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const token = localStorage.getItem("adminToken");
  const admin = JSON.parse(localStorage.getItem("adminData") || "null");

  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("kd-admin-theme") === "dark"
  );

  const [showNotifications, setShowNotifications] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!token) {
      navigate("/admin-login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [propertyResponse, enquiryResponse, customerResponse] =
        await Promise.all([
          fetch(`${API}/properties`),
          fetch(`${API}/enquiries`, { headers }),
          fetch(`${API}/customers`, { headers }).catch(() => null)
        ]);

      const propertyData = await propertyResponse.json();
      const enquiryData = await enquiryResponse.json();

      if (!propertyResponse.ok || !propertyData.success) {
        throw new Error(propertyData.message || "Unable to load properties");
      }

      if (!enquiryResponse.ok || !enquiryData.success) {
        throw new Error(enquiryData.message || "Unable to load enquiries");
      }

      setProperties(propertyData.properties || []);
      setEnquiries(enquiryData.enquiries || []);

      if (customerResponse && customerResponse.ok) {
        const customerData = await customerResponse.json();
        setCustomers(customerData.customers || []);
      } else {
        setCustomers([]);
      }
    } catch (err) {
      setError(err.message || t("backendConnectionFailed"));
    } finally {
      setLoading(false);
    }
  }, [token, navigate, t]);

  useEffect(() => {
    if (!token) {
      navigate("/admin-login");
      return;
    }

    loadDashboard();
  }, [token, navigate, loadDashboard]);

  useEffect(() => {
    localStorage.setItem("kd-admin-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    navigate("/admin-login");
  };

  const rentCount = properties.filter(
    p => p.property_type === "Rent"
  ).length;

  const saleCount = properties.filter(
    p => p.property_type === "Sale"
  ).length;

  const pendingEnquiries = enquiries.filter(
    e => (e.status || "Pending").toLowerCase() === "pending"
  ).length;

  const formatPrice = (price, type) => {
    if (!price || Number(price) === 0) return t("priceRequest");

    return `₹${Number(price).toLocaleString("en-IN")}${
      type === "Rent" ? ` / ${t("month")}` : ""
    }`;
  };

  const formatDate = date => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Monthly enquiry data from actual database records
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const count = enquiries.filter(enquiry => {
      if (!enquiry.created_at) return false;

      const enquiryDate = new Date(enquiry.created_at);

      return (
        enquiryDate.getMonth() === month &&
        enquiryDate.getFullYear() === year
      );
    }).length;

    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      count
    };
  });

  const maxMonthlyCount = Math.max(
    ...monthlyData.map(item => item.count),
    1
  );

  const stats = [
    {
      title: t("totalProperties"),
      value: properties.length,
      icon: "🏠",
      color: "blue"
    },
    {
      title: t("forRent"),
      value: rentCount,
      icon: "🔑",
      color: "green"
    },
    {
      title: t("forSale"),
      value: saleCount,
      icon: "🏡",
      color: "orange"
    },
    {
      title: t("totalEnquiries"),
      value: enquiries.length,
      icon: "📩",
      color: "purple"
    },
    {
      title: "Total Customers",
      value: customers.length,
      icon: "👥",
      color: "cyan"
    },
    {
      title: "Pending Enquiries",
      value: pendingEnquiries,
      icon: "⏳",
      color: "red"
    }
  ];

  const closeMobileMenu = () => setMobileMenu(false);

  return (
    <main className={`admin-dashboard ${darkMode ? "dark-theme" : ""}`}>

      {/* MOBILE HEADER */}
      <div className="admin-mobile-header">
        <button
          type="button"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          <span>{mobileMenu ? "✕" : "☰"}</span>
        </button>

        <strong>KD PROPERTIES</strong>

        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          aria-label="Toggle theme"
        >
          {darkMode ? "☀️" : "🌙"}
        </button>
      </div>

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${collapsed ? "collapsed" : ""} ${
          mobileMenu ? "mobile-open" : ""
        }`}
      >
        <div className="admin-sidebar-logo">
          KD <span>PROPERTIES</span>
        </div>

        <div className="admin-sidebar-profile">
          <div className="sidebar-avatar">👤</div>
          <div className="sidebar-admin-details">
            <strong>{admin?.name || t("administrator")}</strong>
            <small>{t("administrator")}</small>
          </div>
        </div>

        <p className="sidebar-label">{t("mainMenu")}</p>

        <Link
          to="/admin-dashboard"
          className="sidebar-link active"
          onClick={closeMobileMenu}
        >
          <span>📊</span>
          <span className="sidebar-link-text">{t("dashboard")}</span>
        </Link>

        <Link
          to="/admin-properties"
          className="sidebar-link"
          onClick={closeMobileMenu}
        >
          <span>🏠</span>
          <span className="sidebar-link-text">{t("properties")}</span>
        </Link>

        <Link
          to="/admin-add-property"
          className="sidebar-link"
          onClick={closeMobileMenu}
        >
          <span>➕</span>
          <span className="sidebar-link-text">{t("addProperty")}</span>
        </Link>

        <Link
          to="/admin-enquiries"
          className="sidebar-link"
          onClick={closeMobileMenu}
        >
          <span>📩</span>
          <span className="sidebar-link-text">{t("enquiries")}</span>
          {pendingEnquiries > 0 && (
            <span className="sidebar-badge">{pendingEnquiries}</span>
          )}
        </Link>

        <Link
          to="/admin-customers"
          className="sidebar-link"
          onClick={closeMobileMenu}
        >
          <span>👥</span>
          <span className="sidebar-link-text">{t("customers")}</span>
        </Link>

<Link
  to="/admin-settings"
  className="sidebar-link"
  onClick={closeMobileMenu}
>
  <span>⚙️</span>
  <span className="sidebar-link-text">Account Settings</span>
</Link>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-link theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
          >
            <span>{darkMode ? "☀️" : "🌙"}</span>
            <span className="sidebar-link-text">
              {darkMode ? "Light Mode" : "Dark Mode"}
            </span>
          </button>

          <Link to="/" className="sidebar-link" onClick={closeMobileMenu}>
            <span>↩</span>
            <span className="sidebar-link-text">{t("visitWebsite")}</span>
          </Link>

          <button
            type="button"
            className="sidebar-link logout-link"
            onClick={handleLogout}
          >
            <span>🚪</span>
            <span className="sidebar-link-text">{t("logout")}</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="admin-main">

        <header className="admin-topbar">
          <div className="admin-heading">
            <button
              type="button"
              className="sidebar-collapse-button"
              onClick={() => setCollapsed(!collapsed)}
              title="Collapse sidebar"
            >
              {collapsed ? "☰" : "⬅"}
            </button>

            <div>
              <h1>{t("dashboard")}</h1>
              <p>{t("adminWelcome")}</p>
            </div>
          </div>

          <div className="admin-topbar-actions">

            <div className="notification-wrapper">
              <button
                type="button"
                className="notification-button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                🔔
                {pendingEnquiries > 0 && (
                  <span className="notification-count">
                    {pendingEnquiries}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <h3>Notifications</h3>
                  <p>
                    {pendingEnquiries > 0
                      ? `${pendingEnquiries} pending enquiries need attention.`
                      : "No pending enquiries."}
                  </p>
                  <Link
                    to="/admin-enquiries"
                    onClick={() => setShowNotifications(false)}
                  >
                    View Enquiries →
                  </Link>
                </div>
              )}
            </div>

            <div className="admin-profile">
              <span>👤</span>
              <div>
                <strong>{admin?.name || t("administrator")}</strong>
                <small>{admin?.email || t("administrator")}</small>
              </div>
            </div>

            <button
              type="button"
              className="refresh-dashboard"
              onClick={loadDashboard}
              disabled={loading}
            >
              {loading ? "⏳" : "↻"} Refresh
            </button>
          </div>
        </header>

        {loading && (
          <div className="dashboard-message">
            {t("loadingDashboard")}
          </div>
        )}

        {error && (
          <div role="alert" className="dashboard-error">
            {error}
            <button type="button" onClick={loadDashboard}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* STATISTICS */}
            <section className="admin-stats">
              {stats.map(stat => (
                <div className="admin-stat-card" key={stat.title}>
                  <div className={`stat-icon ${stat.color}`}>
                    {stat.icon}
                  </div>

                  <div>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                  </div>
                </div>
              ))}
            </section>

            {/* MONTHLY GRAPH */}
            <section className="admin-content-card monthly-chart-card">
              <div className="admin-section-heading">
                <div>
                  <h2>Monthly Enquiries</h2>
                  <p>Enquiry activity during the last 6 months</p>
                </div>
              </div>

              <div className="monthly-chart">
                {monthlyData.map(item => (
                  <div className="chart-column" key={item.label}>
                    <strong>{item.count}</strong>

                    <div className="chart-bar-area">
                      <div
                        className="chart-bar"
                        style={{
                          height: `${Math.max(
                            (item.count / maxMonthlyCount) * 100,
                            item.count > 0 ? 8 : 2
                          )}%`
                        }}
                      />
                    </div>

                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* RECENT ENQUIRIES */}
            <section className="admin-content-card">
              <div className="admin-section-heading">
                <div>
                  <h2>Recent Enquiries</h2>
                  <p>Latest customer enquiries</p>
                </div>

                <Link to="/admin-enquiries">
                  {t("viewAll")} →
                </Link>
              </div>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Phone</th>
                      <th>Property</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {enquiries.slice(0, 5).map(enquiry => (
                      <tr key={enquiry.id}>
                        <td>{enquiry.customer_name || "-"}</td>
                        <td>{enquiry.phone || "-"}</td>
                        <td>
                          {enquiry.property_title ||
                            enquiry.title ||
                            (enquiry.property_id
                              ? `Property #${enquiry.property_id}`
                              : "General")}
                        </td>
                        <td>{formatDate(enquiry.created_at)}</td>
                        <td>
                          <span
                            className={`enquiry-status ${
                              (enquiry.status || "Pending").toLowerCase()
                            }`}
                          >
                            {enquiry.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {enquiries.length === 0 && (
                      <tr>
                        <td colSpan="5">No enquiries found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* RECENT PROPERTIES */}
            <section className="admin-content-card">
              <div className="admin-section-heading">
                <div>
                  <h2>{t("recentProperties")}</h2>
                  <p>{t("latestPropertyListings")}</p>
                </div>

                <Link to="/admin-properties">
                  {t("viewAll")} →
                </Link>
              </div>

              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t("property")}</th>
                      <th>{t("location")}</th>
                      <th>{t("type")}</th>
                      <th>{t("price")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {properties.slice(0, 5).map(property => (
                      <tr key={property.id}>
                        <td>{property.title}</td>
                        <td>{property.location}</td>
                        <td>
                          <span
                            className={`admin-type ${
                              (property.property_type || "").toLowerCase()
                            }`}
                          >
                            {property.property_type === "Rent"
                              ? t("rent")
                              : t("sale")}
                          </span>
                        </td>
                        <td>
                          {formatPrice(
                            property.price,
                            property.property_type
                          )}
                        </td>
                      </tr>
                    ))}

                    {properties.length === 0 && (
                      <tr>
                        <td colSpan="4">{t("noPropertiesYet")}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="admin-quick-actions">
              <h2>{t("quickActions")}</h2>

              <div className="quick-action-grid">
                <Link to="/admin-add-property">
                  ➕ {t("addNewProperty")}
                </Link>

                <Link to="/admin-enquiries">
                  📩 {t("viewEnquiries")}
                </Link>

                <Link to="/admin-properties">
                  🏠 {t("manageProperties")}
                </Link>

                <Link to="/admin-customers">
                  👥 {t("customers")}
                </Link>
              </div>
            </section>
          </>
        )}
      </section>

      {mobileMenu && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          onClick={closeMobileMenu}
          aria-label="Close menu"
        />
      )}
    </main>
  );
};

export default AdminDashboard;
