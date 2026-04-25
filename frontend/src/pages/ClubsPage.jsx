import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost, apiPut } from "../api.js";
import { Modal } from "../components/Modal.jsx";

const emptyForm = { name: "", status: "" };

export default function ClubsPage() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await apiGet("/clubs");
      setRows(data);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openAdd() {
    setForm(emptyForm);
    setAddOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.club_id);
    setForm({ name: row.name, status: row.status ?? "" });
    setEditOpen(true);
  }

  async function submitAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await apiPost("/clubs", {
        name: form.name,
        status: form.status || null,
      });
      setAddOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitEdit(e) {
    e.preventDefault();
    setError(null);
    try {
      await apiPut(`/clubs/${editingId}`, {
        name: form.name,
        status: form.status || null,
      });
      setEditOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Delete club "${row.name}"?`)) return;
    setError(null);
    try {
      await apiDelete(`/clubs/${row.club_id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Clubs</h1>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            Add club
          </button>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.club_id}>
                <td>{r.name}</td>
                <td>{r.status ?? "—"}</td>
                <td>
                  <button type="button" className="btn btn-ghost btn-small" onClick={() => openEdit(r)}>
                    Edit
                  </button>{" "}
                  <button
                    type="button"
                    className="btn btn-danger btn-small"
                    onClick={() => handleDelete(r)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title="Add club" open={addOpen} onClose={() => setAddOpen(false)}>
        <form onSubmit={submitAdd} className="form-grid">
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Status
            <input
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              placeholder="e.g. active"
            />
          </label>
          <div className="form-actions">
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal title="Edit club" open={editOpen} onClose={() => setEditOpen(false)}>
        <form onSubmit={submitEdit} className="form-grid">
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Status
            <input
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            />
          </label>
          <div className="form-actions">
            <button type="button" className="btn" onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
