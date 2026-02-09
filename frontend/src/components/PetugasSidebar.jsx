import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Petugas.css";

export default function Petugas() {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = useMemo(
    () => [
      { label: "Dashboard", path: "/petugas" },
      { label: "Menyetujui peminjaman", path: "/petugas/peminjaman" },
      { label: "Memantau pengembalian", path: "/petugas/pengembalian" },
      { label: "Mencetak laporan", path: "/petugas/laporan" },
    ],
    []
  );

  const activePath = location.pathname;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="petugas-only-sidebar">
      <aside className="petugas-sidebar">
        <div className="sidebar-top">
          <div className="sidebar-logo">
            <div className="logo-badge">P</div>
            <div className="logo-text">
              <div className="logo-title">PETUGAS</div>
              <div className="logo-sub">Peminjaman Alat Laptop</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menu.map((item) => {
            const isActive =
              activePath === item.path ||
              (item.path !== "/petugas" && activePath.startsWith(item.path));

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

        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout} type="button">
            Logout
          </button>
        </div>
      </aside>
    </div>
  );
}
