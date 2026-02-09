import { useEffect, useMemo, useState } from "react";
import { apiGet } from "../api";

export default function UsersTable() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setErr("");
      const data = await apiGet("/api/users");
      setRows(data);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((x) =>
      String(x.id).includes(s) ||
      (x.name || "").toLowerCase().includes(s) ||
      (x.role || "").toLowerCase().includes(s)
    );
  }, [rows, q]);

  return (
    <div style={{ background: "white", borderRadius: 12, padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Data Users</h3>
          <div style={{ fontSize: 12, color: "#666" }}>GET /api/users</div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari id/nama/role..."
            style={{ padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
          />
          <button onClick={load} style={{ padding: "8px 12px", borderRadius: 8 }}>
            Refresh
          </button>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {err && <p style={{ color: "red" }}>{err}</p>}

      {!loading && !err && (
        <div style={{ overflowX: "auto" }}>
          <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", minWidth: 500 }}>
            <thead>
              <tr style={{ background: "#111827", color: "white" }}>
                <th align="left">ID</th>
                <th align="left">Nama</th>
                <th align="left">Role</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="3" style={{ textAlign: "center" }}>Tidak ada data</td></tr>
              ) : (
                filtered.map((x) => (
                  <tr key={x.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td>{x.id}</td>
                    <td>{x.name}</td>
                    <td>{x.role}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
