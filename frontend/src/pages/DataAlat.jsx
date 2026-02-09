import { useEffect, useState } from "react";
import "./dataAlat.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
const API = `${API_BASE}/api/alat`;

async function readErr(res) {
  const text = await res.text();
  try {
    const j = JSON.parse(text);
    return j?.message || text || `HTTP ${res.status}`;
  } catch {
    return text || `HTTP ${res.status}`;
  }
}

export default function DataAlat() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    nama_alat: "",
    kategori: "",
    stok: "",
    deskripsi: "",
  });

  const load = async () => {
    try {
      setError("");
      const res = await fetch(API, { credentials: "include" });
      if (!res.ok) throw new Error(await readErr(res));
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
      setRows([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onChange = (e) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
  };

  const reset = () => {
    setEditingId(null);
    setForm({
      nama_alat: "",
      kategori: "",
      stok: "",
      deskripsi: "",
    });
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setForm({
      nama_alat: row.nama_alat || "",
      kategori: row.kategori || "",
      stok: row.stok ?? "",
      deskripsi: row.deskripsi || "",
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin mau hapus data ini?")) return;

    try {
      setError("");
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error(await readErr(res));

      if (editingId === id) reset();
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const payload = {
        ...form,
        stok: Number(form.stok),
      };

      if (!editingId) {
        const res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(await readErr(res));
      } else {
        const res = await fetch(`${API}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(await readErr(res));
      }

      reset();
      load();
    } catch (e2) {
      setError(e2.message);
    }
  };

  return (
    <div className="wrap">
      <h2 className="title">Manajemen Data Alat</h2>

      <div className="card">
        <h3>{editingId ? "Edit Data Alat" : "Tambah Alat Baru"}</h3>
        {error && <p className="err">{error}</p>}

        <form onSubmit={submit} className="grid">
          <input
            name="nama_alat"
            placeholder="Nama Alat"
            value={form.nama_alat}
            onChange={onChange}
            required
          />

          <input
            name="kategori"
            placeholder="Kategori"
            value={form.kategori}
            onChange={onChange}
            required
          />

          <input
            name="stok"
            type="number"
            placeholder="Stok"
            value={form.stok}
            onChange={onChange}
            required
          />

          <input
            name="deskripsi"
            placeholder="Deskripsi"
            value={form.deskripsi}
            onChange={onChange}
          />

          <div className="actionsRow">
            <button className="save" type="submit">
              {editingId ? "Update Alat" : "Simpan Alat"}
            </button>

            {editingId && (
              <button className="cancel" type="button" onClick={reset}>
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Nama Alat</th>
            <th>Kategori</th>
            <th>Stok</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={4} align="center">
                Data alat belum ada
              </td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.id}>
                <td>{r.nama_alat}</td>
                <td>{r.kategori}</td>
                <td>{r.stok}</td>
                <td>
                  <button type="button" className="btn edit" onClick={() => handleEdit(r)}>
                    Edit
                  </button>
                  <button type="button" className="btn danger" onClick={() => handleDelete(r.id)}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
