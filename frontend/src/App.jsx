import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import "./App.css";
import { apiGet, apiPost, getAuthToken, setAuthToken } from "./api.js";
import AuthPage from "./pages/AuthPage.jsx";
import UsersPage from "./pages/UsersPage.jsx";
import ClubsPage from "./pages/ClubsPage.jsx";
import MembershipsPage from "./pages/MembershipsPage.jsx";
import FundingRequestsPage from "./pages/FundingRequestsPage.jsx";
import ApprovalsPage from "./pages/ApprovalsPage.jsx";
import ExpensesPage from "./pages/ExpensesPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";

const nav = [
  { to: "/", label: "Users", end: true },
  { to: "/clubs", label: "Clubs" },
  { to: "/memberships", label: "Memberships" },
  { to: "/funding-requests", label: "Requests" },
  { to: "/approvals", label: "Approvals" },
  { to: "/expenses", label: "Expenses" },
  { to: "/reports", label: "Reports" },
];

export default function App() {
  const [me, setMe] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ current_password: "", new_password: "" });
  const [passwordMessage, setPasswordMessage] = useState("");

  async function loadMe() {
    if (!getAuthToken()) {
      setMe(null);
      return;
    }
    try {
      const user = await apiGet("/auth/me");
      setMe(user);
      setAuthError(null);
    } catch (err) {
      setAuthToken(null);
      setMe(null);
      setAuthError(err.message);
    }
  }

  useEffect(() => {
    loadMe();
  }, []);

  async function logout() {
    try {
      await apiPost("/auth/logout", {});
    } catch {
    }
    setAuthToken(null);
    setMe(null);
  }

  async function submitPasswordChange(e) {
    e.preventDefault();
    setPasswordMessage("");
    try {
      await apiPost("/auth/change-password", passwordForm);
      setPasswordForm({ current_password: "", new_password: "" });
      setPasswordMessage("Password updated.");
    } catch (err) {
      setPasswordMessage(err.message);
    }
  }

  if (!me) {
    return <AuthPage onAuthenticated={loadMe} errorMessage={authError} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-title">Club funding</div>
        <div className="sidebar-user">
          <div>{me.name}</div>
          <div>{me.email}</div>
          <div>{me.is_admin ? "Admin" : "User"}</div>
        </div>
        <nav>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "active" : undefined)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="btn btn-ghost sidebar-logout" onClick={logout}>
          Logout
        </button>
      </aside>
      <main className="main">
        <section className="account-panel">
          <form onSubmit={submitPasswordChange} className="inline-form">
            <input
              type="password"
              placeholder="Current password"
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, current_password: e.target.value })
              }
              required
            />
            <input
              type="password"
              placeholder="New password"
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
              required
            />
            <button type="submit" className="btn">
              Change password
            </button>
          </form>
          {passwordMessage && <div>{passwordMessage}</div>}
        </section>
        <Routes>
          <Route path="/" element={<UsersPage me={me} />} />
          <Route path="/clubs" element={<ClubsPage />} />
          <Route path="/memberships" element={<MembershipsPage />} />
          <Route path="/funding-requests" element={<FundingRequestsPage />} />
          <Route path="/approvals" element={<ApprovalsPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Routes>
      </main>
    </div>
  );
}
