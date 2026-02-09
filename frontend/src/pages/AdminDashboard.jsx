import React, { useEffect, useMemo, useState } from "react";
import "./AdminDashboard.css";

// ✅ BASE URL backend
const API_BASE = import.meta?.env?.VITE_API_BASE_URL || "http://localhost:3000";

// ✅ endpoint yang benar
const API = {
  alat: `${API_BASE}/api/alat`,
  peminjaman: `${API_BASE}/api/peminjaman`,
  pengembalian: `${API_BASE}/api/petugas/pengembalian`, // pakai route petugas yang sudah kita buat
  users: `${API_BASE}/api/users`,
};

function getToken() {
  return localStorage.getItem("token") || "";
}

async function fetchJSON(url, token) {
  const res = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.error)) ||
      (typeof data === "string" && data) ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

function pickArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (data && typeof data === "object") {
    for (const k of Object.keys(data)) {
      if (Array.isArray(data[k])) return data[k];
    }
  }
  return [];
}

function fmtDate(v) {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleString("id-ID");
}

export default function AdminDashboard() {
  const token = useMemo(() => getToken(), []);

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [stats, setStats] = useState({
    totalAlat: 0,
    dipinjam: 0,
    pengembalian: 0,
    totalUser: 0,
  });

  const [recent, setRecent] = useState([]); // aktivitas terbaru

  const loadStats = async () => {
    setLoading(true);
    setErr("");

    try {
      const [alatRes, pinRes, kembaliRes, userRes] = await Promise.all([
        fetchJSON(API.alat, token),
        fetchJSON(API.peminjaman, token),
        fetchJSON(API.pengembalian, token),
        fetchJSON(API.users, token),
      ]);

      const alat = pickArray(alatRes);
      const peminjaman = pickArray(pinRes);
      const pengembalian = pickArray(kembaliRes);
      const users = pickArray(userRes);

      // ✅ hitung dipinjam berdasarkan status yang benar
      const dipinjamCount = peminjaman.filter(
        (p) => (p.status || "").toLowerCase() === "dipinjam"
      ).length;

      // ✅ aktivitas terbaru dari peminjaman (ambil 5 terbaru)
      const recentList = [...peminjaman]
        .sort((a, b) => (b.id || 0) - (a.id || 0))
        .slice(0, 5);

      setStats({
        totalAlat: alat.length,
        dipinjam: dipinjamCount,
        pengembalian: pengembalian.length,
        totalUser: users.length,
      });

      setRecent(recentList);
    } catch (e) {
      setErr(e?.message || "Gagal load ringkasan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="pma-dash">
      <div className="pma-headrow">
        <h1 className="pma-h1">Ringkasan Data</h1>
        <button className="pma-refresh" onClick={loadStats} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {err ? (
        <div className="pma-err">
          <b>Error:</b> {err}
          <div className="pma-errhint">
            Cek: backend jalan di <code>{API_BASE}</code> dan endpoint benar.
          </div>
        </div>
      ) : null}

      <div className="pma-cards">
        <div className="pma-card c1">
          <div className="pma-card-title">Total Alat</div>
          <div className="pma-card-value">{stats.totalAlat}</div>
        </div>

        <div className="pma-card c2">
          <div className="pma-card-title">Dipinjam</div>
          <div className="pma-card-value">{stats.dipinjam}</div>
        </div>

        <div className="pma-card c3">
          <div className="pma-card-title">Pengembalian</div>
          <div className="pma-card-value">{stats.pengembalian}</div>
        </div>

        <div className="pma-card c4">
          <div className="pma-card-title">Total User</div>
          <div className="pma-card-value">{stats.totalUser}</div>
        </div>
      </div>

      <div className="pma-panel">
        <div className="pma-panel-title">Aktivitas Terbaru</div>

        {recent.length === 0 ? (
          <div style={{ padding: "12px 0", opacity: 0.8 }}>
            Belum ada aktivitas peminjaman.
          </div>
        ) : (
          <div style={{ paddingTop: 10 }}>
            {recent.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    #{p.id} • {p.peminjam_nama} • {p.nama_alat || `alat_id:${p.alat_id}`}
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.8 }}>
                    Jumlah: {p.jumlah} • Status: {p.status}
                  </div>
                </div>

                <div style={{ fontSize: 13, opacity: 0.8, textAlign: "right" }}>
                  <div>Ajukan: {fmtDate(p.tanggal_ajuan)}</div>
                  <div>Pinjam: {fmtDate(p.tanggal_pinjam)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
