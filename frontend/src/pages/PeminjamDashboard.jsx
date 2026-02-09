import { useEffect, useState } from "react";
import "./PeminjamDashboard.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function PeminjamDashboard() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/peminjaman`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const text = await res.text();
      let json = [];
      try {
        json = text ? JSON.parse(text) : [];
      } catch {
        json = [];
      }

      if (!res.ok) {
        const msg = (json?.message || json?.error) ?? text ?? "Gagal ambil data peminjaman";
        throw new Error(msg);
      }

      setRows(Array.isArray(json) ? json : []);
    } catch (e) {
      setError(e.message || "Server tidak bisa diakses");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = (val) => {
    if (!val) return "-";
    // biar aman kalau val sudah string tanggal
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val);
    return d.toLocaleDateString("id-ID");
  };

  const statusClass = (s) => {
    const x = String(s || "").toLowerCase();
    if (x.includes("setuju") || x.includes("disetujui")) return "status approved";
    if (x.includes("tolak") || x.includes("ditolak")) return "status rejected";
    if (x.includes("kembali") || x.includes("selesai")) return "status done";
    return "status pending"; // menunggu/diproses
  };

  return (
    <div className="pd-wrap">
      <div className="pd-head">
        <div>
          <h2 className="pd-title">Riwayat Peminjaman</h2>
          <p className="pd-sub">Data peminjaman yang pernah kamu ajukan.</p>
        </div>

        <button className="pd-btn" onClick={load} disabled={loading}>
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {error && <div className="pd-alert error">{error}</div>}

      <div className="pd-card">
        <div className="pd-cardTop">
          <div className="pd-chip">
            Total: <b>{rows.length}</b>
          </div>
        </div>

        <div className="pd-tableWrap">
          <table className="pd-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>No</th>
                <th>Nama Alat</th>
                <th style={{ width: 140 }}>Jumlah</th>
                <th style={{ width: 170 }}>Tgl Pinjam</th>
                <th style={{ width: 170 }}>Tgl Kembali</th>
                <th style={{ width: 160 }}>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="pd-empty">
                    Memuat data...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="pd-empty">
                    Belum ada peminjaman.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id ?? idx}>
                    <td className="pd-no">{idx + 1}</td>
                    <td>
                      <div className="pd-mainCell">
                        <div className="pd-name">{r.nama_alat ?? r.alat_nama ?? "-"}</div>
                        <div className="pd-meta">Peminjam: {r.peminjam_nama ?? "-"}</div>
                      </div>
                    </td>
                    <td>{r.jumlah ?? 1}</td>
                    <td>{formatDate(r.tanggal_pinjam ?? r.created_at)}</td>
                    <td>{formatDate(r.tanggal_kembali ?? r.tgl_kembali)}</td>
                    <td>
                      <span className={statusClass(r.status)}>{r.status ?? "menunggu"}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pd-note">
          Jika status <b>menunggu</b>, tunggu petugas menyetujui/menolak.
        </div>
      </div>
    </div>
  );
}
