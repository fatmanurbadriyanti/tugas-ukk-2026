export const BASE_URL = "http://localhost:3000";

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await res.text();

  // kalau backend ngirim HTML, ini bakal ketangkep di sini
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`Respon bukan JSON (status ${res.status}). Endpoint salah.`);
  }

  if (!res.ok) {
    throw new Error(data?.message || `Request gagal (status ${res.status})`);
  }

  return data;
}
