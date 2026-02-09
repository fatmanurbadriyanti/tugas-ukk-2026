const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const ALLOWED_ROLES = ["admin", "petugas", "peminjam"];

const normalizeRole = (role) => (role || "").toString().trim().toLowerCase();

const signToken = (payload) => {
  const secret = process.env.JWT_SECRET || "dev_secret_ganti_di_env";
  return jwt.sign(payload, secret, { expiresIn: "1d" });
};

// =======================
// LOGIN
// =======================
exports.login = (req, res) => {
  const { username, password, role } = req.body;
  const r = normalizeRole(role);

  if (!username || !password || !r) {
    return res.status(400).json({ message: "username, password, role wajib diisi" });
  }
  if (!ALLOWED_ROLES.includes(r)) {
    return res.status(400).json({ message: "Role tidak valid" });
  }

  User.findByUsernameAndRole(username, r, (err, results) => {
    if (err) return res.status(500).json({ message: err.message });

    if (!results || results.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const user = results[0];

    // Cek password (harus hash bcrypt di DB)
    const ok = bcrypt.compareSync(password, user.password);
    if (!ok) {
      return res.status(401).json({ message: "Password salah" });
    }

    const token = signToken({ id: user.id, role: user.role });

    return res.json({
      message: "Login berhasil",
      token,
      role: user.role,
      user: {
        id: user.id,
        nama: user.nama,
        username: user.username,
        role: user.role,
      },
    });
  });
};

// =======================
// CREATE USER
// =======================
exports.createUser = (req, res) => {
  const { nama, username, password, role } = req.body;
  const r = normalizeRole(role);

  if (!nama || !username || !password || !r) {
    return res.status(400).json({ message: "nama, username, password, role wajib diisi" });
  }
  if (!ALLOWED_ROLES.includes(r)) {
    return res.status(400).json({ message: "Role tidak valid" });
  }

  // cek username duplicate
  User.findByUsername(username, (err, existing) => {
    if (err) return res.status(500).json({ message: err.message });
    if (existing && existing.length > 0) {
      return res.status(409).json({ message: "Username sudah digunakan" });
    }

    // ✅ HASH password sebelum insert
    const hashed = bcrypt.hashSync(password, 10);

    User.insertUser(nama, username, hashed, r, (err2, result) => {
      if (err2) return res.status(500).json({ message: err2.message });

      return res.status(201).json({
        message: "User berhasil dibuat",
        id: result.insertId,
      });
    });
  });
};

// =======================
// READ USERS
// =======================
exports.getAllUsers = (req, res) => {
  User.getAllUsers((err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    return res.json({ data: results });
  });
};

exports.getUserById = (req, res) => {
  const { id } = req.params;

  User.getUserById(id, (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!results || results.length === 0) return res.status(404).json({ message: "User tidak ditemukan" });
    return res.json({ data: results[0] });
  });
};

exports.getUsersByRole = (req, res) => {
  const role = normalizeRole(req.params.role);

  if (!ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ message: "Role tidak valid" });
  }

  User.getUsersByRole(role, (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    return res.json({ data: results });
  });
};

// =======================
// UPDATE USER (nama/username/role)
// =======================
exports.updateUser = (req, res) => {
  const { id } = req.params;
  const payload = { ...req.body };

  if (payload.role !== undefined) {
    payload.role = normalizeRole(payload.role);
    if (!ALLOWED_ROLES.includes(payload.role)) {
      return res.status(400).json({ message: "Role tidak valid" });
    }
  }

  // optional: cegah update kosong
  if (Object.keys(payload).length === 0) {
    return res.status(400).json({ message: "Tidak ada field yang diupdate" });
  }

  User.updateUser(id, payload, (err, result) => {
    if (err) return res.status(400).json({ message: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User tidak ditemukan" });

    return res.json({ message: "User berhasil diupdate" });
  });
};

// =======================
// UPDATE PASSWORD
// =======================
exports.updatePassword = (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password) return res.status(400).json({ message: "Password wajib diisi" });
  if (password.length < 6) return res.status(400).json({ message: "Password minimal 6 karakter" });

  // ✅ HASH password sebelum update
  const hashed = bcrypt.hashSync(password, 10);

  User.updateUserPassword(id, hashed, (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User tidak ditemukan" });

    return res.json({ message: "Password berhasil diupdate" });
  });
};

// =======================
// DELETE USER
// =======================
exports.deleteUser = (req, res) => {
  const { id } = req.params;

  User.deleteUser(id, (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "User tidak ditemukan" });

    return res.json({ message: "User berhasil dihapus" });
  });
};
