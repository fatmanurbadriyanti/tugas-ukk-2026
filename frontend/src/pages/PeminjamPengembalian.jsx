import { useEffect, useState } from "react";
import "./PeminjamPengembalian.css";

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

export default function PeminjamPengembalian() {
  // pakai nama dari localStorage kalau ada
  const savedNama = (localStorage.getItem("nama") || "").trim();

  const [nama, setNama] = useState(savedNama);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      if (!nama.trim()) {
        setRows([]);
        setError("Nama peminjam kosong. Isi dulu nama peminjam.");
        return;
      }
      const url = `${API_BASE}/api/peminjam/peminjaman?nama=${encodeURIComponent(nama.trim())}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(await readErr(res));
      const json = await res.json();
      setRows(Array.isArray(json) ? json : []);
    } catch (e) {
      setRows([]);
      setError(e?.message || "Gagal ambil data");
    } finally {
      setLoading(false);
    }
  }

  async function kembalikan(peminjaman_id) {
    setBusyId(peminjaman_id);
    setError("");
    try {
      const kondisi = prompt("Kondisi barang? (contoh: baik/rusak)", "baik") || "";
      const catatan = prompt("Catatan (opsional):", "") || "";

      const res = await fetch(`${API_BASE}/api/pengembalian`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ peminjaman_id, kondisi, catatan }),
      });

      if (!res.ok) throw new Error(await readErr(res));

      await load();
      alert("Pengembalian dikirim. Menunggu petugas.");
    } catch (e) {
      setError(e?.message || "Gagal mengembalikan");
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    if (nama.trim()) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pg-wrap">
      <div className="pg-head">
        <h2>Pengembalian (Peminjam)</h2>

        <div className="pg-filter">
          <input
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama peminjam (harus sama seperti saat meminjam)"
          />
          <button type="button" onClick={load} disabled={loading}>
            {loading ? "Memuat..." : "Tampilkan"}
          </button>
        </div>
      </div>

      {error ? <div className="pg-error">{error}</div> : null}

      <div className="pg-card">
        {loading ? (
          <div className="pg-empty">Memuat...</div>
        ) : rows.length === 0 ? (
          <div className="pg-empty">Tidak ada pinjaman aktif (status dipinjam).</div>
        ) : (
          <table className="pg-table">
            <thead>
              <tr>
                <th>ID Pinjam</th>
                <th>Alat</th>
                <th>Kategori</th>
                <th>Jumlah</th>
                <th>Tgl Pinjam</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.nama_alat}</td>
                  <td>{r.kategori}</td>
                  <td>{r.jumlah}</td>
                  <td>{r.tanggal_pinjam ? new Date(r.tanggal_pinjam).toLocaleString("id-ID") : "-"}</td>
                  <td>{r.status}</td>
                  <td>
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => kembalikan(r.id)}
                    >
                      {busyId === r.id ? "..." : "Kembalikan"}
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
