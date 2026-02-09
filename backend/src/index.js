require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

/* ==============================
   GET DATA PEMINJAMAN (TABEL)
================================ */
app.get("src/app.js", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        l.id,
        u.name AS borrower,
        p.code AS laptop_code,
        p.brand,
        p.model,
        l.borrow_date,
        l.due_date,
        l.status,
        l.note
      FROM loans l
      JOIN users u ON u.id = l.user_id
      JOIN laptops p ON p.id = l.laptop_id
      ORDER BY l.id DESC
    `);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ==============================
   POST TAMBAH PEMINJAMAN
================================ */
app.post("/api/loans", async (req, res) => {
  const { user_id, laptop_id, due_date, note } = req.body;

  if (!user_id || !laptop_id || !due_date) {
    return res.status(400).json({ error: "Data wajib lengkap" });
  }

  try {
    // insert loan
    await db.query(
      `INSERT INTO loans (user_id, laptop_id, due_date, note)
       VALUES (?, ?, ?, ?)`,
      [user_id, laptop_id, due_date, note]
    );

    // update status laptop
    await db.query(
      `UPDATE laptops SET status='BORROWED' WHERE id=?`,
      [laptop_id]
    );

    res.json({ message: "Peminjaman berhasil disimpan" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ==============================
   RUN SERVER
================================ */
app.listen(5000, () => {
  console.log("Backend jalan di http://localhost:3000");
});
