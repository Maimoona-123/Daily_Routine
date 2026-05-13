// src/pages/Signup.jsx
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

function PasswordStrength({ pw }) {
  if (!pw) return null;
  const score  = [pw.length >= 8, /[A-Z]/.test(pw), /[0-9]/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "#f87171", "#fbbf24", "#34d399", "#a8c5b5"];
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display:"flex", gap:4, marginBottom:5 }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{
            flex:1, height:3, borderRadius:2,
            background: i <= score ? colors[score] : "rgba(255,255,255,0.08)",
            transition: "background 0.3s",
          }} />
        ))}
      </div>
      <span style={{ fontSize:"0.7rem", color: colors[score] }}>{labels[score]}</span>
    </div>
  );
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name:"", email:"", password:"", confirm:"" });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [agreed, setAgreed]   = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // ── Frontend validation ──
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords don't match.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the terms to continue.");
      return;
    }

    setLoading(true);

    try {
      // ── Backend API call ──
      const response = await fetch("http://localhost:5000/api/auth/signup", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          name:     form.name,
          email:    form.email,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Server ne error diya (jaise email already exists)
        setError(data.message || "Signup failed.");
        return;
      }

      // ── Success: token aur user save karo ──
      localStorage.setItem("token", data.token);
      localStorage.setItem("user",  JSON.stringify(data.user));

      // Dashboard pe bhejo
      navigate("/dashboard");

    } catch (err) {
      // Network error — server chal raha hai?
      setError("Server se connect nahi ho saka. Check karein server chal raha hai.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-root">

      {/* ── LEFT ── */}
      <div className="auth-left">
        <div className="al-orb"  style={{ top:"-10%", right:"-20%" }} />
        <div className="al-orb2" style={{ bottom:"10%", left:"-15%" }} />

        <Link to="/" className="al-logo">Routine<em>OS</em></Link>

        <div className="al-body">
          <div className="al-eyebrow">Get started free</div>
          <h2 className="al-headline">
            Start building<br />a life you're<br /><em>proud of.</em>
          </h2>
          <p className="al-desc">
            Join thousands who use RoutineOS to stay focused, build habits, and make every day count.
          </p>
          <div className="al-steps">
            {[
              ["1", "Create your account", "Free forever, no card needed."],
              ["2", "Set your first habit", "Takes less than 60 seconds."],
              ["3", "Own your day",         "Your dashboard is ready — let's go."],
            ].map(([n, title, sub]) => (
              <div key={n} className="al-step">
                <div className="al-step-n">{n}</div>
                <div className="al-step-txt">
                  <strong>{title}</strong>{sub}
                </div>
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

          <div className="ab-title">Create <em>account</em></div>
          <div className="ab-sub">Free forever. No credit card required.</div>

          <form onSubmit={handleSubmit}>
            <label className="ab-label">Full name</label>
            <div className="ab-input-wrap">
              <input className="ab-input" type="text" placeholder="Your name"
                value={form.name} onChange={set("name")} autoComplete="name" />
            </div>

            <label className="ab-label">Email address</label>
            <div className="ab-input-wrap">
              <input className="ab-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={set("email")} autoComplete="email" />
            </div>

            <label className="ab-label">Password</label>
            <div className="ab-input-wrap">
              <input className="ab-input pr" type={showPw ? "text" : "password"}
                placeholder="Min. 8 characters"
                value={form.password} onChange={set("password")}
                autoComplete="new-password" />
              <button type="button" className="ab-eye" onClick={() => setShowPw(v => !v)}>
                {showPw ? <EyeOff /> : <EyeOpen />}
              </button>
            </div>
            <PasswordStrength pw={form.password} />

            <label className="ab-label">Confirm password</label>
            <div className="ab-input-wrap">
              <input className="ab-input" type={showPw ? "text" : "password"}
                placeholder="Repeat your password"
                value={form.confirm} onChange={set("confirm")}
                autoComplete="new-password" />
            </div>

            <label className="ab-check">
              <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
              <span className="ab-check-lbl">
                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
              </span>
            </label>

            {error && <div className="ab-error">{error}</div>}

            <button type="submit" className="ab-submit" disabled={loading}>
              {loading && <div className="ab-spinner" />}
              {loading ? "Creating account…" : "Create my account →"}
            </button>
          </form>

          <div className="ab-footer">
            Already have an account? <Link to="/login">Sign in →</Link>
          </div>

        </div>
      </div>

    </div>
  );
}