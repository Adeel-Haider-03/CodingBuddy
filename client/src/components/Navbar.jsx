import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { logout as logoutApi } from "../services/api";
import NotificationBell from "./NotificationBell";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutApi();
      setUser(null);
      navigate("/");
      toast.success("Logged out");
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/feed" className="navbar-brand">
          ⚡ CodingBuddy
        </NavLink>
        <div className="navbar-links">
          <NavLink to="/feed" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Discover
          </NavLink>
          <NavLink to="/connections" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Connections
          </NavLink>
          <NavLink to="/chat" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Chat
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Profile
          </NavLink>
          <NavLink to="/ai" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            🤖 AI
          </NavLink>
          <NotificationBell />
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginLeft: "0.5rem" }}>
            <img src={user?.photoUrl} alt="" className="avatar" style={{ width: 32, height: 32 }} />
            <button className="nav-link" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
}
