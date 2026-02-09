import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Admin.css";

export default function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = useMemo(
    () => [
      { label: "Dashboard", path: "/admin" },
      { label: "User", path: "/admin/users" },
      { label: "Kategori", path: "/admin/kategori" },
      { label: "Alat", path: "/admin/alat" },
      { label: "Peminjaman", path: "/admin/peminjaman" },
      { label: "Pengembalian", path: "/admin/pengembalian" },
      { label: "Log Aktivitas", path: "/admin/log-aktivitas" },
      { label: "Laporan", path: "/admin/laporan" },
    ],
    []
  );

  const activePath = location.pathname;

  const handleLogout = () => {
    const ok = window.confirm("Yakin ingin logout?");
    if (!ok) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role"); // ✅ penting

    navigate("/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <div className="logo-badge">A</div>
          <div className="logo-text">
            <div className="logo-title">ADMIN</div>
            <div className="logo-sub">Peminjaman Alat</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menu.map((item) => {
          const isActive =
            activePath === item.path ||
            (item.path !== "/admin" && activePath.startsWith(item.path));

          return (
            <button
              key={item.path}
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => navigate(item.path)}
              type="button"
            >
              <span className="nav-dot" />
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ✅ tombol logout */}
      <div className="sidebar-bottom">
        <button className="logout-btn" onClick={handleLogout} type="button">
          Logout
        </button>
      </div>
    </aside>
  );
}
