import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./PetugasLayout.css";

export default function PetugasLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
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
            <div className="pl-brandTitle">PETUGAS</div>
            <div className="pl-brandSub">Aplikasi Peminjaman</div>
          </div>
        </div>

        <nav className="pl-nav">
          <NavLink to="/petugas" end className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}>
            Dashboard
          </NavLink>
          <NavLink to="/petugas/peminjaman" className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}>
            Menyetujui Peminjaman
          </NavLink>
          <NavLink to="/petugas/pengembalian" className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}>
            Memantau Pengembalian
          </NavLink>
          <NavLink to="/petugas/laporan" className={({ isActive }) => `pl-link ${isActive ? "active" : ""}`}>
            Mencetak Laporan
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
                <div className="pl-userName">Petugas</div>
                <div className="pl-userRole">Role: Petugas</div>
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
