import { useEffect, useState } from "react";
import "./AdminSettings.css";

const API = "https://acceptable-illumination-production-fb25924e.up.railway.app/api";

const AdminSettings = () => {
  const token = localStorage.getItem("adminToken");

  const [admin, setAdmin] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    id: "",
    created_at: "",
    profile_image: ""
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/customers/admin/profile`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAdmin(data.admin);
        } else {
          setError(data.message || "Profile load failed");
        }
      })
      .catch(() => setError("Server connection failed"));
  }, [token]);

  const handleProfileChange = (e) => {
    setAdmin({
      ...admin,
      [e.target.name]: e.target.value
    });
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const res = await fetch(`${API}/customers/admin/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: admin.name,
          email: admin.email,
          phone: admin.phone,
          profile_image: admin.profile_image
        })
      });

      const data = await res.json();

      if (data.success) {
        setMessage("Profile updated successfully!");

        const oldData = JSON.parse(
          localStorage.getItem("adminData") || "{}"
        );

        localStorage.setItem(
          "adminData",
          JSON.stringify({
            ...oldData,
            name: admin.name,
            email: admin.email,
            phone: admin.phone
          })
        );
      } else {
        setError(data.message || "Profile update failed");
      }
    } catch {
      setError("Server connection failed");
    }
  };

  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value
    });
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password.newPassword !== password.confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    try {
      const res = await fetch(
        `${API}/customers/admin/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(password)
        }
      );

      const data = await res.json();

      if (data.success) {
        setMessage("Password changed successfully!");
        setPassword({
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
      } else {
        setError(data.message || "Password change failed");
      }
    } catch {
      setError("Server connection failed");
    }
  };

  return (
    <div className="admin-settings-page">
      <div className="settings-heading">
        <h1>Account Settings</h1>
        <p>Manage your admin profile and account security.</p>
      </div>

      {message && <div className="settings-success">{message}</div>}
      {error && <div className="settings-error">{error}</div>}

      <div className="settings-card">
        <h2>Personal Information</h2>

        <form onSubmit={updateProfile}>
          <div className="settings-profile">
            <div className="settings-avatar">
              {admin.profile_image ? (
                <img src={admin.profile_image} alt="Admin profile" />
              ) : (
                "👤"
              )}
            </div>
            <div>
              <h3>{admin.name || "Admin"}</h3>
              <p>{admin.email}</p>
            </div>
          </div>

          <div className="settings-grid">
            <div className="settings-field">
              <label>Full Name</label>
              <input
                name="name"
                value={admin.name || ""}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={admin.email || ""}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>Mobile Number</label>
              <input
                name="phone"
                value={admin.phone || ""}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>Profile Image URL</label>
              <input
                name="profile_image"
                value={admin.profile_image || ""}
                onChange={handleProfileChange}
                placeholder="Paste image URL"
              />
            </div>
          </div>

          <button className="settings-button" type="submit">
            Save Profile
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h2>Change Password</h2>

        <form onSubmit={changePassword}>
          <div className="settings-grid">
            <div className="settings-field">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={password.currentPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>

            <div className="settings-field">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={password.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
              />
            </div>

            <div className="settings-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={password.confirmPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
              />
            </div>
          </div>

          <button className="settings-button" type="submit">
            Update Password
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h2>Account Information</h2>

        <div className="settings-info-grid">
          <div>
            <span>Admin ID</span>
            <strong>{admin.id || "—"}</strong>
          </div>

          <div>
            <span>Role</span>
            <strong>{admin.role || "Admin"}</strong>
          </div>

          <div>
            <span>Account Created</span>
            <strong>
              {admin.created_at
                ? new Date(admin.created_at).toLocaleDateString()
                : "—"}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;