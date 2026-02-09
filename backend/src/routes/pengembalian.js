const express = require("express");
const router = express.Router();
const db = require("../models/db");

// helper: ambil data pengembalian (list yang sudah dikembalikan)
function listPengembalian(req, res) {
  const sql = `
    SELECT 
      p.id,
      p.alat_id,
      a.nama_alat,
      a.kategori,
      p.peminjam_nama,
      p.jumlah,
      p.tanggal_pinjam,
      p.tanggal_kembali,
      p.status
    FROM peminjaman p
    JOIN alat a ON a.id = p.alat_id
    WHERE p.status = 'dikembalikan'
    ORDER BY p.tanggal_kembali DESC, p.id DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    return res.json(rows);
  });
}

// ✅ endpoint lama (tetap)
router.get("/pengembalian", listPengembalian);

// ✅ endpoint yang frontend kamu minta (biar konek, hilang Cannot GET)
router.get("/petugas/pengembalian", listPengembalian);

module.exports = router;
