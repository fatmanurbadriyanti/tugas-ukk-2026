import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./AdminLayout.css";

export default function AdminLayout() {
  const navigate = useNavigate();

  // ambil user dari localStorage (hasil login)
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }) => `pl-link ${isActive ? "active" : ""}`;

  return (
    <div className="pl-wrap">
      {/* SIDEBAR */}
      <aside className="pl-sidebar">
        <div className="pl-brand">
          <div className="pl-badge">A</div>
          <div className="pl-brandText">
            <div className="pl-brandTitle">ADMIN</div>
            <div className="pl-brandSub">Aplikasi Peminjaman Laptop</div>
          </div>
        </div>

        <nav className="pl-nav">
          <NavLink to="/admin" end className={linkClass}>
            Dashboard
          </NavLink>

          {/* ✅ GANTI KATEGORI -> DATA ALAT */}
          <NavLink to="/admin/alat" className={linkClass}>
            Data Alat
          </NavLink>

          <NavLink to="/admin/peminjaman" className={linkClass}>
            Peminjaman
          </NavLink>

          <NavLink to="/admin/pengembalian" className={linkClass}>
            Pengembalian
          </NavLink>

          {/* (opsional) kalau suatu saat kamu bikin kategori lagi, tinggal aktifkan */}
          {/*
          <NavLink to="/admin/kategori" className={linkClass}>
            Kategori Alat
          </NavLink>
          */}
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
              <input
                className="pl-searchInput"
                placeholder="Cari data..."
                // search belum dipakai, tapi tidak error
                onChange={() => {}}
              />
            </div>
          </div>

          <div className="pl-headerRight">
            <div className="pl-userChip">
              <div className="pl-avatar">👤</div>
              <div className="pl-userText">
                <div className="pl-userName">
                  {user?.name || user?.nama || user?.username || "Admin"}
                </div>
                <div className="pl-userRole">
                  Role: {(user?.role || user?.level || "admin").toString()}
                </div>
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
