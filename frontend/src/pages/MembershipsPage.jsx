import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost, apiPut } from "../api.js";
import { Modal } from "../components/Modal.jsx";

const emptyForm = { user_id: "", club_id: "", role: "", status: "" };

export default function MembershipsPage() {
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [error, setError] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [m, u, c] = await Promise.all([
        apiGet("/memberships"),
        apiGet("/users"),
        apiGet("/clubs"),
      ]);
      setRows(m);
      setUsers(u);
      setClubs(c);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function userLabel(id) {
    const u = users.find((x) => x.user_id === id);
    return u ? `${u.name}` : `User ${id}`;
  }

  function clubLabel(id) {
    const c = clubs.find((x) => x.club_id === id);
    return c ? `${c.name}` : `Club ${id}`;
  }

  function openAdd() {
    setForm(emptyForm);
    setAddOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.membership_id);
    setForm({
      user_id: String(row.user_id),
      club_id: String(row.club_id),
      role: row.role,
      status: row.status ?? "",
    });
    setEditOpen(true);
  }

  function payload() {
    return {
      user_id: Number(form.user_id),
      club_id: Number(form.club_id),
      role: form.role,
      status: form.status || null,
    };
  }

  async function submitAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await apiPost("/memberships", payload());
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
      await apiPut(`/memberships/${editingId}`, payload());
      setEditOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Delete membership #${row.membership_id}?`)) return;
    setError(null);
    try {
      await apiDelete(`/memberships/${row.membership_id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Club memberships</h1>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            Add membership
          </button>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Club</th>
              <th>Role</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.membership_id}>
                <td>{r.user_name ?? userLabel(r.user_id)}</td>
                <td>{r.club_name ?? clubLabel(r.club_id)}</td>
                <td>{r.role}</td>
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

      <Modal title="Add membership" open={addOpen} onClose={() => setAddOpen(false)}>
        <form onSubmit={submitAdd} className="form-grid">
          <label>
            User
            <select
              required
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            >
              <option value="">Select user</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
          <label>
            Club
            <select
              required
              value={form.club_id}
              onChange={(e) => setForm({ ...form, club_id: e.target.value })}
            >
              <option value="">Select club</option>
              {clubs.map((c) => (
                <option key={c.club_id} value={c.club_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Role
            <input
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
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
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </form>
      </Modal>

      <Modal title="Edit membership" open={editOpen} onClose={() => setEditOpen(false)}>
        <form onSubmit={submitEdit} className="form-grid">
          <label>
            User
            <select
              required
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            >
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
          <label>
            Club
            <select
              required
              value={form.club_id}
              onChange={(e) => setForm({ ...form, club_id: e.target.value })}
            >
              {clubs.map((c) => (
                <option key={c.club_id} value={c.club_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Role
            <input
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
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
