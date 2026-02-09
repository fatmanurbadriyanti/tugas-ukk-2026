const express = require("express");
const router = express.Router();
const koneksi = require("../models/db");

// =======================
// GET: ambil semua kategori
// =======================
router.get("/kategori", (req, res) => {
  const sql = `
    SELECT id_kategori, nama_kategori
    FROM kategori_alat
    ORDER BY id_kategori DESC
  `;

  koneksi.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    return res.json(rows);
  });
});


// =======================
// POST: tambah kategori
// =======================
router.post("/kategori", (req, res) => {
  const { nama_kategori } = req.body;

  if (!nama_kategori || !nama_kategori.trim()) {
    return res.status(400).json({ success: false, message: "nama_kategori wajib diisi" });
  }

  const sql = "INSERT INTO kategori_alat (nama_kategori) VALUES (?)"; // ✅ ini yang benar
  koneksi.query(sql, [nama_kategori.trim()], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    return res.json({
      success: true,
      message: "Kategori berhasil ditambah ✅",
      id_kategori: result.insertId,
    });
  });
});


router.put("/kategori", (req, res) => {
  const { id_kategori, nama_kategori } = req.body;

  if (!id_kategori || !nama_kategori || !nama_kategori.trim()) {
    return res.status(400).json({
      success: false,
      message: "id_kategori & nama_kategori wajib diisi"
    });
  }

  const sql = `
    UPDATE kategori_alat
    SET nama_kategori = ?
    WHERE id_kategori = ?
  `;

  koneksi.query(sql, [nama_kategori.trim(), id_kategori], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Kategori tidak ditemukan"
      });
    }

    return res.json({
      success: true,
      message: "Kategori berhasil diupdate ✅"
    });
  });
});

router.delete("/kategori/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM kategori_alat WHERE id_kategori = ?";
  koneksi.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan" });
    }
    return res.json({ success: true, message: "Berhasil dihapus ✅" });
  });
});


module.exports = router;
