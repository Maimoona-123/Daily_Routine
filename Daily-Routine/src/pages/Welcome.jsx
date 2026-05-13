// src/pages/WelcomePage.jsx
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const FEATURES = [
  { icon: "◎", title: "Habit Tracker",     desc: "Daily check-ins, streaks & visual progress — build momentum that lasts." },
  { icon: "⏱", title: "Focus Timer",       desc: "Pomodoro sessions designed to protect your deep work time." },
  { icon: "✎", title: "Gratitude Journal", desc: "A quiet space to reflect, write, and reset every single day." },
  { icon: "◈", title: "Task Manager",      desc: "Capture, prioritise, and clear your to-dos without the clutter." },
  { icon: "✦", title: "Daily Goals",       desc: "Set what matters today. Progress rings keep you honest." },
  { icon: "◑", title: "Dashboard",         desc: "Habits, tasks, streak — your entire day in one glance." },
];

function FadeSection({ children, className = "", id }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("visible"); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return <div ref={ref} className={`fade-s ${className}`} id={id}>{children}</div>;
}

export default function WelcomePage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div className="wr">

      {/* ── NAV ── */}
      <nav className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="nav-logo">Routine<em>OS</em></div>
        <div className="nav-right">
          <button className="btn-ghost" onClick={() => navigate("/login")}>Sign in</button>
          <button className="btn-fill"  onClick={() => navigate("/signup")}>Get started</button>
          <button className="hamburger" onClick={() => setMenuOpen(true)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* mobile overlay */}
      <div className={`mob-overlay${menuOpen ? " open" : ""}`}>
        <button className="mob-close" onClick={() => setMenuOpen(false)}>✕</button>
        <a className="mob-link" href="#features" onClick={() => setMenuOpen(false)}>Features</a>
        <a className="mob-link" href="#cta"      onClick={() => setMenuOpen(false)}>Get started</a>
        <div style={{ display:"flex", gap:10, marginTop:8 }}>
          <button className="btn-ghost" onClick={() => { setMenuOpen(false); navigate("/login"); }}>Sign in</button>
          <button className="btn-fill"  onClick={() => { setMenuOpen(false); navigate("/signup"); }}>Start free</button>
        </div>
      </div>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-orb" />
        <div className="hero-tag">
          <div className="hero-tag-dot" />
          Your daily command center
        </div>
        <h1 className="hero-h1">
          Build the life<br />you <em>actually want.</em>
        </h1>
        <p className="hero-p">
          One calm space for habits, tasks, journaling, and deep work.
          No clutter. No chaos. Just your day, done right.
        </p>
        <div className="hero-btns">
          <button className="btn-main" onClick={() => navigate("/signup")}>Start for free →</button>
          <button className="btn-out"  onClick={() => navigate("/login")}>Sign in</button>
        </div>
        <div className="scroll-hint">
          <span className="scroll-hint-txt">scroll</span>
          <div className="scroll-hint-line" />
        </div>
      </section>

      {/* ── MOCKUP ── */}
      <FadeSection className="mockup-wrap">
        <div className="mockup-shell">
          <div className="mk-bar">
            <div className="mk-dot" style={{ background:"#f4756a" }} />
            <div className="mk-dot" style={{ background:"#f5c842" }} />
            <div className="mk-dot" style={{ background:"#5ec269" }} />
          </div>
          <div className="mk-inner">
            <div className="mk-sb">
              <div className="mk-sb-logo">RoutineOS</div>
              {["Dashboard","Habits","Tasks","Journal","Timer"].map((it,i) => (
                <div key={it} className={`mk-sb-item${i===0?" on":""}`}>
                  <div className="mk-dot2" />{it}
                </div>
              ))}
            </div>
            <div className="mk-main">
              <div className="mk-greet">Good morning ✦</div>
              <div className="mk-date">Saturday, 14 March — Week 11</div>
              <div className="mk-cards">
                {[["7","day streak"],["5/8","habits"],["83%","focus"]].map(([n,l]) => (
                  <div key={l} className="mk-card">
                    <span className="mk-card-n">{n}</span>
                    <span className="mk-card-l">{l}</span>
                  </div>
                ))}
              </div>
              <div className="mk-habits">
                {[1,1,1,1,1,0,0,0].map((d,i) => <div key={i} className={`mk-h${d?" on":""}`} />)}
              </div>
            </div>
          </div>
        </div>
      </FadeSection>

      {/* ── FEATURES ── */}
      <FadeSection className="feats" id="features">
        <div className="feats-eyebrow">What's inside</div>
        <h2 className="feats-h2">Everything your routine needs.<br /><em>Nothing it doesn't.</em></h2>
        <div className="feats-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="fc">
              <span className="fc-ico">{f.icon}</span>
              <div className="fc-name">{f.title}</div>
              <div className="fc-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </FadeSection>

      {/* ── CTA ── */}
      <FadeSection className="cta" id="cta">
        <h2 className="cta-h2">Your best day<br /><em>starts here.</em></h2>
        <p className="cta-p">Free forever. No card needed. Just you and your goals.</p>
        <button className="btn-main" style={{ padding:"14px 48px", fontSize:"0.9rem" }}
          onClick={() => navigate("/signup")}>
          Create your account →
        </button>
      </FadeSection>

      {/* ── FOOTER ── */}
      <footer className="foot">
        <div className="foot-logo">RoutineOS</div>
        <div className="foot-copy">© 2026 RoutineOS · All rights reserved</div>
      </footer>

    </div>
  );
}