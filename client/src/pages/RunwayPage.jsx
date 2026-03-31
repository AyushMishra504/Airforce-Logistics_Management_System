import { useState, useEffect } from "react";
import { fetchData, postData, putData, deleteData } from "../api";

export default function RunwayPage() {
  const [schedules, setSchedules] = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    aircraft_id: "",
    runway_no: "",
    takeoff_time: "",
    landing_time: "",
    operation_type: "Routine",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [rData, aData] = await Promise.all([
        fetchData("/runway"),
        fetchData("/aircraft"),
      ]);
      setSchedules(rData);
      setAircraft(aData);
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
        runway_no: parseInt(form.runway_no),
      };
      if (editing) {
        await putData(`/runway/${editing}`, data);
      } else {
        await postData("/runway", data);
      }
      setShowForm(false);
      setEditing(null);
      resetForm();
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (s) => {
    setForm({
      aircraft_id: s.aircraft_id || "",
      runway_no: s.runway_no || "",
      takeoff_time: s.takeoff_time
        ? new Date(s.takeoff_time).toISOString().slice(0, 16)
        : "",
      landing_time: s.landing_time
        ? new Date(s.landing_time).toISOString().slice(0, 16)
        : "",
      operation_type: s.operation_type || "Routine",
    });
    setEditing(s.schedule_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this schedule?")) return;
    try {
      await deleteData(`/runway/${id}`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setForm({
      aircraft_id: "",
      runway_no: "",
      takeoff_time: "",
      landing_time: "",
      operation_type: "Routine",
    });
  };

  const formatDateTime = (dt) => {
    if (!dt) return "—";
    return new Date(dt).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getOpBadge = (type) => {
    const cls = `badge-${(type || "routine").toLowerCase()}`;
    return <span className={`badge ${cls}`}>{type}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h2>🛬 Runway Schedule</h2>
        <p>Manage takeoff and landing schedules across runways</p>
        <div className="page-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setEditing(null);
              setShowForm(true);
            }}
          >
            + Add Schedule
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <div className="loading">Loading schedules...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Aircraft</th>
                <th>Squadron</th>
                <th>Runway</th>
                <th>Takeoff</th>
                <th>Landing</th>
                <th>Operation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    <div className="empty-state">
                      <div className="icon">🛬</div>
                      <p>No schedules found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                schedules.map((s) => (
                  <tr key={s.schedule_id}>
                    <td>{s.schedule_id}</td>
                    <td>
                      {s.aircraft_model}
                      <br />
                      <small style={{ color: "var(--text-muted)" }}>
                        ID: {s.aircraft_id}
                      </small>
                    </td>
                    <td>{s.squadron_name || "—"}</td>
                    <td>
                      <strong>RWY-{s.runway_no}</strong>
                    </td>
                    <td>{formatDateTime(s.takeoff_time)}</td>
                    <td>{formatDateTime(s.landing_time)}</td>
                    <td>{getOpBadge(s.operation_type)}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(s)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(s.schedule_id)}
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
            <h3>{editing ? "Edit Schedule" : "Add Schedule"}</h3>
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
                    {aircraft
                      .filter((a) => a.status === "Active")
                      .map((a) => (
                        <option key={a.aircraft_id} value={a.aircraft_id}>
                          #{a.aircraft_id} — {a.model}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Runway Number</label>
                  <select
                    value={form.runway_no}
                    onChange={(e) =>
                      setForm({ ...form, runway_no: e.target.value })
                    }
                    required
                  >
                    <option value="">-- Select --</option>
                    <option value="1">Runway 1</option>
                    <option value="2">Runway 2</option>
                    <option value="3">Runway 3</option>
                    <option value="4">Runway 4</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Takeoff Time</label>
                  <input
                    type="datetime-local"
                    value={form.takeoff_time}
                    onChange={(e) =>
                      setForm({ ...form, takeoff_time: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Landing Time</label>
                  <input
                    type="datetime-local"
                    value={form.landing_time}
                    onChange={(e) =>
                      setForm({ ...form, landing_time: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Operation Type</label>
                <select
                  value={form.operation_type}
                  onChange={(e) =>
                    setForm({ ...form, operation_type: e.target.value })
                  }
                >
                  <option value="Routine">Routine</option>
                  <option value="Training">Training</option>
                  <option value="Combat">Combat</option>
                  <option value="Reconnaissance">Reconnaissance</option>
                  <option value="Emergency">Emergency</option>
                </select>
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
                  {editing ? "Update" : "Add Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
