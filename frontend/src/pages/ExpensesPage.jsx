import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost, apiPut } from "../api.js";
import { Modal } from "../components/Modal.jsx";

const emptyForm = {
  request_id: "",
  amount_spent: "",
  expense_date: "",
  notes: "",
};

export default function ExpensesPage() {
  const [rows, setRows] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [ex, fr] = await Promise.all([apiGet("/expenses"), apiGet("/funding-requests")]);
      setRows(ex);
      setRequests(fr);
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

  function openAdd() {
    setForm(emptyForm);
    setAddOpen(true);
  }

  function openEdit(row) {
    setEditingId(row.expense_id);
    setForm({
      request_id: String(row.request_id),
      amount_spent: String(row.amount_spent),
      expense_date: row.expense_date,
      notes: row.notes ?? "",
    });
    setEditOpen(true);
  }

  function payload() {
    return {
      request_id: Number(form.request_id),
      amount_spent: Number(form.amount_spent),
      expense_date: form.expense_date,
      notes: form.notes || null,
    };
  }

  async function submitAdd(e) {
    e.preventDefault();
    setError(null);
    try {
      await apiPost("/expenses", payload());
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
      await apiPut(`/expenses/${editingId}`, payload());
      setEditOpen(false);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(row) {
    if (!window.confirm(`Delete expense #${row.expense_id}?`)) return;
    setError(null);
    try {
      await apiDelete(`/expenses/${row.expense_id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1>Expenses</h1>
        <div className="toolbar">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            Add expense
          </button>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Request</th>
              <th>Club</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Notes</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.expense_id}>
                <td>{r.request_title ?? requestLabel(r.request_id)}</td>
                <td>{r.club_name ?? "—"}</td>
                <td>{Number(r.amount_spent).toFixed(2)}</td>
                <td>{r.expense_date}</td>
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

      <Modal title="Add expense" open={addOpen} onClose={() => setAddOpen(false)}>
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
            Amount spent
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.amount_spent}
              onChange={(e) => setForm({ ...form, amount_spent: e.target.value })}
            />
          </label>
          <label>
            Expense date
            <input
              type="date"
              required
              value={form.expense_date}
              onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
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

      <Modal title="Edit expense" open={editOpen} onClose={() => setEditOpen(false)}>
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
            Amount spent
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.amount_spent}
              onChange={(e) => setForm({ ...form, amount_spent: e.target.value })}
            />
          </label>
          <label>
            Expense date
            <input
              type="date"
              required
              value={form.expense_date}
              onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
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
