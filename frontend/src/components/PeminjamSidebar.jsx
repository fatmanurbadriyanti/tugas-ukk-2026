import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./PeminjamLayout.css";

export default function PeminjamSidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = useMemo(
    () => [
      { label: "Dashboard", path: "/peminjam" },
      { label: "Daftar alat", path: "/peminjam/alat" },
      { label: "Mengajukan peminjaman", path: "/peminjam/peminjaman" }, // ✅ opsi B
      { label: "Mengembalikan alat", path: "/peminjam/pengembalian" },
    ],
    []
  );

  const activePath = location.pathname;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role"); // ✅ penting
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="peminjam-only-sidebar">
      <aside className="peminjam-sidebar">
        <div className="sidebar-top">
          <div className="sidebar-logo">
            <div className="logo-badge">P</div>
            <div className="logo-text">
              <div className="logo-title">PEMINJAM</div>
              <div className="logo-sub">Peminjaman Alat Laptop</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menu.map((item) => {
            const isActive =
              activePath === item.path ||
              (item.path !== "/peminjam" && activePath.startsWith(item.path)); // ✅ fix (bukan /petugas)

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
