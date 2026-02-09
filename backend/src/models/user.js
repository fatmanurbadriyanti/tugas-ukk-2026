const koneksi = require("./db");
const bcrypt = require("bcryptjs");

const TABLE = "users"; // ganti kalau nama tabelmu beda

module.exports = {
  // dipakai login
 findByUsernameAndRole: (username, role, cb) => {
  const sql = `SELECT id, nama, username, password, role
               FROM users
               WHERE username = ? AND role = ?
               LIMIT 1`;
  koneksi.query(sql, [username, role], cb);
},

  // cek duplicate
  findByUsername: (username, cb) => {
  const sql = `SELECT id, username
               FROM users
               WHERE username = ?
               LIMIT 1`;
  koneksi.query(sql, [username], cb);
},


  // create user (hash password)
  insertUser: (nama, username, password, role, cb) => {
    const hashed = bcrypt.hashSync(password, 10);
    const sql = `INSERT INTO ${TABLE} (nama, username, password, role)
                 VALUES (?, ?, ?, ?)`;
    koneksi.query(sql, [nama, username, hashed, role], cb);
  },

  // read all (jangan ikutkan password)
  getAllUsers: (cb) => {
  const sql = `SELECT id, nama, username, role
               FROM users
               ORDER BY id DESC`;
  koneksi.query(sql, cb);
},

getUserById: (id, cb) => {
  const sql = `SELECT id, nama, username, role
               FROM users
               WHERE id = ?
               LIMIT 1`;
  koneksi.query(sql, [id], cb);
},

updateUser: (id, payload, cb) => {
  const allowed = ["nama", "username", "role"];
  const keys = Object.keys(payload).filter((k) => allowed.includes(k));
  if (keys.length === 0) return cb(new Error("Tidak ada field yang diupdate"));

  const setClause = keys.map((k) => `${k} = ?`).join(", ");
  const values = keys.map((k) => payload[k]);

  const sql = `UPDATE users SET ${setClause} WHERE id = ?`;
  koneksi.query(sql, [...values, id], cb);
},

updateUserPassword: (id, password, cb) => {
  const hashed = bcrypt.hashSync(password, 10);
  const sql = `UPDATE users SET password = ? WHERE id = ?`;
  koneksi.query(sql, [hashed, id], cb);
},

deleteUser: (id, cb) => {
  const sql = `DELETE FROM users WHERE id = ?`;
  koneksi.query(sql, [id], cb);
},

};
