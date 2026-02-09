import { useEffect, useState } from "react";
import "./PetugasPengembalian.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function readErr(res) {
  const text = await res.text();
  try {
    const j = JSON.parse(text);
    return j?.message || text || `HTTP ${res.status}`;
  } catch {
    return text || `HTTP ${res.status}`;
  }
}

export default function PetugasPengembalian() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/petugas/pengembalian`, { credentials: "include" });
      if (!res.ok) throw new Error(await readErr(res));
      const json = await res.json();
      setRows(Array.isArray(json) ? json : []);
    } catch (e) {
      setRows([]);
      setError(e?.message || "Gagal ambil data pengembalian");
    } finally {
      setLoading(false);
    }
  }

  async function terima(id) {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/petugas/pengembalian/${id}/terima`, {
        method: "PUT",
        credentials: "include",
      });
      if (!res.ok) throw new Error(await readErr(res));
      await load();
    } catch (e) {
      setError(e?.message || "Gagal memproses");
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="rk-wrap">
      <div className="rk-head">
        <h2>Pengembalian Masuk (Petugas)</h2>
        <button type="button" onClick={load} disabled={loading}>
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {error ? <div className="rk-error">{error}</div> : null}

      <div className="rk-card">
        {loading ? (
          <div className="rk-empty">Memuat...</div>
        ) : rows.length === 0 ? (
          <div className="rk-empty">Belum ada pengembalian menunggu.</div>
        ) : (
          <table className="rk-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Peminjam</th>
                <th>Alat</th>
                <th>Jumlah</th>
                <th>Tgl Kembali</th>
                <th>Kondisi</th>
                <th>Catatan</th>
                <th>Status</th>
                <th style={{ width: 140 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.peminjam_nama}</td>
                  <td>{r.nama_alat}</td>
                  <td>{r.jumlah}</td>
                  <td>{r.tanggal_kembali ? new Date(r.tanggal_kembali).toLocaleString("id-ID") : "-"}</td>
                  <td>{r.kondisi || "-"}</td>
                  <td>{r.catatan || "-"}</td>
                  <td>{r.status}</td>
                  <td>
                    <button type="button" disabled={busyId === r.id} onClick={() => terima(r.id)}>
                      {busyId === r.id ? "..." : "Terima"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
