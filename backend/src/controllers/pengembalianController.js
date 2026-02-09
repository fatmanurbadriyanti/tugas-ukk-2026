const db = require("../models/db");

// ==============================
// PEMINJAM: ambil yg sedang dipinjam
// GET /api/peminjam/peminjaman?nama=xxx
// ==============================
exports.getPeminjamDipinjam = (req, res) => {
  const nama = (req.query.nama || "").trim();
  if (!nama) return res.status(400).json({ message: "Query ?nama wajib" });

  const sql = `
    SELECT 
      p.id,
      p.alat_id,
      a.nama_alat,
      a.kategori,
      p.jumlah,
      p.tanggal_pinjam,
      p.status
    FROM peminjaman p
    JOIN alat a ON a.id = p.alat_id
    WHERE p.peminjam_nama = ?
      AND p.status = 'dipinjam'
    ORDER BY p.id DESC
  `;

  db.query(sql, [nama], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
};

// ==============================
// PEMINJAM: kembalikan
// POST /api/pengembalian
// body: { peminjaman_id, kondisi?, catatan? }
// ==============================
exports.kembalikan = (req, res) => {
  const peminjaman_id = Number(req.body.peminjaman_id);
  const kondisi = (req.body.kondisi || "").trim();
  const catatan = (req.body.catatan || "").trim();

  if (!peminjaman_id) {
    return res.status(400).json({ message: "peminjaman_id wajib" });
  }

  // ambil data peminjaman dulu
  db.query(
    "SELECT id, alat_id, peminjam_nama, jumlah, status FROM peminjaman WHERE id=?",
    [peminjaman_id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: err.message });
      if (rows.length === 0) return res.status(404).json({ message: "Peminjaman tidak ditemukan" });

      const p = rows[0];
      if (p.status !== "dipinjam") {
        return res.status(400).json({ message: "Hanya peminjaman status 'dipinjam' yang bisa dikembalikan" });
      }

      const alat_id = Number(p.alat_id);
      const qty = Number(p.jumlah);
      const nama = p.peminjam_nama;

      // 1) insert pengembalian (status menunggu -> masuk halaman petugas)
      db.query(
        `INSERT INTO pengembalian (peminjaman_id, alat_id, peminjam_nama, jumlah, tanggal_kembali, kondisi, catatan, status)
         VALUES (?, ?, ?, ?, NOW(), ?, ?, 'menunggu')`,
        [peminjaman_id, alat_id, nama, qty, kondisi || null, catatan || null],
        (err2, result) => {
          if (err2) return res.status(500).json({ message: err2.message });

          // 2) update peminjaman -> dikembalikan + tanggal_kembali
          db.query(
            "UPDATE peminjaman SET status='dikembalikan', tanggal_kembali=NOW() WHERE id=?",
            [peminjaman_id],
            (err3) => {
              if (err3) return res.status(500).json({ message: err3.message });

              // 3) balikin stok alat
              db.query(
                "UPDATE alat SET stok = stok + ? WHERE id=?",
                [qty, alat_id],
                (err4) => {
                  if (err4) return res.status(500).json({ message: err4.message });

                  res.status(201).json({
                    id: result.insertId,
                    message: "Berhasil mengajukan pengembalian (menunggu petugas)",
                    status: "menunggu",
                  });
                }
              );
            }
          );
        }
      );
    }
  );
};

// ==============================
// PETUGAS: list pengembalian menunggu
// GET /api/petugas/pengembalian
// ==============================
exports.getMenunggu = (req, res) => {
  const sql = `
    SELECT 
      k.id,
      k.peminjaman_id,
      k.alat_id,
      a.nama_alat,
      a.kategori,
      k.peminjam_nama,
      k.jumlah,
      k.tanggal_kembali,
      k.kondisi,
      k.catatan,
      k.status
    FROM pengembalian k
    JOIN alat a ON a.id = k.alat_id
    WHERE k.status = 'menunggu'
    ORDER BY k.id DESC
  `;

  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
};

// ==============================
// PETUGAS: terima pengembalian
// PUT /api/petugas/pengembalian/:id/terima
// ==============================
exports.terima = (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ message: "id tidak valid" });

  db.query("SELECT status FROM pengembalian WHERE id=?", [id], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    if (rows.length === 0) return res.status(404).json({ message: "Data pengembalian tidak ditemukan" });

    if (rows[0].status !== "menunggu") {
      return res.status(400).json({ message: "Pengembalian ini sudah diproses" });
    }

    db.query("UPDATE pengembalian SET status='diterima' WHERE id=?", [id], (err2) => {
      if (err2) return res.status(500).json({ message: err2.message });
      res.json({ message: "Pengembalian diterima." });
    });
  });
};
