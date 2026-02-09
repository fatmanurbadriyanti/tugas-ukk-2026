const express = require("express");
const router = express.Router();
const db = require("../models/db");

// ==============================
// ADMIN: GET semua peminjaman
// GET /api/peminjaman
// ==============================
router.get("/peminjaman", (req, res) => {
  const sql = `
    SELECT 
      p.id,
      p.alat_id,
      a.nama_alat,
      a.kategori,
      a.stok AS stok_sisa,
      p.peminjam_nama,
      p.jumlah,
      p.tanggal_ajuan,
      p.tanggal_pinjam,
      p.tanggal_kembali,
      p.status
    FROM peminjaman p
    JOIN alat a ON a.id = p.alat_id
    ORDER BY p.id DESC
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

// ==============================
// PETUGAS: GET pengajuan menunggu
// GET /api/petugas/peminjaman
// ==============================
router.get("/petugas/peminjaman", (req, res) => {
  const sql = `
    SELECT 
      p.id,
      p.alat_id,
      a.nama_alat,
      a.kategori,
      a.stok AS stok_sisa,
      p.peminjam_nama,
      p.jumlah,
      p.tanggal_ajuan,
      p.status
    FROM peminjaman p
    JOIN alat a ON a.id = p.alat_id
    WHERE p.status = 'menunggu'
    ORDER BY p.id DESC
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

// ==============================
// PEMINJAM: GET pinjaman aktif (status dipinjam)
// GET /api/peminjaman/aktif?peminjam_nama=Nama
// ==============================
router.get("/peminjaman/aktif", (req, res) => {
  const nama = (req.query.peminjam_nama || "").trim();
  if (!nama) return res.status(400).json({ message: "peminjam_nama wajib" });

  const sql = `
    SELECT 
      p.id,
      p.alat_id,
      a.nama_alat,
      a.kategori,
      p.peminjam_nama,
      p.jumlah,
      p.tanggal_pinjam,
      p.status
    FROM peminjaman p
    JOIN alat a ON a.id = p.alat_id
    WHERE p.status='dipinjam'
      AND p.peminjam_nama=?
    ORDER BY p.id DESC
  `;

  db.query(sql, [nama], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

// ==============================
// PEMINJAM: POST ajukan peminjaman
// POST /api/peminjaman
// ==============================
router.post("/peminjaman", (req, res) => {
  const idAlat = Number(req.body.alat_id);
  const nama = (req.body.peminjam_nama || "").trim();
  const qty = Number(req.body.jumlah);

  if (!idAlat || !nama || !Number.isFinite(qty) || qty <= 0) {
    return res.status(400).json({
      message: "alat_id, peminjam_nama, jumlah wajib (jumlah > 0)",
    });
  }

  db.query("SELECT stok FROM alat WHERE id=?", [idAlat], (err, alatRows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (alatRows.length === 0) return res.status(404).json({ message: "Alat tidak ditemukan" });

    const stok = Number(alatRows[0].stok);
    if (stok < qty) return res.status(400).json({ message: `Stok tidak cukup. Sisa: ${stok}` });

    db.query(
      "INSERT INTO peminjaman (alat_id, peminjam_nama, jumlah, status, tanggal_ajuan) VALUES (?, ?, ?, 'menunggu', NOW())",
      [idAlat, nama, qty],
      (err2, result) => {
        if (err2) return res.status(500).json({ message: err2.message });
        res.status(201).json({
          id: result.insertId,
          message: "Pengajuan berhasil, menunggu persetujuan",
          status: "menunggu",
        });
      }
    );
  });
});

// ==============================
// PETUGAS: PUT setujui
// PUT /api/petugas/peminjaman/:id/setujui
// ==============================
router.put("/petugas/peminjaman/:id/setujui", (req, res) => {
  const id = Number(req.params.id);

  db.query("SELECT alat_id, jumlah, status FROM peminjaman WHERE id=?", [id], (err, pRows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (pRows.length === 0) return res.status(404).json({ message: "Pengajuan tidak ditemukan" });

    if (pRows[0].status !== "menunggu") {
      return res.status(400).json({ message: "Pengajuan ini sudah diproses" });
    }

    const alat_id = Number(pRows[0].alat_id);
    const qty = Number(pRows[0].jumlah);

    db.query("SELECT stok FROM alat WHERE id=?", [alat_id], (err2, alatRows) => {
      if (err2) return res.status(500).json({ message: err2.message });
      if (alatRows.length === 0) return res.status(404).json({ message: "Alat tidak ditemukan" });

      const stok = Number(alatRows[0].stok);
      if (stok < qty) return res.status(400).json({ message: `Stok tidak cukup. Sisa: ${stok}` });

      db.query(
        "UPDATE peminjaman SET status='dipinjam', tanggal_pinjam=NOW() WHERE id=?",
        [id],
        (err3) => {
          if (err3) return res.status(500).json({ message: err3.message });

          db.query("UPDATE alat SET stok = stok - ? WHERE id=?", [qty, alat_id], (err4) => {
            if (err4) return res.status(500).json({ message: err4.message });
            res.json({ message: "Disetujui. Status jadi dipinjam." });
          });
        }
      );
    });
  });
});

// ==============================
// PETUGAS: PUT tolak
// PUT /api/petugas/peminjaman/:id/tolak
// ==============================
router.put("/petugas/peminjaman/:id/tolak", (req, res) => {
  const id = Number(req.params.id);

  db.query("SELECT status FROM peminjaman WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (rows.length === 0) return res.status(404).json({ message: "Pengajuan tidak ditemukan" });

    if (rows[0].status !== "menunggu") {
      return res.status(400).json({ message: "Pengajuan ini sudah diproses" });
    }

    db.query("UPDATE peminjaman SET status='ditolak' WHERE id=?", [id], (err2) => {
      if (err2) return res.status(500).json({ message: err2.message });
      res.json({ message: "Ditolak." });
    });
  });
});

module.exports = router;
