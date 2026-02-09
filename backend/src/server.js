const express = require("express");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ===== API routes =====
const alatRoutes = require("./routes/alat");
app.use("/api", alatRoutes);

// ===== Serve React build (biar bisa "klik" routing React) =====
// pastikan nanti kamu build frontend ke folder "client/dist" atau "client/build"
const FRONTEND_BUILD = path.join(__dirname, "client", "dist"); // Vite: dist
app.use(express.static(FRONTEND_BUILD));

// fallback untuk React Router (SEMUA route non-API balik ke index.html)
app.get("*", (req, res) => {
  // jangan ganggu endpoint /api
  if (req.originalUrl.startsWith("/api")) {
    return res.status(404).json({ message: "API endpoint tidak ditemukan" });
  }
  res.sendFile(path.join(FRONTEND_BUILD, "index.html"));
});

app.listen(3000, () => console.log("Backend running: http://localhost:3000"));
