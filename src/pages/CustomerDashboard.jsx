
import "./CustomerDashboard.css";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const CustomerDashboard = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(
    JSON.parse(localStorage.getItem("customerData") || "null")
  );

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  // Profile Edit States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [profileForm, setProfileForm] = useState({
    name: customer?.name || "",
    phone: customer?.phone || ""
  });

  useEffect(() => {
    const token = localStorage.getItem("customerToken");

    if (!token) {
      navigate("/customer-login");
      return;
    }

    Promise.all([
      fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/customers/profile", {
        headers: { Authorization: `Bearer ${token}` }
      }).then(async (r) => {
        const d = await r.json();
        if (!r.ok || !d.success) throw new Error(d.message);
        return d.customer;
      }),

      fetch("https://acceptable-illumination-production-fb25924e.up.railway.app/api/enquiries/mine", {
        headers: { Authorization: `Bearer ${token}` }
      }).then(async (r) => {
        const d = await r.json();
        if (!r.ok || !d.success) throw new Error(d.message);
        return d.enquiries || [];
      })
    ])
      .then(([profile, items]) => {
        setCustomer(profile);
        setProfileForm({
          name: profile.name || "",
          phone: profile.phone || ""
        });
        setEnquiries(items);
        localStorage.setItem("customerData", JSON.stringify(profile));
      })
      .catch((e) => {
        setError(e.message || t("backendConnectionFailed"));
      })
      .finally(() => setLoading(false));
  }, [navigate, t]);

  const pending = enquiries.filter(
    (e) => e.status === "Pending"
  ).length;

  const completed = enquiries.filter(
    (e) => e.status === "Completed"
  ).length;

  const handleLogout = () => {
    if (window.confirm(t("confirmLogout"))) {
      localStorage.removeItem("customerToken");
      localStorage.removeItem("customerData");
      navigate("/customer-login");
    }
  };

  const changeSection = (section) => {
    setActiveSection(section);
    setMenuOpen(false);
  };

  // Open Profile Edit
  const handleEditProfile = () => {
    setProfileForm({
      name: customer?.name || "",
      phone: customer?.phone || ""
    });

    setProfileError("");
    setProfileMessage("");
    setIsEditingProfile(true);
  };

  // Cancel Profile Edit
  const handleCancelEdit = () => {
    setProfileForm({
      name: customer?.name || "",
      phone: customer?.phone || ""
    });

    setProfileError("");
    setProfileMessage("");
    setIsEditingProfile(false);
  };

  // Handle Input Changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: name === "phone"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value
    }));
  };

  // Save Updated Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    const cleanName = profileForm.name.trim();
    const cleanPhone = profileForm.phone.trim();

    setProfileError("");
    setProfileMessage("");

    if (cleanName.length < 2 || cleanName.length > 100) {
      setProfileError("Name must be between 2 and 100 characters.");
      return;
    }

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      setProfileError("Enter a valid 10-digit mobile number.");
      return;
    }

    const token = localStorage.getItem("customerToken");

    if (!token) {
      navigate("/customer-login");
      return;
    }

    try {
      setSavingProfile(true);

      const response = await fetch(
        "https://acceptable-illumination-production-fb25924e.up.railway.app/api/customers/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: cleanName,
            phone: cleanPhone
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Profile update failed.");
      }

      setCustomer(data.customer);

      setProfileForm({
        name: data.customer.name,
        phone: data.customer.phone
      });

      localStorage.setItem(
        "customerData",
        JSON.stringify(data.customer)
      );

      setIsEditingProfile(false);
      setProfileMessage("Profile updated successfully!");
    } catch (err) {
      setProfileError(err.message || "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  // Profile Section
  const renderProfile = () => (
    <section className="customer-profile-card">
      <div className="customer-profile-heading">
        <h2>{t("myProfile")}</h2>
        <span>👤</span>
      </div>

      <div className="customer-profile-avatar">
        {customer?.name?.charAt(0) || "?"}
      </div>

      <h3>{customer?.name}</h3>

      <p className="customer-profile-label">
        {t("kdPropertiesCustomer")}
      </p>

      {profileMessage && (
        <p className="profile-success-message" role="status">
          {profileMessage}
        </p>
      )}

      {profileError && (
        <p className="profile-error-message" role="alert">
          {profileError}
        </p>
      )}

      {!isEditingProfile ? (
        <>
          <div className="customer-profile-details">
            <div>
              <span>{t("emailAddress")}</span>
              <p>{customer?.email || "—"}</p>
            </div>

            <div>
              <span>{t("mobileNumber")}</span>
              <p>{customer?.phone || "—"}</p>
            </div>
          </div>

          <div className="customer-profile-actions">
            <button
              type="button"
              className="customer-edit-profile-btn"
              onClick={handleEditProfile}
            >
              ✏️ Edit Profile
            </button>

            <Link to="/contact" className="customer-profile-contact">
              {t("contactUs")}
            </Link>
          </div>
        </>
      ) : (
        <form
          className="customer-profile-edit-form"
          onSubmit={handleSaveProfile}
        >
          <div className="profile-form-group">
            <label htmlFor="profileName">Full Name</label>
            <input
              id="profileName"
              type="text"
              name="name"
              value={profileForm.name}
              onChange={handleProfileChange}
              placeholder="Enter your name"
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="profile-form-group">
            <label htmlFor="profileEmail">Email Address</label>
            <input
              id="profileEmail"
              type="email"
              value={customer?.email || ""}
              readOnly
              disabled
            />
            <small>Email address cannot be changed.</small>
          </div>

          <div className="profile-form-group">
            <label htmlFor="profilePhone">Mobile Number</label>
            <input
              id="profilePhone"
              type="tel"
              name="phone"
              value={profileForm.phone}
              onChange={handleProfileChange}
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              required
            />
          </div>

          <div className="profile-edit-buttons">
            <button
              type="submit"
              className="profile-save-btn"
              disabled={savingProfile}
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="profile-cancel-btn"
              onClick={handleCancelEdit}
              disabled={savingProfile}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );

  // Customer Enquiries
  const renderEnquiries = () => (
    <section className="my-enquiries-section">
      <div className="my-enquiries-header">
        <div>
          <h2>{t("myEnquiries")}</h2>
          <p>{t("trackEnquiries")}</p>
        </div>

        <Link to="/properties" className="browse-properties-btn">
          + {t("browseProperties")}
        </Link>
      </div>

      <div className="my-enquiries-list">
        {enquiries.length ? (
          enquiries.map((item) => (
            <article className="my-enquiry-card" key={item.id}>
              <div className="my-enquiry-top">
                <div>
                  <h3>
                    {item.property_title || t("generalEnquiry")}
                  </h3>

                  <span>
                    {item.category || ""} •{" "}
                    {item.property_type || item.enquiry_type}
                  </span>
                </div>

                <span
                  className={`my-enquiry-status ${
                    (item.status || "Pending").toLowerCase()
                  }`}
                >
                  {t((item.status || "Pending").toLowerCase())}
                </span>
              </div>

              <p className="my-enquiry-message">
                {item.message || "—"}
              </p>

              <div className="my-enquiry-footer">
                <span>
                  {t("enquiryDate")}:{" "}
                  {item.created_at
                    ? new Date(item.created_at).toLocaleDateString()
                    : "—"}
                </span>

                <Link to="/properties">
                  {t("viewProperties")}
                </Link>
              </div>
            </article>
          ))
        ) : (
          <div className="no-customer-enquiries">
            <h3>{t("noEnquiriesYet")}</h3>
            <p>{t("browseFirstEnquiry")}</p>

            <Link to="/properties">
              {t("exploreProperties")}
            </Link>
          </div>
        )}
      </div>
    </section>
  );

  return (
    <main className="customer-dashboard">

      <button
        type="button"
        className="customer-mobile-menu-btn"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      {menuOpen && (
        <div
          className="customer-sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside className={`customer-sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="customer-sidebar-brand">
          <span>🏡</span>
          <div>
            <h2>KD PROPERTIES</h2>
            <p>{t("myAccount")}</p>
          </div>
        </div>

        <div className="customer-sidebar-user">
          <div className="customer-sidebar-avatar">
            {customer?.name?.charAt(0) || "?"}
          </div>

          <div>
            <h3>{customer?.name || "Customer"}</h3>
            <p>{t("kdPropertiesCustomer")}</p>
          </div>
        </div>

        <p className="customer-sidebar-label">MENU</p>

        <nav className="customer-sidebar-nav">
          <button
            className={activeSection === "dashboard" ? "active" : ""}
            onClick={() => changeSection("dashboard")}
          >
            <span>▦</span> Dashboard
          </button>

          <button
            className={activeSection === "profile" ? "active" : ""}
            onClick={() => changeSection("profile")}
          >
            <span>👤</span> {t("myProfile")}
          </button>

          <button
            className={activeSection === "enquiries" ? "active" : ""}
            onClick={() => changeSection("enquiries")}
          >
            <span>📋</span> {t("myEnquiries")}
            <small>{enquiries.length}</small>
          </button>

          <Link to="/properties" onClick={() => setMenuOpen(false)}>
            <span>🏘️</span> {t("browseProperties")}
          </Link>

          <Link to="/contact" onClick={() => setMenuOpen(false)}>
            <span>☎️</span> {t("contactUs")}
          </Link>
        </nav>

        <div className="customer-sidebar-bottom">
          <button onClick={handleLogout}>
            <span>↪</span> {t("logout")}
          </button>
        </div>
      </aside>

      <div className="customer-dashboard-main">

        <section className="customer-welcome">
          <div>
            <span>{t("myAccount")}</span>
            <h1>
              {t("welcome")}, {customer?.name || ""}!
            </h1>
            <p>{t("customerDashboardIntro")}</p>
          </div>
        </section>

        {loading && <p>{t("loadingDashboard")}</p>}

        {error && (
          <p role="alert" className="form-error">{error}</p>
        )}

        {!loading && !error && (
          <>
            {activeSection === "dashboard" && (
              <>
                <section className="customer-dashboard-stats">
                  <div className="customer-dashboard-stat">
                    <div className="customer-stat-icon">📋</div>
                    <div>
                      <p>{t("totalEnquiries")}</p>
                      <h2>{enquiries.length}</h2>
                    </div>
                  </div>

                  <div className="customer-dashboard-stat">
                    <div className="customer-stat-icon pending-icon">⏳</div>
                    <div>
                      <p>{t("pendingEnquiries")}</p>
                      <h2>{pending}</h2>
                    </div>
                  </div>

                  <div className="customer-dashboard-stat">
                    <div className="customer-stat-icon completed-icon">✓</div>
                    <div>
                      <p>{t("completedEnquiries")}</p>
                      <h2>{completed}</h2>
                    </div>
                  </div>
                </section>

                <div className="customer-dashboard-layout">
                  {renderProfile()}
                  {renderEnquiries()}
                </div>

                <section className="customer-quick-action">
                  <div>
                    <h2>{t("lookingForProperty")}</h2>
                    <p>{t("propertyTypesInShrigonda")}</p>
                  </div>

                  <Link to="/properties">
                    {t("exploreProperties")} →
                  </Link>
                </section>
              </>
            )}

            {activeSection === "profile" && (
              <div className="customer-single-section">
                {renderProfile()}
              </div>
            )}

            {activeSection === "enquiries" && (
              <div className="customer-single-section">
                {renderEnquiries()}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};

export default CustomerDashboard;
