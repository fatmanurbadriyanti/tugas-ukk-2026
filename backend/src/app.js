const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.use(express.json());

// koneksi DB
require("./models/db");

// ✅ test biar yakin server bener-bener hidup
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Backend jalan ✅" });
});

// routes
app.use("/api", require("./routes/user"));
app.use("/api", require("./routes/kategori"));
app.use("/api", require("./routes/alat"));
app.use("/api", require("./routes/peminjaman"));
app.use("/api", require("./routes/pengembalian")); 
app.use("/api", require("./routes/dashboard"));


app.use("/api", (req, res) => {
  res.status(404).json({ message: `Route tidak ditemukan: ${req.method} ${req.originalUrl}` });
});

app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
});
