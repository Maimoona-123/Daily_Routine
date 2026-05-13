// src/components/AppLayout.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Siderbar";

import OverviewPage from "../pages/OverView";
import TasksPage from "../pages/Tasks";
// import HabbitTracker from "../pages/HabitTracker";
import GoalsPage from "../pages/Goals";
import DailyJournal from "../pages/Journal";
import FocusTimer from "../pages/FocusTimer";
import MoodLog from "../pages/MoodTracker";
import WaterIntake from "../pages/WaterInTake";
import SleepTracker from "../pages/SleepTracker";
import ProfilePage from "../pages/Profile"; 
import SettingsPage from "../pages/Setting"; // ✅ only import

// Coming Soon Component
function ComingSoon({ name, icon }) {
  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", minHeight:"70vh", gap:14, padding:40,
      fontFamily:"'DM Sans',sans-serif",
    }}>
      <div style={{
        width:56, height:56, borderRadius:16,
        background:"rgba(168,197,181,0.08)",
        border:"1px solid rgba(168,197,181,0.18)",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:"1.5rem", marginBottom:4,
      }}>{icon || "✦"}</div>

      <div style={{
        fontFamily:"'Playfair Display',serif",
        fontSize:"1.5rem", fontWeight:400, color:"#edecea",
      }}>{name}</div>

      <div style={{ fontSize:".82rem", color:"rgba(237,236,234,.3)" }}>
        Coming soon — this page is being crafted
      </div>
    </div>
  );
}

// Page Router
function PageRouter({ view, user }) {
  switch (view) {
    case "overview":  return <OverviewPage user={user} />;
    case "tasks":     return <TasksPage />;
    // case "Habbit Tracker":     return <HabbitTracker />;
    case "goals":     return <GoalsPage />;
    case "journal":   return <DailyJournal />;
    case "focus":     return <FocusTimer />;
    case "mood":      return <MoodLog />;
    case "water":     return <WaterIntake />;
    case "sleep":     return <SleepTracker />;
    case "analytics": return <ComingSoon name="Analytics" icon="📊" />;
    case "settings":  return <SettingsPage user={user} />; // ✅ clean
    case "profile":   return <ProfilePage user={user} />;
    default:          return <OverviewPage user={user} />;
  }
}

// Main Layout
export default function AppLayout({ user }) {
  const navigate = useNavigate();
  const [view, setView] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeView={view}
        setActiveView={setView}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        user={user}
        onLogout={handleLogout}
      />

      <main className="app-main">
        <div className="app-content">
          <PageRouter view={view} user={user} />
        </div>
      </main>
    </div>
  );
}