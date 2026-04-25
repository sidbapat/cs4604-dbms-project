import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost, apiPut } from "../api.js";
import { Modal } from "../components/Modal.jsx";

const emptyForm = {
  request_id: "",
  reviewer_user_id: "",
  decision: "",
  decision_date: "",
  notes: "",
};

export default function ApprovalsPage() {
  const [rows, setRows] = useState([]);
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [a, fr, u] = await Promise.all([
        apiGet("/approvals"),
        apiGet("/funding-requests"),
        apiGet("/users"),
      ]);
      setRows(a);
      setRequests(fr);
      setUsers(u);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function requestLabel(id) {
    const r = requests.find((x) => x.request_id === id);
    return r ? r.title : `Request ${id}`;
  }

  function userLabel(id) {
    const u = users.find((x) => x.user_id === id);
    return u ? u.name : `User ${id}`;
  }

  function openAdd() {
    setForm(emptyForm);
    setAddOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.approval_id);
    setForm({
      request_id: String(row.request_id),
      reviewer_user_id: String(row.reviewer_user_id),
      decision: row.decision,
      decision_date: row.decision_date,
      notes: row.notes ?? "",
    });
    setEditOpen(true);
  }

  function payload() {
    return {
      request_id: Number(form.request_id),
      reviewer_user_id: Number(form.reviewer_user_id),
      decision: form.decision,
      decision_date: form.decision_date,
      notes: form.notes || null,
    };
  }

  async function submitAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await apiPost("/approvals", payload());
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
      await apiPut(`/approvals/${editingId}`, payload());
      setEditOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Delete approval #${row.approval_id}?`)) return;
    setError(null);
    try {
      await apiDelete(`/approvals/${row.approval_id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Approvals</h1>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            Add approval
          </button>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Reviewer</th>
              <th>Decision</th>
              <th>Date</th>
              <th>Notes</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.approval_id}>
                <td>{r.request_title ?? requestLabel(r.request_id)}</td>
                <td>{r.reviewer_name ?? userLabel(r.reviewer_user_id)}</td>
                <td>{r.decision}</td>
                <td>{r.decision_date}</td>
                <td>{r.notes ?? "—"}</td>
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

      <Modal title="Add approval" open={addOpen} onClose={() => setAddOpen(false)}>
        <form onSubmit={submitAdd} className="form-grid">
          <label>
            Funding request
            <select
              required
              value={form.request_id}
              onChange={(e) => setForm({ ...form, request_id: e.target.value })}
            >
              <option value="">Select request</option>
              {requests.map((req) => (
                <option key={req.request_id} value={req.request_id}>
                  #{req.request_id} — {req.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Reviewer (user)
            <select
              required
              value={form.reviewer_user_id}
              onChange={(e) => setForm({ ...form, reviewer_user_id: e.target.value })}
            >
              <option value="">Select reviewer</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
          <label>
            Decision
            <input
              required
              value={form.decision}
              onChange={(e) => setForm({ ...form, decision: e.target.value })}
            />
          </label>
          <label>
            Decision date
            <input
              type="date"
              required
              value={form.decision_date}
              onChange={(e) => setForm({ ...form, decision_date: e.target.value })}
            />
          </label>
          <label>
            Notes
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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

      <Modal title="Edit approval" open={editOpen} onClose={() => setEditOpen(false)}>
        <form onSubmit={submitEdit} className="form-grid">
          <label>
            Funding request
            <select
              required
              value={form.request_id}
              onChange={(e) => setForm({ ...form, request_id: e.target.value })}
            >
              {requests.map((req) => (
                <option key={req.request_id} value={req.request_id}>
                  #{req.request_id} — {req.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Reviewer (user)
            <select
              required
              value={form.reviewer_user_id}
              onChange={(e) => setForm({ ...form, reviewer_user_id: e.target.value })}
            >
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
          <label>
            Decision
            <input
              required
              value={form.decision}
              onChange={(e) => setForm({ ...form, decision: e.target.value })}
            />
          </label>
          <label>
            Decision date
            <input
              type="date"
              required
              value={form.decision_date}
              onChange={(e) => setForm({ ...form, decision_date: e.target.value })}
            />
          </label>
          <label>
            Notes
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
