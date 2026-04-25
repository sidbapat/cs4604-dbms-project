import { useEffect, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import "./App.css";
import { apiDelete, apiGet, apiPost, apiPut, getAuthToken, setAuthToken } from "./api.js";
import { Modal } from "./components/Modal.jsx";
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
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({ current_password: "", new_password: "" });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    is_admin: false,
  });

  async function loadMe() {
    if (!getAuthToken()) {
      setMe(null);
      return;
    }
    try {
      const user = await apiGet("/auth/me");
      setMe(user);
      setProfileForm({ name: user.name, email: user.email });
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

  async function submitProfileUpdate(e) {
    e.preventDefault();
    setAccountMessage("");
    try {
      const updated = await apiPut("/auth/profile", profileForm);
      setMe(updated);
      setAccountMessage("Profile updated.");
    } catch (err) {
      setAccountMessage(err.message);
    }
  }

  async function submitCreateAccount(e) {
    e.preventDefault();
    setAccountMessage("");
    try {
      await apiPost("/users", createForm);
      setCreateForm({ name: "", email: "", password: "", is_admin: false });
      setAccountMessage("Account created.");
    } catch (err) {
      setAccountMessage(err.message);
    }
  }

  async function deleteMyAccount() {
    if (!window.confirm("Delete your account permanently?")) return;
    setAccountMessage("");
    try {
      await apiDelete("/auth/profile");
      setAuthToken(null);
      setMe(null);
    } catch (err) {
      setAccountMessage(err.message);
    }
  }

  if (!me) {
    return <AuthPage onAuthenticated={loadMe} errorMessage={authError} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-title">Club funding</div>
        <button
          type="button"
          className="sidebar-user sidebar-user-button"
          onClick={() => setAccountOpen(true)}
        >
          <span className="profile-icon" aria-hidden="true">
            {(me.name?.trim()?.[0] || "U").toUpperCase()}
          </span>
          <span className="profile-meta">
            <span>{me.name}</span>
            <span>{me.email}</span>
            <span>{me.is_admin ? "Admin account" : "User account"}</span>
          </span>
        </button>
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
        <button type="button" className="btn btn-danger sidebar-logout" onClick={logout}>
          Logout
        </button>
      </aside>
      <main className="main">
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
      <Modal title="Account" open={accountOpen} onClose={() => setAccountOpen(false)}>
        <form onSubmit={submitProfileUpdate} className="form-grid">
          <label>
            Name
            <input
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              required
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Update profile
          </button>
        </form>

        <form onSubmit={submitPasswordChange} className="form-grid account-section">
          <label>
            Current password
            <input
              type="password"
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, current_password: e.target.value })
              }
              required
            />
          </label>
          <label>
            New password
            <input
              type="password"
              minLength={8}
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
              required
            />
          </label>
          <button type="submit" className="btn">
            Change password
          </button>
        </form>

        {me.is_admin && (
          <form onSubmit={submitCreateAccount} className="form-grid account-section">
            <label>
              New account name
              <input
                required
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              />
            </label>
            <label>
              New account email
              <input
                type="email"
                required
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                minLength={8}
                required
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
              />
            </label>
            <label>
              Role
              <select
                value={createForm.is_admin ? "admin" : "user"}
                onChange={(e) => setCreateForm({ ...createForm, is_admin: e.target.value === "admin" })}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <button type="submit" className="btn btn-primary">
              Create account
            </button>
          </form>
        )}

        <div className="account-section">
          <button type="button" className="btn btn-danger" onClick={deleteMyAccount}>
            Delete my account
          </button>
        </div>
        {(passwordMessage || accountMessage) && (
          <div className="error-banner">{passwordMessage || accountMessage}</div>
        )}
      </Modal>
    </div>
  );
}
