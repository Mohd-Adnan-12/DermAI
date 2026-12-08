import React, { useState } from "react";
import {
  LayoutDashboard,
  UploadCloud,
  History,
  FileText,
  User,
  Settings,
  Users,
  UserCheck,
  BarChart3,
  Activity,
  Cpu,
  ClipboardList,
  Clock,
  Bell,
  LogOut,
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  PieChart,
  Image as ImageIcon,
  ShieldCheck,
  FlaskConical,
  BrainCircuit,
} from "lucide-react";

const NAV_ICON_MAP = {
  Overview: LayoutDashboard,
  Dashboard: LayoutDashboard,
  "New Analysis": UploadCloud,
  "Analysis History": History,
  "Previous Predictions": History,
  "Prediction History": History,
  "Image Results": ImageIcon,
  "My Reports": FileText,
  Reports: FileText,
  "Patient Cases": ClipboardList,
  "Total Cases": ClipboardList,
  "Pending Reviews": Clock,
  Reviewed: ShieldCheck,
  "Clinical Reports": FileText,
  "Model Performance": Cpu,
  "ML Analytics": Cpu,
  "Disease Distribution": PieChart,
  "Prediction Confidence": BarChart3,
  "User Management": Users,
  "Registered Users": Users,
  "Clinician Management": UserCheck,
  "Clinician Approvals": UserCheck,
  "Analysis Management": Activity,
  "Total Analyses": Activity,
  Analytics: BarChart3,
  "Activity Logs": ClipboardList,
  "Platform Health": ShieldCheck,
  "Notifications & Alerts": Bell,
  "Dataset & Cohort": FlaskConical,
  "Disease Analytics": PieChart,
  "Anonymized Cases": ClipboardList,
  "Research Export": FileText,
  "Model Telemetry": Activity,
  "Architecture Benchmarks": BrainCircuit,
  "Inference Monitor": Cpu,
  "Grad-CAM & XAI": ShieldCheck,
  Profile: User,
  Settings: Settings,
};

export default function DashboardShell({
  user,
  activePage,
  navigation,
  onSelectPage,
  onReturnLanding,
  onSignOut,
  notifications = [],
  notifTrayOpen,
  setNotifTrayOpen,
  markAllNotificationsRead,
  setNotifications,
  children,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const roleLabel =
    user?.role === "clinician"
      ? "Clinician Portal"
      : user?.role === "researcher"
      ? "Researcher Portal"
      : user?.role === "ml_engineer"
      ? "MLOps Portal"
      : user?.role === "admin"
      ? "Admin Console"
      : "Patient Portal";

  const handleNavClick = (item) => {
    onSelectPage(item);
    setMobileOpen(false);
  };

  return (
    <div className={`saas-app-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="saas-mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={`saas-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="saas-sidebar-top">
          <div
            className="saas-brand"
            onClick={onReturnLanding}
            role="button"
            tabIndex={0}
            title="Return to DermAI Home"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onReturnLanding();
            }}
          >
            <img src="/dermai-icon.svg" alt="DermAI Logo" className="saas-brand-logo" />
            {!sidebarCollapsed && (
              <div className="saas-brand-text">
                <span className="saas-brand-name">DermAI</span>
                <span className="saas-brand-sub">{roleLabel}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="saas-collapse-btn desktop-only"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <button
            type="button"
            className="saas-collapse-btn mobile-only"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="saas-sidebar-nav" aria-label="Dashboard Navigation">
          {!sidebarCollapsed && (
            <span className="saas-nav-section-title">{roleLabel}</span>
          )}
          <div className="saas-nav-list">
            {navigation.map((item) => {
              const Icon = NAV_ICON_MAP[item] || LayoutDashboard;
              const isActive = activePage === item;
              return (
                <button
                  key={item}
                  type="button"
                  className={`saas-nav-item ${isActive ? "active" : ""}`}
                  onClick={() => handleNavClick(item)}
                  title={sidebarCollapsed ? item : undefined}
                >
                  <Icon size={18} className="saas-nav-icon" />
                  {!sidebarCollapsed && <span className="saas-nav-label">{item}</span>}
                  {!sidebarCollapsed && item === "Notifications & Alerts" && unreadCount > 0 && (
                    <span className="saas-nav-badge">{unreadCount}</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="saas-sidebar-footer">
          <div
            className="saas-user-card"
            onClick={() => handleNavClick("Profile")}
            role="button"
            tabIndex={0}
            title="View Profile"
          >
            <div className="saas-user-avatar-circle">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
            {!sidebarCollapsed && (
              <div className="saas-user-meta">
                <strong>{user?.name || "User"}</strong>
                <span>{user?.role === "user" ? "Patient" : user?.role}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="saas-signout-btn"
            onClick={onSignOut}
            title={sidebarCollapsed ? "Sign Out" : undefined}
          >
            <LogOut size={17} />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="saas-main-wrap">
        <header className="saas-topbar">
          <div className="saas-topbar-left">
            <button
              type="button"
              className="saas-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <button
              type="button"
              className="saas-return-home-btn"
              onClick={onReturnLanding}
              title="Return to Landing Page"
            >
              <ArrowLeft size={15} />
              <span>Home</span>
            </button>

            <div className="saas-topbar-divider" />

            <div className="saas-topbar-titles">
              <span className="saas-breadcrumb">DermAI · {roleLabel}</span>
              <h2 className="saas-page-title">{activePage}</h2>
            </div>
          </div>

          <div className="saas-topbar-right">
            <div className="saas-live-status" title="Multimodal AI Inference Engine Active">
              <span className="saas-live-dot" />
              <span>AI Engine Online</span>
            </div>

            {/* Notification Bell */}
            <div className="notif-wrapper">
              <button
                type="button"
                className="saas-icon-btn"
                onClick={() => setNotifTrayOpen(!notifTrayOpen)}
                aria-label="View notifications"
                title="Notifications & Alerts"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="saas-bell-badge">{unreadCount}</span>
                )}
              </button>

              {notifTrayOpen && (
                <div className="notif-dropdown-tray">
                  <div className="notif-tray-header">
                    <strong>Alerts & Notifications</strong>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        className="notif-header-link"
                        onClick={markAllNotificationsRead}
                      >
                        Mark all read
                      </button>
                      <button
                        type="button"
                        className="notif-header-link"
                        onClick={() => setNotifTrayOpen(false)}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div className="notif-tray-list">
                    {notifications.length === 0 ? (
                      <p className="notif-empty">No active notifications.</p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className={`notif-tray-item ${n.read ? "read" : "unread"}`}
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
                            );
                            handleNavClick("Notifications & Alerts");
                            setNotifTrayOpen(false);
                          }}
                        >
                          <div className="notif-item-top">
                            <span className={`notif-badge-pill pill-${n.level.toLowerCase()}`}>
                              {n.level}
                            </span>
                            <span className="notif-time">{n.timestamp}</span>
                          </div>
                          <strong className="notif-title">{n.title}</strong>
                          <p className="notif-msg">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="notif-tray-footer">
                    <button
                      type="button"
                      onClick={() => {
                        handleNavClick("Notifications & Alerts");
                        setNotifTrayOpen(false);
                      }}
                    >
                      Open Full Alerts Center →
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="saas-icon-btn"
              onClick={() => handleNavClick("Settings")}
              aria-label="Account Settings"
              title="Account Settings"
            >
              <Settings size={18} />
            </button>

            <button
              type="button"
              className="saas-profile-pill-btn"
              onClick={() => handleNavClick("Profile")}
              title="Open Profile"
            >
              <div className="saas-profile-pill-avatar">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </div>
              <span className="saas-profile-pill-name">{user?.name?.split(" ")[0] || "Account"}</span>
            </button>
          </div>
        </header>

        <main className="saas-content-body">{children}</main>

        <footer className="saas-dashboard-footer">
          <span>DermAI provides preliminary AI-assisted dermatological screening only and does not replace professional medical diagnosis.</span>
        </footer>
      </div>
    </div>
  );
}
