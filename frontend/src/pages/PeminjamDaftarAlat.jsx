import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
const API = `${API_BASE}/api/alat`;

async function readErr(res) {
  const text = await res.text();
  try {
    const j = JSON.parse(text);
    return j?.message || text || `HTTP ${res.status}`;
  } catch {
    return text || `HTTP ${res.status}`;
  }
}

export default function PeminjamDaftarAlat() {
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const url = q.trim() ? `${API}?q=${encodeURIComponent(q.trim())}` : API;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(await readErr(res));
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="pda-wrap">
      <div className="pda-head">
        <h2>Daftar Alat (Dari Admin)</h2>

        <div className="pda-actions">
          <input
            className="pda-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari alat/kategori..."
          />
          <button type="button" onClick={load} disabled={loading}>
            {loading ? "Memuat..." : "Cari / Refresh"}
          </button>
        </div>
      </div>

      {error ? <div className="pda-error">{error}</div> : null}

      <div className="pda-card">
        {loading ? (
          <div className="pda-empty">Memuat...</div>
        ) : rows.length === 0 ? (
          <div className="pda-empty">Belum ada alat.</div>
        ) : (
          <table className="pda-table">
            <thead>
              <tr>
                <th>Nama Alat</th>
                <th>Kategori</th>
                <th>Stok</th>
                <th style={{ width: 140 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.nama_alat}</td>
                  <td>{r.kategori}</td>
                  <td>{r.stok}</td>
                  <td>
                    <button
                      type="button"
                      disabled={(r.stok ?? 0) <= 0}
                      onClick={() => nav(`/peminjam/peminjaman?alat_id=${r.id}`)}
                    >
                      Pinjam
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
