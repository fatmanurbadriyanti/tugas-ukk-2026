import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";

import PetugasLayout from "./components/PetugasLayout";
import PetugasDashboard from "./pages/PetugasDashboard";
import PetugasPeminjaman from "./pages/PetugasPeminjaman";
import PetugasPengembalian from "./pages/PetugasPengembalian.jsx";

import AdminLayout from "./components/AdminLayout.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import DataAlat from "./pages/DataAlat.jsx";
import AdminPeminjaman from "./pages/AdminPeminjaman.jsx";
import AdminPengembalian from "./pages/AdminPengembalian.jsx";

import PeminjamLayout from "./components/PeminjamLayout";
import PeminjamDashboard from "./pages/PeminjamDashboard";
import PeminjamAjukan from "./pages/PeminjamAjukan.jsx";
import PeminjamDaftarAlat from "./pages/PeminjamDaftarAlat.jsx";
import PeminjamPengembalian from "./pages/PeminjamPengembalian.jsx";

function ProtectedRoute({ allow, children }) {
  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") || "").trim().toLowerCase();

  if (!token) return <Navigate to="/login" replace />;
  if (!allow.includes(role)) return <Navigate to="/login" replace />;

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        {/* ================= PETUGAS ================= */}
        <Route
          path="/petugas"
          element={
            <ProtectedRoute allow={["petugas"]}>
              <PetugasLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<PetugasDashboard />} />
          <Route path="peminjaman" element={<PetugasPeminjaman />} />
          <Route path="pengembalian" element={<PetugasPengembalian />} />

        </Route>

        {/* ================= ADMIN ================= */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allow={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="alat" element={<DataAlat />} />
          <Route path="peminjaman" element={<AdminPeminjaman />} />
          <Route path="pengembalian" element={<AdminPengembalian />} />
        </Route>

        {/* ================= PEMINJAM ================= */}
        <Route
          path="/peminjam"
          element={
            <ProtectedRoute allow={["peminjam"]}>
              <PeminjamLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<PeminjamDashboard />} />
          <Route path="alat" element={<PeminjamDaftarAlat />} />
          <Route path="peminjaman" element={<PeminjamAjukan />} />
          <Route path="pengembalian" element={<PeminjamPengembalian />} />

        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
