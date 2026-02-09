const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",           // isi kalau ada
  database: "alat_peminjaman", // GANTI sesuai database kamu
});

db.connect((err) => {
  if (err) console.log("❌ MySQL gagal:", err.message);
  else console.log("✅ MySQL terhubung");
});

module.exports = db;
