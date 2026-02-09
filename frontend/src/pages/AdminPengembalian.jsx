import { useEffect, useState } from "react";


const API = "http://localhost:3000/api/pengembalian";

export default function AdminPengembalian() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  // ambil data pengembalian
  const load = async () => {
    try {
      setError("");

      const res = await fetch(API);
      if (!res.ok) throw new Error("Gagal mengambil data pengembalian");

      const data = await res.json();
      setRows(data);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="peminjamanWrap">
      <h2 className="peminjamanTitle">Pengembalian</h2>

      {error && <p className="errMsg">{error}</p>}

      <div className="tableCard">
        <div className="tableScroll">
          <table className="peminjamanTable">
            <thead>
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Barang</th>
                <th>Tanggal Kembali</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan="5" className="peminjamanEmpty">
                    Belum ada data pengembalian
                  </td>
                </tr>
              ) : (
                rows.map((item, i) => (
                  <tr key={item.id}>
                    {/* nomor */}
                    <td>{i + 1}</td>

                    {/* ✅ nama peminjam */}
                    <td>{item.peminjam_nama}</td>

                    {/* ✅ nama alat */}
                    <td>{item.nama_alat}</td>

                    {/* ✅ tanggal kembali */}
                    <td>
                      {item.tanggal_kembali
                        ? new Date(item.tanggal_kembali).toLocaleString()
                        : "-"}
                    </td>

                    {/* status */}
                    <td>
                      <span className="statusBadge statusKembali">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
