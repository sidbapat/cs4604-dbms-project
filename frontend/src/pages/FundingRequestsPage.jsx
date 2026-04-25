import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost, apiPut } from "../api.js";
import { Modal } from "../components/Modal.jsx";

const emptyForm = {
  membership_id: "",
  category_id: "",
  title: "",
  amount_requested: "",
  date_submitted: "",
  status: "",
};

export default function FundingRequestsPage() {
  const [rows, setRows] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [fr, m, cat] = await Promise.all([
        apiGet("/funding-requests"),
        apiGet("/memberships"),
        apiGet("/categories"),
      ]);
      setRows(fr);
      setMemberships(m);
      setCategories(cat);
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
    setEditingId(row.request_id);
    setForm({
      membership_id: String(row.membership_id),
      category_id: String(row.category_id),
      title: row.title,
      amount_requested: String(row.amount_requested),
      date_submitted: row.date_submitted,
      status: row.status,
    });
    setEditOpen(true);
  }

  function payload() {
    return {
      membership_id: Number(form.membership_id),
      category_id: Number(form.category_id),
      title: form.title,
      amount_requested: Number(form.amount_requested),
      date_submitted: form.date_submitted,
      status: form.status,
    };
  }

  async function submitAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await apiPost("/funding-requests", payload());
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
      await apiPut(`/funding-requests/${editingId}`, payload());
      setEditOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Delete funding request #${row.request_id}?`)) return;
    setError(null);
    try {
      await apiDelete(`/funding-requests/${row.request_id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Funding requests</h1>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            Add request
          </button>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Club</th>
              <th>Category</th>
              <th>Title</th>
              <th>Amount</th>
              <th>Submitted</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.request_id}>
                <td>{r.user_name ?? `User ${r.user_id}`}</td>
                <td>{r.club_name ?? `Club ${r.club_id}`}</td>
                <td>{r.category_name ?? categories.find((c) => c.category_id === r.category_id)?.category_name}</td>
                <td>{r.title}</td>
                <td>{Number(r.amount_requested).toFixed(2)}</td>
                <td>{r.date_submitted}</td>
                <td>{r.status}</td>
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

      <Modal title="Add funding request" open={addOpen} onClose={() => setAddOpen(false)}>
        <form onSubmit={submitAdd} className="form-grid">
          <label>
            Membership
            <select
              required
              value={form.membership_id}
              onChange={(e) => setForm({ ...form, membership_id: e.target.value })}
            >
              <option value="">Select membership</option>
              {memberships.map((m) => (
                <option key={m.membership_id} value={m.membership_id}>
                  {m.user_name} - {m.club_name} ({m.role})
                </option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select
              required
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Amount requested
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.amount_requested}
              onChange={(e) => setForm({ ...form, amount_requested: e.target.value })}
            />
          </label>
          <label>
            Date submitted
            <input
              type="date"
              required
              value={form.date_submitted}
              onChange={(e) => setForm({ ...form, date_submitted: e.target.value })}
            />
          </label>
          <label>
            Status
            <input
              required
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              placeholder="pending / approved / rejected"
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

      <Modal title="Edit funding request" open={editOpen} onClose={() => setEditOpen(false)}>
        <form onSubmit={submitEdit} className="form-grid">
          <label>
            Membership
            <select
              required
              value={form.membership_id}
              onChange={(e) => setForm({ ...form, membership_id: e.target.value })}
            >
              {memberships.map((m) => (
                <option key={m.membership_id} value={m.membership_id}>
                  {m.user_name} - {m.club_name} ({m.role})
                </option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select
              required
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label>
            Amount requested
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.amount_requested}
              onChange={(e) => setForm({ ...form, amount_requested: e.target.value })}
            />
          </label>
          <label>
            Date submitted
            <input
              type="date"
              required
              value={form.date_submitted}
              onChange={(e) => setForm({ ...form, date_submitted: e.target.value })}
            />
          </label>
          <label>
            Status
            <input
              required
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
