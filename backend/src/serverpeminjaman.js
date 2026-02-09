// const http = require("http");
// const url = require("url");
// const db = require("./models/db");

// // ==============================
// // Helpers
// // ==============================
// function send(res, status, data) {
//   res.writeHead(status, {
//     "Content-Type": "application/json",
//     "Access-Control-Allow-Origin": "*",
//     "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
//     "Access-Control-Allow-Headers": "Content-Type",
//   });
//   res.end(JSON.stringify(data));
// }

// function parseBody(req, cb) {
//   let body = "";
//   req.on("data", (chunk) => (body += chunk));
//   req.on("end", () => {
//     if (!body) return cb({});
//     try {
//       cb(JSON.parse(body));
//     } catch {
//       cb(null);
//     }
//   });
// }

// function notFound(res) {
//   send(res, 404, { message: "Route tidak ditemukan" });
// }

// // ==============================
// // Server
// // ==============================
// const server = http.createServer((req, res) => {
//   if (req.method === "OPTIONS") return send(res, 200, { ok: true });

//   const parsed = url.parse(req.url, true);
//   const path = parsed.pathname;

//   // LOG biar kamu lihat request masuk ke server ini
//   console.log("REQ:", req.method, path);

//   // ROOT
//   if (req.method === "GET" && path === "/") {
//     return send(res, 200, { message: "Backend OK" });
//   }

//   // ==============================
//   // ALAT CRUD
//   // ==============================

//   // GET ALL
//   if (req.method === "GET" && path === "/api/alat") {
//     db.query("SELECT * FROM alat ORDER BY id DESC", (err, rows) => {
//       if (err) return send(res, 500, { message: err.message });
//       return send(res, 200, rows);
//     });
//     return;
//   }

//   // POST
//   if (req.method === "POST" && path === "/api/alat") {
//     parseBody(req, (body) => {
//       if (!body) return send(res, 400, { message: "Body harus JSON valid" });

//       const nama_alat = (body.nama_alat || "").trim();
//       const kategori = (body.kategori || "").trim();
//       const stok = Number(body.stok);
//       const deskripsi = body.deskripsi || "";

//       if (!nama_alat || !kategori || !Number.isFinite(stok)) {
//         return send(res, 400, {
//           message: "Field wajib: nama_alat, kategori, stok (angka)",
//         });
//       }

//       db.query(
//         "INSERT INTO alat (nama_alat, kategori, stok, deskripsi) VALUES (?, ?, ?, ?)",
//         [nama_alat, kategori, stok, deskripsi],
//         (err, result) => {
//           if (err) return send(res, 500, { message: err.message });
//           return send(res, 201, {
//             id: result.insertId,
//             message: "Alat ditambahkan",
//           });
//         }
//       );
//     });
//     return;
//   }

//   // PUT
//   const alatPutMatch = path.match(/^\/api\/alat\/(\d+)$/);
//   if (req.method === "PUT" && alatPutMatch) {
//     const id = Number(alatPutMatch[1]);

//     parseBody(req, (body) => {
//       if (!body) return send(res, 400, { message: "Body harus JSON valid" });

//       const nama_alat = (body.nama_alat || "").trim();
//       const kategori = (body.kategori || "").trim();
//       const stok = Number(body.stok);
//       const deskripsi = body.deskripsi ?? "";

//       if (!nama_alat || !kategori || !Number.isFinite(stok)) {
//         return send(res, 400, {
//           message: "Field wajib: nama_alat, kategori, stok (angka)",
//         });
//       }

//       db.query(
//         "UPDATE alat SET nama_alat=?, kategori=?, stok=?, deskripsi=? WHERE id=?",
//         [nama_alat, kategori, stok, deskripsi, id],
//         (err, result) => {
//           if (err) return send(res, 500, { message: err.message });
//           if (result.affectedRows === 0)
//             return send(res, 404, { message: "Alat tidak ditemukan" });

//           return send(res, 200, { message: "Alat diupdate" });
//         }
//       );
//     });
//     return;
//   }

//   // DELETE
//   const alatDelMatch = path.match(/^\/api\/alat\/(\d+)$/);
//   if (req.method === "DELETE" && alatDelMatch) {
//     const id = Number(alatDelMatch[1]);

//     db.query("DELETE FROM alat WHERE id=?", [id], (err, result) => {
//       if (err) return send(res, 500, { message: err.message });
//       if (result.affectedRows === 0)
//         return send(res, 404, { message: "Alat tidak ditemukan" });

//       return send(res, 200, { message: "Alat dihapus" });
//     });
//     return;
//   }

//   // ==============================
//   // PEMINJAMAN (AJUKAN -> SETUJU/TOLAK -> DIPINJAM)
//   // ==============================

//   // ADMIN: GET ALL PEMINJAMAN
//   if (req.method === "GET" && path === "/api/peminjaman") {
//     const sql = `
//       SELECT 
//         p.id,
//         p.alat_id,
//         a.nama_alat,
//         a.kategori,
//         a.stok AS stok_sisa,
//         p.peminjam_nama,
//         p.jumlah,
//         p.tanggal_ajuan,
//         p.tanggal_pinjam,
//         p.tanggal_kembali,
//         p.status
//       FROM peminjaman p
//       JOIN alat a ON a.id = p.alat_id
//       ORDER BY p.id DESC
//     `;

//     db.query(sql, (err, rows) => {
//       if (err) return send(res, 500, { message: err.message });
//       return send(res, 200, rows);
//     });
//     return;
//   }

//   // PETUGAS: GET PENGAJUAN MENUNGGU
//   if (req.method === "GET" && path === "/api/petugas/peminjaman") {
//     const sql = `
//       SELECT 
//         p.id,
//         p.alat_id,
//         a.nama_alat,
//         a.kategori,
//         a.stok AS stok_sisa,
//         p.peminjam_nama,
//         p.jumlah,
//         p.tanggal_ajuan,
//         p.status
//       FROM peminjaman p
//       JOIN alat a ON a.id = p.alat_id
//       WHERE p.status = 'menunggu'
//       ORDER BY p.id DESC
//     `;

//     db.query(sql, (err, rows) => {
//       if (err) return send(res, 500, { message: err.message });
//       return send(res, 200, rows);
//     });
//     return;
//   }

//   // PEMINJAM: POST AJUKAN PEMINJAMAN -> status MENUNGGU
//   if (req.method === "POST" && path === "/api/peminjaman") {
//     parseBody(req, (body) => {
//       if (!body) return send(res, 400, { message: "Body harus JSON valid" });

//       const alat_id = Number(body.alat_id);
//       const peminjam_nama = (body.peminjam_nama || "").trim();
//       const jumlah = Number(body.jumlah);

//       if (!alat_id || !peminjam_nama || !Number.isFinite(jumlah) || jumlah <= 0) {
//         return send(res, 400, {
//           message: "alat_id, peminjam_nama, jumlah wajib (jumlah > 0)",
//         });
//       }

//       db.query("SELECT stok FROM alat WHERE id=?", [alat_id], (err, alatRows) => {
//         if (err) return send(res, 500, { message: err.message });
//         if (alatRows.length === 0) return send(res, 404, { message: "Alat tidak ditemukan" });

//         const stok = Number(alatRows[0].stok);
//         if (stok < jumlah) return send(res, 400, { message: `Stok tidak cukup. Sisa: ${stok}` });

//         db.query(
//           "INSERT INTO peminjaman (alat_id, peminjam_nama, jumlah, status, tanggal_ajuan) VALUES (?, ?, ?, 'menunggu', NOW())",
//           [alat_id, peminjam_nama, jumlah],
//           (err2, ins) => {
//             if (err2) return send(res, 500, { message: err2.message });

//             return send(res, 201, {
//               id: ins.insertId,
//               message: "Pengajuan berhasil, menunggu persetujuan",
//               status: "menunggu",
//             });
//           }
//         );
//       });
//     });
//     return;
//   }

//   // PETUGAS: PUT SETUJUI -> DIPINJAM + stok dikurangi
//   const setujuMatch = path.match(/^\/api\/petugas\/peminjaman\/(\d+)\/setujui$/);
//   if (req.method === "PUT" && setujuMatch) {
//     const id = Number(setujuMatch[1]);

//     db.query("SELECT alat_id, jumlah, status FROM peminjaman WHERE id=?", [id], (err, pRows) => {
//       if (err) return send(res, 500, { message: err.message });
//       if (pRows.length === 0) return send(res, 404, { message: "Pengajuan tidak ditemukan" });

//       if (pRows[0].status !== "menunggu") {
//         return send(res, 400, { message: "Pengajuan ini sudah diproses" });
//       }

//       const alat_id = Number(pRows[0].alat_id);
//       const jumlah = Number(pRows[0].jumlah);

//       db.query("SELECT stok FROM alat WHERE id=?", [alat_id], (err2, alatRows) => {
//         if (err2) return send(res, 500, { message: err2.message });
//         if (alatRows.length === 0) return send(res, 404, { message: "Alat tidak ditemukan" });

//         const stok = Number(alatRows[0].stok);
//         if (stok < jumlah) return send(res, 400, { message: `Stok tidak cukup. Sisa: ${stok}` });

//         db.query(
//           "UPDATE peminjaman SET status='dipinjam', tanggal_pinjam=NOW() WHERE id=?",
//           [id],
//           (err3) => {
//             if (err3) return send(res, 500, { message: err3.message });

//             db.query("UPDATE alat SET stok = stok - ? WHERE id=?", [jumlah, alat_id], (err4) => {
//               if (err4) return send(res, 500, { message: err4.message });
//               return send(res, 200, { message: "Disetujui. Status jadi dipinjam." });
//             });
//           }
//         );
//       });
//     });

//     return;
//   }

//   // PETUGAS: PUT TOLAK -> DITOLAK
//   const tolakMatch = path.match(/^\/api\/petugas\/peminjaman\/(\d+)\/tolak$/);
//   if (req.method === "PUT" && tolakMatch) {
//     const id = Number(tolakMatch[1]);

//     db.query("SELECT status FROM peminjaman WHERE id=?", [id], (err, rows) => {
//       if (err) return send(res, 500, { message: err.message });
//       if (rows.length === 0) return send(res, 404, { message: "Pengajuan tidak ditemukan" });

//       if (rows[0].status !== "menunggu") {
//         return send(res, 400, { message: "Pengajuan ini sudah diproses" });
//       }

//       db.query("UPDATE peminjaman SET status='ditolak' WHERE id=?", [id], (err2) => {
//         if (err2) return send(res, 500, { message: err2.message });
//         return send(res, 200, { message: "Ditolak." });
//       });
//     });

//     return;
//   }

//   // PUT PENGEMBALIAN -> KEMBALI + stok balik
//   const kembaliMatch = path.match(/^\/api\/peminjaman\/(\d+)\/kembali$/);
//   if (req.method === "PUT" && kembaliMatch) {
//     const id = Number(kembaliMatch[1]);

//     db.query("SELECT alat_id, jumlah, status FROM peminjaman WHERE id=?", [id], (err, pRows) => {
//       if (err) return send(res, 500, { message: err.message });
//       if (pRows.length === 0) return send(res, 404, { message: "Data peminjaman tidak ditemukan" });

//       const alat_id = Number(pRows[0].alat_id);
//       const jumlah = Number(pRows[0].jumlah);

//       if (pRows[0].status === "kembali") {
//         return send(res, 400, { message: "Data ini sudah dikembalikan" });
//       }

//       db.query(
//         "UPDATE peminjaman SET status='kembali', tanggal_kembali=NOW() WHERE id=?",
//         [id],
//         (err2) => {
//           if (err2) return send(res, 500, { message: err2.message });

//           db.query("UPDATE alat SET stok = stok + ? WHERE id=?", [jumlah, alat_id], (err3) => {
//             if (err3) return send(res, 500, { message: err3.message });
//             return send(res, 200, { message: "Berhasil dikembalikan" });
//           });
//         }
//       );
//     });

//     return;
//   }

//   // FALLBACK
//   return notFound(res);
// });

// server.listen(3000, () => {
//   console.log("Server jalan di http://localhost:3000");
// });
