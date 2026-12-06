
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogOut,
  User,
  UserCircle,
  X
} from "lucide-react";

function Navbar({
  title = "Good Evening!",
  subtitle = "Here's your task overview.",
  notifications = [],
  onMarkAsRead,
  onMarkAllAsRead,
  onDismissNotification,
  onClearAllNotifications
}) {
  const [activeMenu, setActiveMenu] = useState(null);
  const navRightRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.name || "User";
  const displayEmail = user?.email || "user123@mail.com";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";

  const unreadCount = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRightRef.current && !navRightRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleMenu = (menuName) => {
    setActiveMenu((current) => (current === menuName ? null : menuName));
  };

  const renderTypeIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={16} />;
      case "warning":
      case "danger":
        return <AlertTriangle size={16} />;
      default:
        return <Clock size={16} />;
    }
  };

  const handleNavigate = (path) => {
    setActiveMenu(null);
    navigate(path);
  };

  const handleLogout = () => {
    setActiveMenu(null);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="navbar">
      <div className="welcome">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="navbar-right" ref={navRightRef}>
        <div className="nav-dropdown-wrapper">
          <button
            type="button"
            className={`nav-icon-btn ${activeMenu === "notifications" ? "active" : ""}`}
            aria-label="Notifications"
            aria-expanded={activeMenu === "notifications"}
            title="Notifications"
            onClick={() => toggleMenu("notifications")}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {activeMenu === "notifications" && (
            <div className="nav-dropdown notification-dropdown" role="dialog" aria-label="Notifications">
              <div className="notification-header">
                <div className="notification-title-group">
                  <h3>Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="notification-count-pill">{unreadCount} new</span>
                  )}
                </div>

                <div className="notification-header-actions">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => onMarkAllAsRead?.()}
                    >
                      Mark all read
                    </button>
                  )}

                  {notifications.length > 0 && (
                    <button
                      type="button"
                      className="text-action-btn muted"
                      onClick={() => onClearAllNotifications?.()}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="notification-list">
                {notifications.length === 0 ? (
                  <div className="notification-empty">
                    <BellOff size={28} />
                    <p>You're all caught up!</p>
                    <span>Task updates and reminders will appear here.</span>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`notification-item ${notification.read ? "" : "unread"}`}
                      onClick={() => {
                        if (!notification.read) {
                          onMarkAsRead?.(notification.id);
                        }
                      }}
                    >
                      <div className={`notification-type-icon ${notification.type || "info"}`}>
                        {renderTypeIcon(notification.type)}
                      </div>

                      <div className="notification-content">
                        <div className="notification-content-top">
                          <h4>{notification.title}</h4>
                        </div>
                        <p>{notification.message}</p>
                        <span className="notification-time">{notification.time}</span>
                      </div>

                      <div className="notification-controls">
                        {!notification.read && <span className="unread-dot" aria-label="Unread" />}
                        <button
                          type="button"
                          className="dismiss-notif-btn"
                          aria-label="Dismiss notification"
                          title="Dismiss"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDismissNotification?.(notification.id);
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="nav-dropdown-wrapper">
          <button
            type="button"
            className={`nav-icon-btn ${activeMenu === "profile" ? "active" : ""}`}
            aria-label="Account menu"
            aria-expanded={activeMenu === "profile"}
            title="Account"
            onClick={() => toggleMenu("profile")}
          >
            <UserCircle size={22} />
          </button>

          {activeMenu === "profile" && (
            <div className="nav-dropdown profile-dropdown" role="menu">
              <div className="profile-dropdown-header">
                <div className="profile-avatar">{initials}</div>
                <div className="profile-meta">
                  <h4>{displayName}</h4>
                  <p>{displayEmail}</p>
                </div>
              </div>

              <div className="profile-dropdown-menu">
                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => handleNavigate("/profile")}
                >
                  <User size={16} />
                  <span>Profile</span>
                </button>

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={() => handleNavigate("/dashboard")}
                >
                  <LayoutDashboard size={16} />
                  <span>Dashboard</span>
                </button>

                <button
                  type="button"
                  className="profile-menu-item danger"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Navbar;
