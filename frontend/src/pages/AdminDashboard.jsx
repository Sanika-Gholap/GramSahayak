
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";

const API_URL = "http://localhost:8080/api";

const STATUSES = ["SUBMITTED", "IN_PROGRESS", "COMPLETED"];

const DELIVERY_TYPES = [
  { value: "OFFICE_COLLECTION", label: "Office Collection" },
  { value: "PRINTABLE_PDF", label: "Printable PDF" },
];

async function readResponse(response, url) {
  if (response.status === 401 || response.status === 403) {
    window.location.replace("/admin-login");
    throw new Error("Admin session expired or access denied.");
  }

  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";

  if (!response.ok) {
    let message = text || `Request failed (${response.status}).`;

    try {
      const data = JSON.parse(text);
      message = data.error || data.message || message;
    } catch {
      // Preserve the original response text.
    }

    throw new Error(message);
  }

  if (!text.trim()) return null;

  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Invalid JSON response from ${url}.`);
    }
  }

  throw new Error(`Unexpected response from ${url}.`);
}

function getStatusLabel(status) {
  const labels = {
    SUBMITTED: "Submitted",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
  };

  return labels[status] || status || "Unknown";
}

/* Custom status dropdown */
function CustomStatusDropdown({ value, onChange, id }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="gs-custom-status" ref={dropdownRef}>
      <button
        id={id}
        type="button"
        className="gs-custom-status-trigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((previous) => !previous)}
      >
        <span>{getStatusLabel(value)}</span>
        <span
          className={`gs-custom-status-arrow ${
            isOpen ? "gs-custom-status-arrow-open" : ""
          }`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {isOpen && (
        <div
          className="gs-custom-status-menu"
          role="listbox"
          aria-label="Select request status"
        >
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              role="option"
              aria-selected={value === status}
              className={`gs-custom-status-option ${
                value === status ? "gs-custom-status-option-selected" : ""
              }`}
              onClick={() => {
                onChange(status);
                setIsOpen(false);
              }}
            >
              <span>{getStatusLabel(status)}</span>
              {value === status && (
                <span aria-hidden="true">✓</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [documentRequests, setDocumentRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("complaints");
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [selectedDeliveryTypes, setSelectedDeliveryTypes] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [uploadingId, setUploadingId] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const fetchRequests = async () => {
    try {
      const complaintUrl = `${API_URL}/complaints`;
      const documentUrl = `${API_URL}/document-requests`;

      const [complaintResponse, documentResponse] = await Promise.all([
        fetch(complaintUrl, {
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        }),
        fetch(documentUrl, {
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        }),
      ]);

      const complaintData = await readResponse(
        complaintResponse,
        complaintUrl
      );

      const documentData = await readResponse(
        documentResponse,
        documentUrl
      );

      if (!Array.isArray(complaintData) || !Array.isArray(documentData)) {
        throw new Error("Unexpected request data format.");
      }

      setComplaints(complaintData);
      setDocumentRequests(documentData);

      setSelectedStatuses((previous) => {
        const updated = { ...previous };

        complaintData.forEach((item) => {
          updated[`complaint:${item.id}`] = item.status;
        });

        documentData.forEach((item) => {
          updated[`document:${item.id}`] = item.status;
        });

        return updated;
      });

      setSelectedDeliveryTypes((previous) => {
        const updated = { ...previous };

        documentData.forEach((item) => {
          updated[item.id] =
            item.deliveryType || previous[item.id] || "OFFICE_COLLECTION";
        });

        return updated;
      });

      return true;
    } catch (error) {
      console.error("Dashboard loading error:", error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (item, type) => {
    const key = `${type}:${item.id}`;

    const endpoint =
      type === "complaint"
        ? `${API_URL}/complaints/${item.id}/status`
        : `${API_URL}/document-requests/${item.id}/status`;

    const newStatus = selectedStatuses[key] ?? item.status;

    if (!STATUSES.includes(newStatus)) return;

    setSavingKey(key);

    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await readResponse(response, endpoint);

      if (
        !result ||
        String(result.status || "").toUpperCase() !== newStatus
      ) {
        throw new Error("The server did not confirm the status update.");
      }

      await fetchRequests();
    } catch (error) {
      console.error("Status update error:", error);
    } finally {
      setSavingKey("");
    }
  };

  const updateDeliveryType = async (item) => {
    const key = `delivery:${item.id}`;
    const endpoint = `${API_URL}/document-requests/${item.id}/delivery-type`;

    const deliveryType =
      selectedDeliveryTypes[item.id] || "OFFICE_COLLECTION";

    setSavingKey(key);

    try {
      const response = await fetch(endpoint, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ deliveryType }),
      });

      await readResponse(response, endpoint);
      await fetchRequests();
    } catch (error) {
      console.error("Delivery method update error:", error);
    } finally {
      setSavingKey("");
    }
  };

  const uploadDocument = async (item) => {
    const file = selectedFiles[item.id];

    if (!file) {
      console.error("Select a PDF before uploading.");
      return;
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      console.error("Please select a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      console.error("The PDF must be 5 MB or smaller.");
      return;
    }

    setUploadingId(item.id);

    const endpoint = `${API_URL}/document-requests/${item.id}/document`;

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      await readResponse(response, endpoint);

      setSelectedFiles((previous) => {
        const updated = { ...previous };
        delete updated[item.id];
        return updated;
      });

      await fetchRequests();
    } catch (error) {
      console.error("PDF upload error:", error);
    } finally {
      setUploadingId(null);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      const response = await fetch("http://localhost:8080/logout", {
        method: "POST",
        credentials: "include",
        redirect: "manual",
      });

      if (response.type === "opaqueredirect" || response.ok) {
        window.location.replace("/admin-login");
        return;
      }

      console.error("Logout could not be confirmed:", response.status);
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const allRequests = [
    ...complaints.map((item) => ({ ...item, type: "complaint" })),
    ...documentRequests.map((item) => ({ ...item, type: "document" })),
  ];

  const submittedCount = allRequests.filter(
    (item) => item.status === "SUBMITTED"
  ).length;

  const completedCount = allRequests.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const requests =
    activeTab === "complaints" ? complaints : documentRequests;

  const filteredRequests = requests.filter((item) => {
    const searchableText =
      activeTab === "complaints"
        ? [
            item.id,
            item.title,
            item.category,
            item.village,
            item.description,
            item.status,
          ]
        : [
            item.id,
            item.documentType,
            item.applicantName,
            item.village,
            item.purpose,
            item.status,
          ];

    return searchableText.some((value) =>
      String(value ?? "").toLowerCase().includes(search.toLowerCase().trim())
    );
  });

  return (
    <div className="gs-admin">
      <aside className="gs-sidebar">
        <Link to="/" className="gs-brand">
          <span className="gs-brand-icon">G</span>
          <span>
            <strong>GramSahayak</strong>
            <small>Your Village, Our Support</small>
          </span>
        </Link>

        <div className="gs-sidebar-label">WORKSPACE</div>

        <a href="#dashboard" className="gs-side-link gs-side-active">
          <span>▦</span> Dashboard
        </a>

        <button
          type="button"
          className={`gs-side-link ${
            activeTab === "complaints" ? "gs-side-selected" : ""
          }`}
          onClick={() => {
            setActiveTab("complaints");
            setSearch("");
          }}
        >
          <span>⌑</span> Reported Problems
        </button>

        <button
          type="button"
          className={`gs-side-link ${
            activeTab === "documents" ? "gs-side-selected" : ""
          }`}
          onClick={() => {
            setActiveTab("documents");
            setSearch("");
          }}
        >
          <span>▤</span> Document Requests
        </button>

        <div className="gs-sidebar-bottom">
          <p>Better Services</p>
          <p>Stronger Villages</p>
          <Link to="/">← Back to website</Link>
        </div>
      </aside>

      <div className="gs-admin-main" id="dashboard">
        <header className="gs-topbar">
          <div className="gs-topbar-title">Administration</div>

          <div className="gs-admin-account">
            <button
              type="button"
              className="gs-profile-trigger"
              onClick={() => setShowProfile((previous) => !previous)}
              aria-expanded={showProfile}
              aria-label="Toggle administrator profile"
            >
              <span className="gs-avatar">A</span>
              <span>Administrator</span>
              <span aria-hidden="true">▾</span>
            </button>

            <button
              type="button"
              className="gs-logout"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Logout ↗"}
            </button>

            {showProfile && (
              <div className="gs-profile-panel">
                <h3>Admin Profile</h3>

                <p>
                  <strong>Role:</strong> Administrator
                </p>

                <p>
                  <strong>Username:</strong> admin
                </p>

                <p className="gs-profile-note">
                  You are logged in as the GramSahayak administrator.
                </p>

                <button
                  type="button"
                  className="gs-profile-close"
                  onClick={() => setShowProfile(false)}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="gs-dashboard-content">
          <section className="gs-welcome">
            <div className="gs-welcome-symbol">✳</div>
            <div>
              <span className="gs-overline">GRAM PANCHAYAT SERVICES</span>
              <h1>Welcome, Admin</h1>
              <p>
                Manage requests and keep your village services running smoothly.
              </p>
            </div>
          </section>

          {loading ? (
            <div className="gs-loading">Loading requests...</div>
          ) : (
            <>
              <section className="gs-stats">
                <article className="gs-stat-card">
                  <span className="gs-stat-icon">▤</span>
                  <div>
                    <p>Total Requests</p>
                    <strong>{allRequests.length}</strong>
                    <small>All service requests</small>
                  </div>
                </article>

                <article className="gs-stat-card">
                  <span className="gs-stat-icon">⌑</span>
                  <div>
                    <p>Reported Problems</p>
                    <strong>{complaints.length}</strong>
                    <small>Community issues</small>
                  </div>
                </article>

                <article className="gs-stat-card">
                  <span className="gs-stat-icon">▧</span>
                  <div>
                    <p>Document Requests</p>
                    <strong>{documentRequests.length}</strong>
                    <small>Document applications</small>
                  </div>
                </article>

                <article className="gs-stat-card">
                  <span className="gs-stat-icon">✓</span>
                  <div>
                    <p>Completed</p>
                    <strong>{completedCount}</strong>
                    <small>Processed requests</small>
                  </div>
                </article>
              </section>

              <section className="gs-requests-panel">
                <div className="gs-request-toolbar">
                  <div className="gs-tab-group">
                    <button
                      type="button"
                      className={
                        activeTab === "complaints" ? "gs-tab-active" : ""
                      }
                      onClick={() => {
                        setActiveTab("complaints");
                        setSearch("");
                      }}
                    >
                      Reported Problems
                    </button>

                    <button
                      type="button"
                      className={
                        activeTab === "documents" ? "gs-tab-active" : ""
                      }
                      onClick={() => {
                        setActiveTab("documents");
                        setSearch("");
                      }}
                    >
                      Document Requests
                    </button>
                  </div>

                  <input
                    className="gs-search"
                    type="search"
                    placeholder="Search by ID, title, applicant or village..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    aria-label="Search requests"
                  />
                </div>

                <div className="gs-table-scroll">
                  <table className="gs-request-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>
                          {activeTab === "complaints"
                            ? "Problem"
                            : "Document"}
                        </th>
                        <th>
                          {activeTab === "complaints"
                            ? "Category"
                            : "Applicant"}
                        </th>
                        <th>Village</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredRequests.map((item) => {
                        const type =
                          activeTab === "complaints"
                            ? "complaint"
                            : "document";

                        const key = `${type}:${item.id}`;
                        const selectedStatus =
                          selectedStatuses[key] ?? item.status;
                        const isSaving = savingKey === key;

                        return (
                          <tr key={`${type}-${item.id}`}>
                            <td className="gs-id">#{item.id}</td>

                            <td>
                              <div className="gs-item-title">
                                <strong>
                                  {type === "complaint"
                                    ? item.title
                                    : item.documentType}
                                </strong>
                                <small>
                                  {type === "complaint"
                                    ? item.description
                                    : item.purpose}
                                </small>
                              </div>
                            </td>

                            <td>
                              {type === "complaint"
                                ? item.category
                                : item.applicantName}
                            </td>

                            <td>{item.village}</td>

                            <td>
                              <span
                                className={`gs-status gs-status-${String(
                                  item.status || ""
                                ).toLowerCase()}`}
                              >
                                {getStatusLabel(item.status)}
                              </span>
                            </td>

                            <td>
                              <div className="gs-status-action">
                                <CustomStatusDropdown
                                  id={`status-${type}-${item.id}`}
                                  value={selectedStatus}
                                  onChange={(newStatus) =>
                                    setSelectedStatuses((previous) => ({
                                      ...previous,
                                      [key]: newStatus,
                                    }))
                                  }
                                />

                                <button
                                  type="button"
                                  disabled={isSaving}
                                  onClick={() => updateStatus(item, type)}
                                >
                                  {isSaving ? "Saving..." : "Save"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredRequests.length === 0 && (
                        <tr>
                          <td colSpan="6" className="gs-empty">
                            {requests.length === 0
                              ? "No requests found in this section."
                              : "No requests match your search."}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="gs-table-footer">
                  <span>
                    Showing {filteredRequests.length} of {requests.length}{" "}
                    requests
                  </span>
                  <span className="gs-table-footer-note">
                    {submittedCount} awaiting processing
                  </span>
                </div>
              </section>

              {activeTab === "documents" && (
                <section className="gs-document-management">
                  <div className="gs-section-title">
                    <span className="gs-overline">DOCUMENT PROCESSING</span>
                    <h2>Delivery and PDF Management</h2>
                    <p>
                      Select a document request below to manage its delivery
                      method and approved PDF.
                    </p>
                  </div>

                  {filteredRequests.length === 0 ? (
                    <p className="gs-empty-document">
                      No document requests available.
                    </p>
                  ) : (
                    <div className="gs-document-grid">
                      {filteredRequests.map((item) => {
                        const deliveryType =
                          selectedDeliveryTypes[item.id] ||
                          item.deliveryType ||
                          "OFFICE_COLLECTION";

                        const deliveryKey = `delivery:${item.id}`;

                        return (
                          <article
                            className="gs-document-card"
                            key={`document-management-${item.id}`}
                          >
                            <div className="gs-document-card-heading">
                              <div>
                                <small>REQUEST #{item.id}</small>
                                <h3>{item.documentType}</h3>
                                <p>
                                  {item.applicantName} · {item.village}
                                </p>
                              </div>

                              <span
                                className={`gs-status gs-status-${String(
                                  item.status || ""
                                ).toLowerCase()}`}
                              >
                                {getStatusLabel(item.status)}
                              </span>
                            </div>

                            <label htmlFor={`delivery-${item.id}`}>
                              Delivery method
                            </label>

                            <select
                              id={`delivery-${item.id}`}
                              value={deliveryType}
                              onChange={(event) =>
                                setSelectedDeliveryTypes((previous) => ({
                                  ...previous,
                                  [item.id]: event.target.value,
                                }))
                              }
                            >
                              {DELIVERY_TYPES.map((option) => (
                                <option
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              className="gs-secondary-button"
                              disabled={savingKey === deliveryKey}
                              onClick={() => updateDeliveryType(item)}
                            >
                              {savingKey === deliveryKey
                                ? "Saving..."
                                : "Save Delivery Method"}
                            </button>

                            {deliveryType === "PRINTABLE_PDF" ? (
                              <div className="gs-pdf-area">
                                <label htmlFor={`pdf-${item.id}`}>
                                  Approved PDF (maximum 5 MB)
                                </label>

                                <input
                                  id={`pdf-${item.id}`}
                                  type="file"
                                  accept="application/pdf,.pdf"
                                  onChange={(event) =>
                                    setSelectedFiles((previous) => ({
                                      ...previous,
                                      [item.id]:
                                        event.target.files?.[0] || null,
                                    }))
                                  }
                                />

                                <button
                                  type="button"
                                  disabled={uploadingId === item.id}
                                  onClick={() => uploadDocument(item)}
                                >
                                  {uploadingId === item.id
                                    ? "Uploading..."
                                    : item.documentAvailable
                                      ? "Replace PDF"
                                      : "Upload PDF"}
                                </button>

                                {item.documentAvailable && (
                                  <p className="gs-file-name">
                                    PDF uploaded: {item.documentFileName}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="gs-office-note">
                                The signed document will be collected from the
                                Gram Panchayat office once the request is
                                completed.
                              </p>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>

        <footer className="gs-admin-footer">
          <span>GramSahayak</span>
          <span>Connecting people with local services.</span>
        </footer>
      </div>
    </div>
  );
}

export default AdminDashboard;
