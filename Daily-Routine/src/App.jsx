// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WelcomePage from "./pages/Welcome";
import LoginPage   from "./pages/Login";
import SignupPage  from "./pages/Signup";
import AppLayout   from "./components/Layout";
import OverviewPage from "./pages/OverView";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<WelcomePage />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/signup"    element={<SignupPage />} />
        <Route path="/dashboard" element={<AppLayout user={JSON.parse(localStorage.getItem("user") || "{}")} />} />
 
        <Route path="*"          element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}