import { useState, useEffect } from "react";
import { fetchData, postData, putData, deleteData } from "../api";

export default function SquadronPage() {
  const [squadrons, setSquadrons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    squadron_name: "",
    base_location: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchData("/squadrons");
      setSquadrons(data);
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
      if (editing) {
        await putData(`/squadrons/${editing}`, form);
      } else {
        await postData("/squadrons", form);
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
      squadron_name: s.squadron_name,
      base_location: s.base_location,
    });
    setEditing(s.squadron_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this squadron? Aircraft and personnel will be unassigned.")) return;
    try {
      await deleteData(`/squadrons/${id}`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setForm({ squadron_name: "", base_location: "" });
  };

  return (
    <div>
      <div className="page-header">
        <h2>🛡️ Squadron Management</h2>
        <p>View and manage IAF squadrons and their base locations</p>
        <div className="page-actions">
          <button
            className="btn btn-primary"
            onClick={() => {
              resetForm();
              setEditing(null);
              setShowForm(true);
            }}
          >
            + Add Squadron
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <div className="loading">Loading squadrons...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Squadron Name</th>
                <th>Base Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {squadrons.length === 0 ? (
                <tr>
                  <td colSpan="4">
                    <div className="empty-state">
                      <div className="icon">🛡️</div>
                      <p>No squadrons found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                squadrons.map((s) => (
                  <tr key={s.squadron_id}>
                    <td>{s.squadron_id}</td>
                    <td>{s.squadron_name}</td>
                    <td>{s.base_location}</td>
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
                          onClick={() => handleDelete(s.squadron_id)}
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
            <h3>{editing ? "Edit Squadron" : "Add Squadron"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Squadron Name</label>
                <input
                  type="text"
                  value={form.squadron_name}
                  onChange={(e) =>
                    setForm({ ...form, squadron_name: e.target.value })
                  }
                  placeholder='e.g. No. 21 Squadron "Ankush"'
                  required
                />
              </div>
              <div className="form-group">
                <label>Base Location</label>
                <input
                  type="text"
                  value={form.base_location}
                  onChange={(e) =>
                    setForm({ ...form, base_location: e.target.value })
                  }
                  placeholder="e.g. AFS Ambala, Haryana"
                  required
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
                  {editing ? "Update" : "Add Squadron"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
