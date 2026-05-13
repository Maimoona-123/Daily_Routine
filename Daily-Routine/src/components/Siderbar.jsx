// src/components/Sidebar.jsx
import { useEffect, useState } from "react";

const Icon = {
  overview: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  habits:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/><circle cx="19" cy="5" r="3" fill="currentColor" stroke="none" opacity="0.4"/><path d="M18 5l2 2 3-3" stroke="currentColor" strokeWidth="1.4"/></svg>,
  tasks:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  goals:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>,
  journal:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>,
  focus:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  mood:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5"/><line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5"/></svg>,
  water:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2C6 9 4 13 4 16a8 8 0 0 0 16 0c0-3-2-7-8-14z"/></svg>,
  sleep:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  stats:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
  profile:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  settings: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  logout:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  menu:     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  close:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
};

const NAV = [
  {
    section: "Core",
    items: [
      { id:"overview", icon:"overview", label:"Overview",      badge: null  },
      // { id:"habits",   icon:"habits",   label:"Habit Tracker", badge: null  },
      { id:"tasks",    icon:"tasks",    label:"My Tasks",      badge: "dyn" },
      { id:"goals",    icon:"goals",    label:"Goals",         badge: null  },
    ],
  },
  {
    section: "Mindset",
    items: [
      { id:"journal", icon:"journal", label:"Daily Journal", badge: null },
      { id:"focus",   icon:"focus",   label:"Focus Timer",   badge: null },
      { id:"mood",    icon:"mood",    label:"Mood Log",      badge: null },
    ],
  },
  {
    section: "Wellness",
    items: [
      { id:"water", icon:"water", label:"Water Intake",  badge: null },
      { id:"sleep", icon:"sleep", label:"Sleep Tracker", badge: null },
      { id:"stats", icon:"stats", label:"Analytics",     badge: null },
    ],
  },
  {
    section: "Account",
    items: [
      { id:"profile",  icon:"profile",  label:"My Profile", badge: null },
      { id:"settings", icon:"settings", label:"Settings",   badge: null },
    ],
  },
];

export default function Sidebar({ activeView, setActiveView, isOpen, setIsOpen, user, onLogout }) {
  const displayName = user?.name || user?.displayName || "User";
  const email       = user?.email || "";
  const initial     = displayName[0]?.toUpperCase() || "U";
  const avatarColor = localStorage.getItem("ro_avatar_color") || "#a8c5b5";

  // ── Dynamic task badge ──
  const [taskCount, setTaskCount] = useState(0);

  useEffect(() => {
    async function fetchCount() {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res  = await fetch("http://localhost:5000/api/tasks", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        setTaskCount((data.tasks || []).filter(t => !t.done).length);
      } catch { }
    }
    fetchCount();
    function onUpdate(e) { setTaskCount(e.detail ?? 0); }
    window.addEventListener("ro:taskCount", onUpdate);
    return () => window.removeEventListener("ro:taskCount", onUpdate);
  }, []);

  // ── THE FIX: view pehle change karo, phir sidebar band karo ──
  function goTo(id) {
    setActiveView(id);
    setTimeout(() => setIsOpen(false), 0);
  }

  return (
    <>
      <button className="sb-toggle" onClick={() => setIsOpen(true)}>
        {Icon.menu}
      </button>

      <div
        className={`sb-backdrop${isOpen ? " open" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      <aside className={`sb${isOpen ? " open" : ""}`}>

        <div className="sb-head">
          <div className="sb-logo">
            Routine<em>OS</em>
            <span className="sb-logo-dot" />
          </div>
          <button className="sb-close" onClick={() => setIsOpen(false)}>
            {Icon.close}
          </button>
        </div>

        <nav className="sb-nav">
          {NAV.map((group) => (
            <div key={group.section}>
              <div className="sb-section">{group.section}</div>
              {group.items.map((item) => {
                // Tasks ka badge dynamic hai
                const badgeText = item.badge === "dyn"
                  ? (taskCount > 0 ? String(taskCount) : null)
                  : item.badge;

                return (
                  <button
                    key={item.id}
                    className={`sb-btn${activeView === item.id ? " active" : ""}`}
                    onClick={() => goTo(item.id)}
                  >
                    <span className="sb-icon">{Icon[item.icon]}</span>
                    {item.label}
                    {badgeText && <span className="sb-badge">{badgeText}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sb-divider" />

        <div className="sb-user">
          <div className="sb-avatar"
            style={{ background:`linear-gradient(135deg,${avatarColor}88,${avatarColor})` }}>
            {initial}
          </div>
          <div className="sb-user-info">
            <div className="sb-user-name">{displayName}</div>
            <div className="sb-user-email">{email}</div>
          </div>
          <button className="sb-logout" onClick={onLogout} title="Sign out">
            {Icon.logout}
          </button>
        </div>

      </aside>
    </>
  );
}