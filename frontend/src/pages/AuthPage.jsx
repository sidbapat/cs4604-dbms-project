import { useState } from "react";
import { apiPost, setAuthToken } from "../api.js";

const signupInit = { name: "", email: "", password: "" };
const loginInit = { email: "", password: "" };

export default function AuthPage({ onAuthenticated, errorMessage }) {
  const [mode, setMode] = useState("login");
  const [loginForm, setLoginForm] = useState(loginInit);
  const [signupForm, setSignupForm] = useState(signupInit);
  const [error, setError] = useState("");

  async function submitLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await apiPost("/auth/login", loginForm);
      setAuthToken(data.token);
      await onAuthenticated();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitSignup(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await apiPost("/auth/signup", signupForm);
      setAuthToken(data.token);
      await onAuthenticated();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>Club Budget & Finance Management</h1>
        <div className="auth-tabs">
          <button
            type="button"
            className={`btn ${mode === "login" ? "btn-primary" : ""}`}
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn ${mode === "signup" ? "btn-primary" : ""}`}
            onClick={() => setMode("signup")}
          >
            Signup
          </button>
        </div>
        {mode === "login" ? (
          <form onSubmit={submitLogin} className="form-grid">
            <label>
              Email
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={8}
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </label>
            <button type="submit" className="btn btn-primary">
              Login
            </button>
          </form>
        ) : (
          <form onSubmit={submitSignup} className="form-grid">
            <label>
              Full name
              <input
                required
                value={signupForm.name}
                onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                required
                value={signupForm.email}
                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={8}
                value={signupForm.password}
                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
              />
            </label>
            <button type="submit" className="btn btn-primary">
              Create account
            </button>
          </form>
        )}
        {(error || errorMessage) && <div className="error-banner">{error || errorMessage}</div>}
      </div>
    </div>
  );
}
