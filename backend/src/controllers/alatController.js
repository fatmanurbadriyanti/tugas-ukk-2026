const db = require("../models/db");

// GET /api/alat  (dipakai admin & peminjam)
// optional: /api/alat?q=kata
exports.getAll = (req, res) => {
  const q = (req.query.q || "").trim();

  let sql = `SELECT id, nama_alat, kategori, stok FROM alat`;
  const params = [];

  if (q) {
    sql += ` WHERE nama_alat LIKE ? OR kategori LIKE ?`;
    params.push(`%${q}%`, `%${q}%`);
  }

  sql += ` ORDER BY id DESC`;

  db.query(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows); // array
  });
};

// (biarin fungsi lain kamu yang sudah ada)
exports.create = (req, res) => {
  const { nama_alat, kategori, stok } = req.body || {};
  if (!nama_alat || !kategori) return res.status(400).json({ message: "nama_alat & kategori wajib" });

  const s = Number(stok ?? 0);
  db.query(
    "INSERT INTO alat (nama_alat, kategori, stok) VALUES (?, ?, ?)",
    [nama_alat, kategori, s],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      res.status(201).json({ id: result.insertId, message: "Alat ditambah" });
    }
  );
};

exports.update = (req, res) => {
  const id = Number(req.params.id);
  const { nama_alat, kategori, stok } = req.body || {};
  const s = Number(stok ?? 0);

  db.query(
    "UPDATE alat SET nama_alat=?, kategori=?, stok=? WHERE id=?",
    [nama_alat, kategori, s, id],
    (err) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ message: "Alat diupdate" });
    }
  );
};

exports.remove = (req, res) => {
  const id = Number(req.params.id);
  db.query("DELETE FROM alat WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: "Alat dihapus" });
  });
};
