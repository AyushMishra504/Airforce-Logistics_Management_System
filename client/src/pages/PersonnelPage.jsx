import { useState, useEffect } from "react";
import { fetchData, postData, putData, deleteData } from "../api";

export default function PersonnelPage() {
  const [personnel, setPersonnel] = useState([]);
  const [squadrons, setSquadrons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    rank: "",
    role: "",
    squadron_id: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [pData, sData] = await Promise.all([
        fetchData("/personnel"),
        fetchData("/squadrons"),
      ]);
      setPersonnel(pData);
      setSquadrons(sData);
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
        squadron_id: form.squadron_id ? parseInt(form.squadron_id) : null,
      };
      if (editing) {
        await putData(`/personnel/${editing}`, data);
      } else {
        await postData("/personnel", data);
      }
      setShowForm(false);
      setEditing(null);
      resetForm();
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (p) => {
    setForm({
      name: p.name,
      rank: p.rank,
      role: p.role,
      squadron_id: p.squadron_id || "",
    });
    setEditing(p.personnel_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this personnel record?")) return;
    try {
      await deleteData(`/personnel/${id}`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setForm({ name: "", rank: "", role: "", squadron_id: "" });
  };

  const IAF_RANKS = [
    "Marshal of the Air Force",
    "Air Chief Marshal",
    "Air Marshal",
    "Air Vice Marshal",
    "Air Commodore",
    "Group Captain",
    "Wing Commander",
    "Squadron Leader",
    "Flight Lieutenant",
    "Flying Officer",
    "Pilot Officer",
    "Master Warrant Officer",
    "Warrant Officer",
    "Junior Warrant Officer",
    "Sergeant",
    "Corporal",
    "Leading Aircraftman",
    "Aircraftman",
  ];

  const ROLES = [
    "Commanding Officer",
    "Base Commander",
    "Pilot",
    "Navigation Officer",
    "Maintenance Officer",
    "Aircraft Technician",
    "Avionics Technician",
    "Maintenance Engineer",
    "Ground Crew",
    "Air Traffic Controller",
    "Intelligence Officer",
    "Weapons Systems Officer",
  ];

  return (
    <div>
      <div className="page-header">
        <h2>👨‍✈️ Personnel Management</h2>
        <p>Manage Indian Air Force personnel and their assignments</p>
        <div className="page-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setEditing(null);
              setShowForm(true);
            }}
          >
            + Add Personnel
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <div className="loading">Loading personnel data...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Rank</th>
                <th>Role</th>
                <th>Squadron</th>
                <th>Base</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {personnel.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <div className="icon">👨‍✈️</div>
                      <p>No personnel records found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                personnel.map((p) => (
                  <tr key={p.personnel_id}>
                    <td>{p.personnel_id}</td>
                    <td>{p.name}</td>
                    <td>{p.rank}</td>
                    <td>{p.role}</td>
                    <td>{p.squadron_name || "—"}</td>
                    <td>{p.base_location || "—"}</td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(p.personnel_id)}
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
            <h3>{editing ? "Edit Personnel" : "Add Personnel"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Wg Cdr Rajesh Sharma"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Rank</label>
                  <select
                    value={form.rank}
                    onChange={(e) => setForm({ ...form, rank: e.target.value })}
                    required
                  >
                    <option value="">-- Select Rank --</option>
                    {IAF_RANKS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    required
                  >
                    <option value="">-- Select Role --</option>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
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
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editing ? "Update" : "Add Personnel"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
