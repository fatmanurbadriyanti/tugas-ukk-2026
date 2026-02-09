const express = require("express");
const router = express.Router();
const db = require("../models/db");

router.get("/admin/dashboard", (req, res) => {
  const sqlTotalAlat = `SELECT COUNT(*) AS total_alat FROM alat`;
  const sqlDipinjam  = `SELECT COUNT(*) AS dipinjam FROM peminjaman WHERE status='dipinjam'`;
  const sqlKembali   = `SELECT COUNT(*) AS pengembalian FROM peminjaman WHERE status='dikembalikan'`;
  const sqlUser      = `SELECT COUNT(*) AS total_user FROM users`;

  db.query(sqlTotalAlat, (e1, r1) => {
    if (e1) return res.status(500).json({ message: e1.message });

    db.query(sqlDipinjam, (e2, r2) => {
      if (e2) return res.status(500).json({ message: e2.message });

      db.query(sqlKembali, (e3, r3) => {
        if (e3) return res.status(500).json({ message: e3.message });

        db.query(sqlUser, (e4, r4) => {
          if (e4) return res.status(500).json({ message: e4.message });

          res.json({
            total_alat: r1[0].total_alat,
            dipinjam: r2[0].dipinjam,
            pengembalian: r3[0].pengembalian,
            total_user: r4[0].total_user,
          });
        });
      });
    });
  });
});

module.exports = router;
