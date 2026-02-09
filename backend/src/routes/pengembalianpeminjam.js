const express = require("express");
const router = express.Router();
const pengembalianController = require("../controllers/pengembalianController");

// PEMINJAM: list pinjaman aktif (status dipinjam) berdasarkan nama
// GET /api/peminjam/peminjaman?nama=xxx
router.get("/peminjam/peminjaman", pengembalianController.getPeminjamDipinjam);

// PEMINJAM: kembalikan
// POST /api/pengembalian
router.post("/pengembalian", pengembalianController.kembalikan);

// PETUGAS: list pengembalian menunggu
// GET /api/petugas/pengembalian
router.get("/petugas/pengembalian", pengembalianController.getMenunggu);

// PETUGAS: terima pengembalian
// PUT /api/petugas/pengembalian/:id/terima
router.put("/petugas/pengembalian/:id/terima", pengembalianController.terima);

module.exports = router;
