
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  CalendarDays,
  CalendarClock,
  AlertTriangle,
  Folder,
  Calendar,
  User,
  LogOut,
  CheckSquare
} from "lucide-react";

function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="sidebar">

      <div className="sidebar-logo">
        <CheckSquare size={30} />
        <h2>Task Planner</h2>
      </div>

      <nav className="sidebar-menu">

        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/today" className="nav-item">
          <CalendarDays size={20} />
          <span>Today</span>
        </NavLink>

        <NavLink to="/upcoming" className="nav-item">
          <CalendarClock size={20} />
          <span>Upcoming</span>
        </NavLink>

        <NavLink to="/overdue" className="nav-item">
          <AlertTriangle size={20} />
          <span>Overdue</span>
        </NavLink>

        <NavLink to="/projects" className="nav-item">
          <Folder size={20} />
          <span>Projects</span>
        </NavLink>

        <NavLink to="/calendar" className="nav-item">
          <Calendar size={20} />
          <span>Calendar</span>
        </NavLink>

      </nav>

      <div className="sidebar-bottom">

        <NavLink to="/profile" className="nav-item">
          <User size={20} />
          <span>Profile</span>
        </NavLink>

        <button
          type="button"
          className="nav-item logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>

      </div>

    </div>
  );
}

export default Sidebar;
