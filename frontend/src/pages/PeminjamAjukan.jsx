import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "./PeminjamAjukan.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function readError(res) {
  const text = await res.text();
  try {
    const j = JSON.parse(text);
    return j?.message || text || `HTTP ${res.status}`;
  } catch {
    return text || `HTTP ${res.status}`;
  }
}

export default function PeminjamAjukan() {
  const nav = useNavigate();
  const [sp] = useSearchParams();

  const [alatId, setAlatId] = useState("");
  const [nama, setNama] = useState("");
  const [jumlah, setJumlah] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ambil alat_id dari query param (hasil klik "Pilih" di daftar alat)
  useEffect(() => {
    const fromQuery = sp.get("alat_id");
    if (fromQuery) setAlatId(String(fromQuery));
  }, [sp]);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/peminjaman`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          alat_id: Number(alatId),
          peminjam_nama: (nama || "").trim(),
          jumlah: Number(jumlah),
        }),
      });

      if (!res.ok) throw new Error(await readError(res));

      // setelah ajukan, pindah ke halaman peminjam dulu (lebih bener)
      // kalau kamu tetap MAU pindah ke petugas, ganti ke "/petugas/peminjaman"
      nav("/peminjam", { replace: true });
    } catch (e2) {
      setError(e2?.message || "Gagal mengajukan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pa-wrap">
      <h2>Ajukan Peminjaman</h2>

      {error ? <div className="pa-error">{error}</div> : null}

      <form className="pa-form" onSubmit={submit}>
        <label>
          ID Alat
          <input
            value={alatId}
            onChange={(e) => setAlatId(e.target.value)}
            placeholder="contoh: 1"
            inputMode="numeric"
          />
        </label>

        <label>
          Nama Peminjam
          <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" />
        </label>

        <label>
          Jumlah
          <input
            type="number"
            min={1}
            value={jumlah}
            onChange={(e) => setJumlah(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Mengirim..." : "Ajukan"}
        </button>
      </form>

      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={() => nav("/peminjam/alat")}>
          Lihat Daftar Alat
        </button>
      </div>
    </div>
  );
}
