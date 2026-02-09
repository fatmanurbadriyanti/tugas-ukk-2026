import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./PeminjamLayout.css";

export default function PeminjamLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="pl-wrap">
      {/* SIDEBAR */}
      <aside className="pl-sidebar">
        <div className="pl-brand">
          <div className="pl-badge">P</div>
          <div className="pl-brandText">
            <div className="pl-brandTitle">PEMINJAM</div>
            <div className="pl-brandSub">Aplikasi Peminjaman Laptop</div>
          </div>
        </div>

        <nav className="pl-nav">
          <NavLink
            to="/peminjam"
            end
            className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/peminjam/alat"
            className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}
          >
            Daftar Alat
          </NavLink>

          <NavLink
            to="/peminjam/peminjaman"
            className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}
          >
            Mengajukan Peminjaman
          </NavLink>

          {/* ✅ PATH TIDAK BOLEH ADA SPASI */}
          <NavLink
            to="/peminjam/pengembalian"
            className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}
          >
            Mengembalikan Alat
          </NavLink>
        </nav>

        <div className="pl-sidebarBottom">
          <button className="pl-logout" onClick={handleLogout} type="button">
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <section className="pl-main">
        {/* HEADER */}
        <header className="pl-header">
          <div className="pl-headerLeft">
            <div className="pl-search">
              <span className="pl-searchIcon">🔎</span>
              <input className="pl-searchInput" placeholder="Cari data..." />
            </div>
          </div>

          <div className="pl-headerRight">
            <div className="pl-userChip">
              <div className="pl-avatar">👤</div>
              <div className="pl-userText">
                <div className="pl-userName">Peminjam</div>
                <div className="pl-userRole">Role: Peminjam</div>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="pl-content">
          <Outlet />
        </main>
      </section>
    </div>
  );
}
