import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password || !role) {
      alert("Lengkapi semua data");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login gagal");
        return;
      }

      // simpan token (kalau ada)
      if (data.token) localStorage.setItem("token", data.token);

      // ambil role ASLI dari backend (prioritas backend)
      const backendRole = data.role ?? data.user?.role;

      // kalau backend tidak mengirim role, jangan pakai dropdown sebagai "kebenaran"
      // karena itu bisa jadi celah (dummy). Jadi anggap gagal.
      if (!backendRole) {
        alert("Login berhasil, tapi role tidak ditemukan dari server. Cek response login backend.");
        return;
      }

      // simpan role untuk kebutuhan guard route di App.jsx
      localStorage.setItem("role", backendRole);

      // redirect sesuai role server
      if (backendRole === "petugas") {
        navigate("/petugas", { replace: true });
      } else if (backendRole === "admin") {
        navigate("/admin", { replace: true });
      } else if (backendRole === "peminjam") {
        navigate("/peminjam", { replace: true });
      } else {
        alert(`Role tidak dikenali: ${backendRole}`);
      }
    } catch (error) {
      console.error(error);
      alert("Gagal terhubung ke server");
    }
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleSubmit}>
        <h2>Login</h2>
        <p className="subtitle">Aplikasi Peminjaman Laptop</p>

        <label>Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label>Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} required>
          <option value="">-- Pilih Role --</option>
          <option value="admin">Admin</option>
          <option value="petugas">Petugas</option>
          <option value="peminjam">Peminjam</option>
        </select>

        <button type="submit">Masuk</button>
      </form>
    </div>
  );
}

export default Login;
