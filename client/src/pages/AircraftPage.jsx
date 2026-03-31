import { useState, useEffect } from "react";
import { fetchData, postData, putData, deleteData } from "../api";

export default function AircraftPage() {
  const [aircraft, setAircraft] = useState([]);
  const [squadrons, setSquadrons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewMode, setViewMode] = useState("all"); // all | active | needs-maintenance
  const [form, setForm] = useState({
    model: "",
    status: "Active",
    squadron_id: "",
    last_serviced: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      let endpoint = "/aircraft";
      if (viewMode === "active") endpoint = "/aircraft/active";
      else if (viewMode === "needs-maintenance")
        endpoint = "/aircraft/needs-maintenance";

      const [aircraftData, squadronData] = await Promise.all([
        fetchData(endpoint),
        fetchData("/squadrons"),
      ]);
      setAircraft(aircraftData);
      setSquadrons(squadronData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [viewMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        squadron_id: form.squadron_id ? parseInt(form.squadron_id) : null,
        last_serviced: form.last_serviced || null,
      };
      if (editing) {
        await putData(`/aircraft/${editing}`, data);
      } else {
        await postData("/aircraft", data);
      }
      setShowForm(false);
      setEditing(null);
      resetForm();
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (a) => {
    setForm({
      model: a.model,
      status: a.status,
      squadron_id: a.squadron_id || "",
      last_serviced: a.last_serviced
        ? new Date(a.last_serviced).toISOString().split("T")[0]
        : "",
    });
    setEditing(a.aircraft_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this aircraft?")) return;
    try {
      await deleteData(`/aircraft/${id}`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setForm({ model: "", status: "Active", squadron_id: "", last_serviced: "" });
  };

  const getStatusBadge = (status) => {
    const cls =
      status === "Active"
        ? "badge-active"
        : status === "Under Maintenance"
        ? "badge-maintenance"
        : status === "Grounded"
        ? "badge-grounded"
        : "badge-retired";
    return <span className={`badge ${cls}`}>{status}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h2>
          ✈️ Aircraft Management
          {viewMode === "active" && (
            <span className="sql-badge">SQL VIEW</span>
          )}
          {viewMode === "needs-maintenance" && (
            <span className="sql-badge">LEFT JOIN</span>
          )}
        </h2>
        <p>
          {viewMode === "all" && "Manage all aircraft in the fleet"}
          {viewMode === "active" &&
            "Showing active aircraft using active_aircraft VIEW"}
          {viewMode === "needs-maintenance" &&
            "Aircraft with pending/in-progress maintenance (complex LEFT JOIN query)"}
        </p>
        <div className="page-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setEditing(null);
              setShowForm(true);
            }}
          >
            + Add Aircraft
          </button>
          <button
            className={`btn btn-secondary ${viewMode === "all" ? "active" : ""}`}
            onClick={() => setViewMode("all")}
          >
            All Aircraft
          </button>
          <button
            className={`btn btn-secondary ${
              viewMode === "active" ? "active" : ""
            }`}
            onClick={() => setViewMode("active")}
          >
            🟢 Active
          </button>
          <button
            className={`btn btn-secondary ${
              viewMode === "needs-maintenance" ? "active" : ""
            }`}
            onClick={() => setViewMode("needs-maintenance")}
          >
            🔧 Needs Maintenance
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <div className="loading">Loading aircraft data...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Model</th>
                <th>Status</th>
                <th>Squadron</th>
                {viewMode !== "active" && <th>Last Serviced</th>}
                {viewMode === "all" && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {aircraft.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state">
                      <div className="icon">✈️</div>
                      <p>No aircraft found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                aircraft.map((a) => (
                  <tr key={a.aircraft_id}>
                    <td>{a.aircraft_id}</td>
                    <td>{a.model}</td>
                    <td>{getStatusBadge(a.status)}</td>
                    <td>{a.squadron_name || "—"}</td>
                    {viewMode !== "active" && (
                      <td>
                        {a.last_serviced
                          ? new Date(a.last_serviced).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                    )}
                    {viewMode === "all" && (
                      <td>
                        <div className="actions-cell">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(a)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(a.aircraft_id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? "Edit Aircraft" : "Add Aircraft"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Model</label>
                <input
                  type="text"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                  placeholder="e.g. Sukhoi Su-30MKI"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                    <option value="Grounded">Grounded</option>
                    <option value="Retired">Retired</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Squadron</label>
                  <select
                    value={form.squadron_id}
                    onChange={(e) =>
                      setForm({ ...form, squadron_id: e.target.value })
                    }
                  >
                    <option value="">-- None --</option>
                    {squadrons.map((s) => (
                      <option key={s.squadron_id} value={s.squadron_id}>
                        {s.squadron_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Last Serviced</label>
                <input
                  type="date"
                  value={form.last_serviced}
                  onChange={(e) =>
                    setForm({ ...form, last_serviced: e.target.value })
                  }
                />
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editing ? "Update" : "Add Aircraft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
