import "./AdminCustomers.css";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LangContext";

const API = "https://acceptable-illumination-production-fb25924e.up.railway.app/api";

const AdminCustomers = () => {
  const { t } = useLanguage();
  const token = localStorage.getItem("adminToken");

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [customerEnquiries, setCustomerEnquiries] = useState([]);
  const [showEnquiries, setShowEnquiries] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${API}/customers`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Customers load failed");
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filtered = useMemo(
    () =>
      customers.filter((customer) =>
        `${customer.name} ${customer.email} ${customer.phone}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [customers, search]
  );

  const updateCustomer = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API}/customers/${editingCustomer.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: editingCustomer.name,
            email: editingCustomer.email,
            phone: editingCustomer.phone
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Customer update failed");
      }

      setCustomers((prev) =>
        prev.map((customer) =>
          customer.id === editingCustomer.id
            ? { ...customer, ...editingCustomer }
            : customer
        )
      );

      setSelectedCustomer((prev) =>
        prev?.id === editingCustomer.id
          ? { ...prev, ...editingCustomer }
          : prev
      );

      setEditingCustomer(null);
      setSuccess("Customer updated successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleStatus = async (customer) => {
    const newStatus =
      customer.account_status === "inactive" ? "active" : "inactive";

    try {
      const response = await fetch(
        `${API}/customers/${customer.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ account_status: newStatus })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Status update failed");
      }

      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id
            ? { ...c, account_status: newStatus }
            : c
        )
      );

      setSuccess(`Customer account ${newStatus} successfully!`);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteCustomer = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this customer?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/customers/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Customer delete failed");
      }

      setCustomers((prev) => prev.filter((c) => c.id !== id));

      if (selectedCustomer?.id === id) {
        setSelectedCustomer(null);
      }

      setSuccess("Customer deleted successfully. Enquiry records are preserved.");
    } catch (err) {
      setError(err.message);
    }
  };

  const viewEnquiries = async (customer) => {
    setError("");
    setCustomerEnquiries([]);
    setSelectedCustomer(customer);
    setShowEnquiries(true);

    try {
      const response = await fetch(
        `${API}/customers/${customer.id}/enquiries`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Enquiries load failed");
      }

      setCustomerEnquiries(data.enquiries || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const totalEnquiries = customers.reduce(
    (sum, customer) => sum + Number(customer.enquiries || 0),
    0
  );

  return (
    <main className="admin-customers">
      <div className="customers-header">
        <div>
          <span>{t("adminPanel")}</span>
          <h1>{t("manageCustomers")}</h1>
          <p>{t("manageCustomersSubtitle")}</p>
        </div>

        <Link to="/admin-dashboard" className="customers-back-btn">
          ← {t("dashboard")}
        </Link>
      </div>

      {success && <p className="customer-success">{success}</p>}
      {error && <p className="form-error">{error}</p>}

      <div className="customers-stats">
        <div className="customer-stat-card">
          <span>{t("totalCustomers")}</span>
          <h2>{customers.length}</h2>
        </div>

        <div className="customer-stat-card">
          <span>Active Customers</span>
          <h2>
            {customers.filter((c) => c.account_status !== "inactive").length}
          </h2>
        </div>

        <div className="customer-stat-card">
          <span>{t("totalEnquiries")}</span>
          <h2>{totalEnquiries}</h2>
        </div>
      </div>

      <section className="customers-content">
        <div className="customers-toolbar">
          <div>
            <h2>{t("customerList")}</h2>
            <p>{t("registeredCustomersText")}</p>
          </div>

          <input
            type="search"
            placeholder={t("searchCustomersPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading && <p>Loading customers...</p>}

        {!loading && (
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Enquiries</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.length ? (
                  filtered.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-name-cell">
                          <div className="customer-avatar">
                            {customer.name?.charAt(0)}
                          </div>
                          <div>
                            <strong>{customer.name}</strong>
                            <small>{customer.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{customer.phone}</td>
                      <td>
                        <span className="customer-enquiry-count">
                          {customer.enquiries || 0}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`customer-status ${
                            customer.account_status === "inactive"
                              ? "inactive"
                              : "active"
                          }`}
                        >
                          {customer.account_status || "active"}
                        </span>
                      </td>

                      <td>
                        <div className="customer-actions">
                          <button
                            className="customer-view-btn"
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setShowEnquiries(false);
                            }}
                          >
                            View
                          </button>

                          <button
                            className="customer-edit-btn"
                            onClick={() => setEditingCustomer({ ...customer })}
                          >
                            Edit
                          </button>

                          <button
                            className="customer-status-btn"
                            onClick={() => toggleStatus(customer)}
                          >
                            {customer.account_status === "inactive"
                              ? "Activate"
                              : "Deactivate"}
                          </button>

                          <button
                            className="customer-delete-btn"
                            onClick={() => deleteCustomer(customer.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="customer-no-data">
                      {t("noCustomersFound")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedCustomer && !showEnquiries && (
        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="customer-modal-close"
              onClick={() => setSelectedCustomer(null)}
            >
              ×
            </button>

            <h2>Customer Details</h2>

            <div className="customer-modal-avatar">
              {selectedCustomer.name?.charAt(0)}
            </div>

            <div className="customer-modal-details">
              <p><strong>Name:</strong> {selectedCustomer.name}</p>
              <p><strong>Email:</strong> {selectedCustomer.email}</p>
              <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
              <p><strong>Status:</strong> {selectedCustomer.account_status || "active"}</p>
              <p>
                <strong>Registration Date:</strong>{" "}
                {selectedCustomer.created_at
                  ? new Date(selectedCustomer.created_at).toLocaleDateString()
                  : "—"}
              </p>
              <p>
                <strong>Total Enquiries:</strong>{" "}
                {selectedCustomer.enquiries || 0}
              </p>
            </div>

            <button
              className="customer-view-btn"
              onClick={() => viewEnquiries(selectedCustomer)}
            >
              View Enquiries
            </button>

            <a
              href={`tel:${selectedCustomer.phone}`}
              className="customer-modal-call"
            >
              Call Customer
            </a>
          </div>
        </div>
      )}

      {editingCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => setEditingCustomer(null)}
        >
          <form
            className="customer-modal customer-edit-form"
            onSubmit={updateCustomer}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="customer-modal-close"
              onClick={() => setEditingCustomer(null)}
            >
              ×
            </button>

            <h2>Edit Customer</h2>

            <label>Name</label>
            <input
              required
              value={editingCustomer.name || ""}
              onChange={(e) =>
                setEditingCustomer({
                  ...editingCustomer,
                  name: e.target.value
                })
              }
            />

            <label>Email</label>
            <input
              type="email"
              required
              value={editingCustomer.email || ""}
              onChange={(e) =>
                setEditingCustomer({
                  ...editingCustomer,
                  email: e.target.value
                })
              }
            />

            <label>Mobile</label>
            <input
              required
              value={editingCustomer.phone || ""}
              onChange={(e) =>
                setEditingCustomer({
                  ...editingCustomer,
                  phone: e.target.value
                })
              }
            />

            <button type="submit" className="customer-view-btn">
              Save Changes
            </button>
          </form>
        </div>
      )}

      {showEnquiries && selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => {
            setShowEnquiries(false);
            setSelectedCustomer(null);
          }}
        >
          <div
            className="customer-modal customer-enquiries-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="customer-modal-close"
              onClick={() => {
                setShowEnquiries(false);
                setSelectedCustomer(null);
              }}
            >
              ×
            </button>

            <h2>{selectedCustomer.name}'s Enquiries</h2>

            {customerEnquiries.length ? (
              customerEnquiries.map((enquiry) => (
                <div className="customer-enquiry-item" key={enquiry.id}>
                  <h3>{enquiry.property_title || "Property Enquiry"}</h3>
                  <p><strong>Type:</strong> {enquiry.enquiry_type}</p>
                  <p><strong>Message:</strong> {enquiry.message}</p>
                  <p><strong>Status:</strong> {enquiry.status}</p>
                  <small>
                    {enquiry.created_at
                      ? new Date(enquiry.created_at).toLocaleString()
                      : ""}
                  </small>
                </div>
              ))
            ) : (
              <p>No enquiries found for this customer.</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default AdminCustomers;