// src/pages/Login.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const EyeOpen = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOff = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: "", password: "" });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // ── Frontend validation ──
    if (!form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      // ── Backend API call ──
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          email:    form.email,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Server ne error diya (wrong email/password)
        setError(data.message || "Login failed.");
        return;
      }

      // ── Success: token aur user save karo ──
      localStorage.setItem("token", data.token);
      localStorage.setItem("user",  JSON.stringify(data.user));

      // Dashboard pe bhejo
      navigate("/dashboard");

    } catch (err) {
      setError("Server se connect nahi ho saka. Check karein server chal raha hai.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-root">

      {/* ── LEFT ── */}
      <div className="auth-left">
        <div className="al-orb"  style={{ bottom:"-10%", left:"-15%" }} />
        <div className="al-orb2" style={{ top:"5%", right:"-20%" }} />

        <Link to="/" className="al-logo">Routine<em>OS</em></Link>

        <div className="al-body">
          <div className="al-eyebrow">Welcome back</div>
          <h2 className="al-headline">
            Pick up right<br />where you <em>left off.</em>
          </h2>
          <p className="al-desc">
            Your habits, streaks, and goals are all waiting. Sign in and keep the momentum going.
          </p>
          <div className="al-perks">
            {["Your streak is safe", "All data synced", "Right where you left it"].map(t => (
              <div key={t} className="al-perk">
                <div className="al-perk-dot" />{t}
              </div>
            ))}
          </div>
        </div>

        <div className="al-footer">© 2026 RoutineOS · All rights reserved</div>
      </div>

      {/* ── RIGHT ── */}
      <div className="auth-right">
        <div className="auth-box">

          <button className="ab-back" onClick={() => navigate("/")}>
            ← Back to home
          </button>

          <div className="ab-title">Sign <em>in</em></div>
          <div className="ab-sub">Good to have you back.</div>

          <form onSubmit={handleSubmit}>
            <label className="ab-label">Email address</label>
            <div className="ab-input-wrap">
              <input className="ab-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={set("email")} autoComplete="email" />
            </div>

            <label className="ab-label">Password</label>
            <div className="ab-input-wrap">
              <input className="ab-input pr" type={showPw ? "text" : "password"}
                placeholder="Your password"
                value={form.password} onChange={set("password")}
                autoComplete="current-password" />
              <button type="button" className="ab-eye" onClick={() => setShowPw(v => !v)}>
                {showPw ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>

            <div className="ab-row">
              <Link to="/forgot-password" className="ab-forgot">Forgot password?</Link>
            </div>

            {error && <div className="ab-error">{error}</div>}

            <button type="submit" className="ab-submit" disabled={loading}>
              {loading && <div className="ab-spinner" />}
              {loading ? "Signing in…" : "Sign in →"}
            </button>
          </form>

          <div className="ab-divider">
            <div className="ab-div-line" />
            <div className="ab-div-txt">Don't have an account?</div>
            <div className="ab-div-line" />
          </div>

          <div className="ab-footer">
            <Link to="/signup">Create a free account →</Link>
          </div>

        </div>
      </div>

    </div>
  );
}