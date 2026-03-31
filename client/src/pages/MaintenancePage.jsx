import { useState, useEffect } from "react";
import { fetchData, postData, putData, deleteData } from "../api";

export default function MaintenancePage() {
  const [records, setRecords] = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    aircraft_id: "",
    date: new Date().toISOString().split("T")[0],
    status: "Pending",
    description: "",
    engineer_id: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [mData, aData, eData] = await Promise.all([
        fetchData("/maintenance"),
        fetchData("/aircraft"),
        fetchData("/personnel/engineers"),
      ]);
      setRecords(mData);
      setAircraft(aData);
      setEngineers(eData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        aircraft_id: parseInt(form.aircraft_id),
        engineer_id: form.engineer_id ? parseInt(form.engineer_id) : null,
      };
      if (editing) {
        await putData(`/maintenance/${editing}`, data);
        setSuccessMsg("Maintenance record updated. Trigger may have updated aircraft status.");
      } else {
        await postData("/maintenance", data);
        setSuccessMsg(
          "✅ Maintenance record created! The database TRIGGER has automatically updated the aircraft status."
        );
      }
      setShowForm(false);
      setEditing(null);
      resetForm();
      loadData();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (r) => {
    setForm({
      aircraft_id: r.aircraft_id || "",
      date: r.date ? new Date(r.date).toISOString().split("T")[0] : "",
      status: r.status,
      description: r.description || "",
      engineer_id: "",
    });
    setEditing(r.maintenance_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this maintenance record?")) return;
    try {
      await deleteData(`/maintenance/${id}`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setForm({
      aircraft_id: "",
      date: new Date().toISOString().split("T")[0],
      status: "Pending",
      description: "",
      engineer_id: "",
    });
  };

  const getStatusBadge = (status) => {
    const cls =
      status === "Completed"
        ? "badge-completed"
        : status === "In Progress"
        ? "badge-in-progress"
        : "badge-pending";
    return <span className={`badge ${cls}`}>{status}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h2>
          🔧 Maintenance Dashboard
          <span className="sql-badge">SQL VIEW</span>
          <span className="sql-badge">TRIGGER</span>
        </h2>
        <p>
          Track aircraft maintenance using the <code>maintenance_summary</code>{" "}
          VIEW. Adding records fires a TRIGGER to update aircraft status.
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
            + Add Maintenance Record
          </button>
        </div>
      </div>

      <div className="trigger-info">
        <strong>⚡ SQL Trigger Active</strong>
        When a maintenance record is inserted/updated: if status is
        "Pending" or "In Progress", the aircraft status is automatically set to
        "Under Maintenance". If "Completed", the aircraft returns to "Active"
        and last_serviced is updated.
      </div>

      {successMsg && <div className="success-msg">{successMsg}</div>}
      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <div className="loading">Loading maintenance records...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Aircraft</th>
                <th>Date</th>
                <th>Status</th>
                <th>Description</th>
                <th>Engineer</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <div className="icon">🔧</div>
                      <p>No maintenance records</p>
                    </div>
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.maintenance_id}>
                    <td>{r.maintenance_id}</td>
                    <td>
                      {r.aircraft_model}
                      <br />
                      <small style={{ color: "var(--text-muted)" }}>
                        ID: {r.aircraft_id}
                      </small>
                    </td>
                    <td>
                      {r.date
                        ? new Date(r.date).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td>{getStatusBadge(r.status)}</td>
                    <td
                      style={{
                        maxWidth: "200px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                      title={r.description}
                    >
                      {r.description || "—"}
                    </td>
                    <td>
                      {r.engineer_name || "—"}
                      {r.engineer_rank && (
                        <>
                          <br />
                          <small style={{ color: "var(--text-muted)" }}>
                            {r.engineer_rank}
                          </small>
                        </>
                      )}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(r)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(r.maintenance_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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
            <h3>
              {editing ? "Edit Maintenance Record" : "Add Maintenance Record"}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Aircraft</label>
                  <select
                    value={form.aircraft_id}
                    onChange={(e) =>
                      setForm({ ...form, aircraft_id: e.target.value })
                    }
                    required
                  >
                    <option value="">-- Select Aircraft --</option>
                    {aircraft.map((a) => (
                      <option key={a.aircraft_id} value={a.aircraft_id}>
                        #{a.aircraft_id} — {a.model}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Assigned Engineer</label>
                  <select
                    value={form.engineer_id}
                    onChange={(e) =>
                      setForm({ ...form, engineer_id: e.target.value })
                    }
                  >
                    <option value="">-- Select --</option>
                    {engineers.map((e) => (
                      <option key={e.personnel_id} value={e.personnel_id}>
                        {e.name} ({e.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the maintenance work..."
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
                  {editing ? "Update" : "Create Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
