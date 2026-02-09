import { useEffect, useState } from "react";

const API = "http://localhost:3000/api/peminjaman";

export default function DataPeminjaman() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const res = await fetch(API);
      if (!res.ok) throw new Error("Gagal ambil data peminjaman");
      const data = await res.json();
      setRows(data);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const formatTanggal = (iso) => {
    if (!iso) return "-";
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Peminjaman</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <table
        border="1"
        cellPadding="10"
        style={{ width: "100%", borderCollapse: "collapse" }}
      >
        <thead>
          <tr>
            <th>#</th>
            <th>User</th>
            <th>Barang</th>
            <th>Jumlah</th>
            <th>Stok Sisa</th>
            <th>Tanggal</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={7} align="center">
                Belum ada peminjaman
              </td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>{r.peminjam_nama}</td>
                <td>{r.nama_alat}</td>
                <td>{r.jumlah}</td>
                <td>{r.stok_sisa}</td>
                <td>{formatTanggal(r.tanggal_pinjam)}</td>
                <td>{r.status}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
