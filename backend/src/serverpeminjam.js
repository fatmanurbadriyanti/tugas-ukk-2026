const http = require("http");
const url = require("url");
const db = require("./models/db");

// ===== helpers =====
function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        resolve(null);
      }
    });
  });
}

function notFound(res) {
  send(res, 404, { message: "Route tidak ditemukan" });
}

// ===== server =====
const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 200, { ok: true });

  const parsed = url.parse(req.url, true);
  const path = parsed.pathname;

  // ROOT
  if (req.method === "GET" && path === "/") {
    return send(res, 200, { message: "Backend Node Dasar OK" });
  }

  // =========================
  // ALAT
  // =========================
  // GET /api/alat
  if (req.method === "GET" && path === "/api/alat") {
    return db.query("SELECT * FROM alat ORDER BY id DESC", (err, rows) => {
      if (err) return send(res, 500, { message: err.message });
      return send(res, 200, rows);
    });
  }

  // =========================
  // PEMINJAM AJUKAN (MENUNGGU)
  // =========================
  // POST /api/peminjaman  { alat_id, peminjam_nama, jumlah }
  if (req.method === "POST" && path === "/api/peminjaman") {
    const body = await parseBody(req);
    if (!body) return send(res, 400, { message: "Body harus JSON valid" });

    const alat_id = Number(body.alat_id);
    const peminjam_nama = (body.peminjam_nama || "").trim();
    const jumlah = Number(body.jumlah);

    if (!alat_id || !peminjam_nama || !Number.isFinite(jumlah) || jumlah <= 0) {
      return send(res, 400, { message: "alat_id, peminjam_nama, jumlah wajib" });
    }

    // cek alat + stok cukup (stok belum dikurangi saat menunggu)
    db.query("SELECT stok FROM alat WHERE id=?", [alat_id], (err, alatRows) => {
      if (err) return send(res, 500, { message: err.message });
      if (alatRows.length === 0) return send(res, 404, { message: "Alat tidak ditemukan" });

      const stok = Number(alatRows[0].stok);
      if (stok < jumlah) return send(res, 400, { message: `Stok tidak cukup. Sisa: ${stok}` });

      db.query(
        "INSERT INTO peminjaman (alat_id, peminjam_nama, jumlah, status, tanggal_ajuan) VALUES (?, ?, ?, 'menunggu', NOW())",
        [alat_id, peminjam_nama, jumlah],
        (err2, ins) => {
          if (err2) return send(res, 500, { message: err2.message });
          return send(res, 201, {
            id: ins.insertId,
            message: "Pengajuan berhasil, menunggu persetujuan",
            status: "menunggu",
          });
        }
      );
    });
    return;
  }

  // =========================
  // PETUGAS: LIST MENUNGGU
  // =========================
  // GET /api/petugas/peminjaman
  if (req.method === "GET" && path === "/api/petugas/peminjaman") {
    const sql = `
      SELECT 
        p.id, p.alat_id,
        a.nama_alat, a.kategori, a.stok AS stok_sisa,
        p.peminjam_nama, p.jumlah, p.tanggal_ajuan, p.status
      FROM peminjaman p
      JOIN alat a ON a.id = p.alat_id
      WHERE p.status='menunggu'
      ORDER BY p.id DESC
    `;
    return db.query(sql, (err, rows) => {
      if (err) return send(res, 500, { message: err.message });
      return send(res, 200, rows);
    });
  }

  // =========================
  // PETUGAS: SETUJUI / TOLAK
  // =========================
  // PUT /api/petugas/peminjaman/:id/setujui
  const setujuMatch = path.match(/^\/api\/petugas\/peminjaman\/(\d+)\/setujui$/);
  if (req.method === "PUT" && setujuMatch) {
    const id = Number(setujuMatch[1]);

    db.query("SELECT alat_id, jumlah, status FROM peminjaman WHERE id=?", [id], (err, pRows) => {
      if (err) return send(res, 500, { message: err.message });
      if (pRows.length === 0) return send(res, 404, { message: "Pengajuan tidak ditemukan" });
      if (pRows[0].status !== "menunggu") return send(res, 400, { message: "Pengajuan sudah diproses" });

      const alat_id = Number(pRows[0].alat_id);
      const jumlah = Number(pRows[0].jumlah);

      db.query("SELECT stok FROM alat WHERE id=?", [alat_id], (err2, alatRows) => {
        if (err2) return send(res, 500, { message: err2.message });
        if (alatRows.length === 0) return send(res, 404, { message: "Alat tidak ditemukan" });

        const stok = Number(alatRows[0].stok);
        if (stok < jumlah) return send(res, 400, { message: `Stok tidak cukup. Sisa: ${stok}` });

        db.query(
          "UPDATE peminjaman SET status='dipinjam', tanggal_pinjam=NOW() WHERE id=?",
          [id],
          (err3) => {
            if (err3) return send(res, 500, { message: err3.message });

            db.query("UPDATE alat SET stok = stok - ? WHERE id=?", [jumlah, alat_id], (err4) => {
              if (err4) return send(res, 500, { message: err4.message });
              return send(res, 200, { message: "Disetujui. Status jadi dipinjam." });
            });
          }
        );
      });
    });
    return;
  }

  // PUT /api/petugas/peminjaman/:id/tolak
  const tolakMatch = path.match(/^\/api\/petugas\/peminjaman\/(\d+)\/tolak$/);
  if (req.method === "PUT" && tolakMatch) {
    const id = Number(tolakMatch[1]);

    db.query("SELECT status FROM peminjaman WHERE id=?", [id], (err, rows) => {
      if (err) return send(res, 500, { message: err.message });
      if (rows.length === 0) return send(res, 404, { message: "Pengajuan tidak ditemukan" });
      if (rows[0].status !== "menunggu") return send(res, 400, { message: "Pengajuan sudah diproses" });

      db.query("UPDATE peminjaman SET status='ditolak' WHERE id=?", [id], (err2) => {
        if (err2) return send(res, 500, { message: err2.message });
        return send(res, 200, { message: "Ditolak." });
      });
    });
    return;
  }

  // =========================
  // ADMIN: LIST SEMUA PEMINJAMAN
  // =========================
  // GET /api/peminjaman
  if (req.method === "GET" && path === "/api/peminjaman") {
    const sql = `
      SELECT 
        p.id, p.alat_id,
        a.nama_alat, a.kategori, a.stok AS stok_sisa,
        p.peminjam_nama, p.jumlah,
        p.tanggal_ajuan, p.tanggal_pinjam, p.tanggal_kembali,
        p.status
      FROM peminjaman p
      JOIN alat a ON a.id = p.alat_id
      ORDER BY p.id DESC
    `;
    return db.query(sql, (err, rows) => {
      if (err) return send(res, 500, { message: err.message });
      return send(res, 200, rows);
    });
  }

  return notFound(res);
});

server.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
});
