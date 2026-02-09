const mysql = require("mysql2");


const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", 
  database: "alat_peminjaman", 
});


db.connect((err) => {
  if (err) {
    console.log("❌ Database gagal terkoneksi!");
    console.log("Error:", err.message);
  } else {
    console.log("✅ Database berhasil terkoneksi ke MySQL");
  }
});

module.exports = db;
