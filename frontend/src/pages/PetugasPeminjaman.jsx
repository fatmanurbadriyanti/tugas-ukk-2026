import { useEffect, useMemo, useState } from "react";
import "./PetugasPeminjaman.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

function formatTanggal(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("id-ID", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// biar error dari backend kebaca rapi
async function readError(res) {
  const text = await res.text();
  try {
    const j = JSON.parse(text);
    return j?.message || text || `HTTP ${res.status}`;
  } catch {
    return text || `HTTP ${res.status}`;
  }
}

export default function PetugasPeminjaman() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const urlMenunggu = useMemo(() => `${API_BASE}/api/petugas/peminjaman`, [API_BASE]);
  const urlSetujui = (id) => `${API_BASE}/api/petugas/peminjaman/${id}/setujui`;
  const urlTolak = (id) => `${API_BASE}/api/petugas/peminjaman/${id}/tolak`;

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(urlMenunggu, { credentials: "include" });
      if (!res.ok) throw new Error(await readError(res));

      const json = await res.json(); // backend kirim array langsung
      setRows(Array.isArray(json) ? json : []);
    } catch (e) {
      setRows([]);
      setError(e?.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  async function aksi(id, type) {
    setBusyId(id);
    setError("");
    try {
      const targetUrl = type === "setujui" ? urlSetujui(id) : urlTolak(id);

      const res = await fetch(targetUrl, {
        method: "PUT",
        credentials: "include",
      });
      if (!res.ok) throw new Error(await readError(res));

      await load();
    } catch (e) {
      setError(e?.message || "Gagal memproses");
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pp-wrap">
      <div className="pp-head">
        <div>
          <h2 className="pp-title">Menyetujui Peminjaman</h2>
          <p className="pp-sub">
            Daftar pengajuan peminjaman yang sedang <b>menunggu</b> persetujuan petugas.
          </p>
        </div>

        <button className="pp-refresh" type="button" onClick={load} disabled={loading}>
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {error ? <div className="pp-error">{error}</div> : null}

      <div className="pp-card">
        {loading ? (
          <div className="pp-empty">Memuat data...</div>
        ) : rows.length === 0 ? (
          <div className="pp-empty">Tidak ada pengajuan menunggu.</div>
        ) : (
          <table className="pp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Peminjam</th>
                <th>Alat</th>
                <th>Jumlah</th>
                <th>Tanggal Pinjam</th>
                <th>Status</th>
                <th style={{ width: 220 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.peminjam_nama || "-"}</td>
                  <td>{r.nama_alat || "-"}</td>
                  <td>{r.jumlah ?? "-"}</td>
                  <td>{formatTanggal(r.tanggal_pinjam)}</td>
                  <td>
                    <span className="pp-badge">{r.status}</span>
                  </td>
                  <td>
                    <div className="pp-actions">
                      <button
                        className="pp-btn ok"
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => aksi(r.id, "setujui")}
                      >
                        {busyId === r.id ? "..." : "Setujui"}
                      </button>
                      <button
                        className="pp-btn no"
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => aksi(r.id, "tolak")}
                      >
                        {busyId === r.id ? "..." : "Tolak"}
                      </button>
                    </div>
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
