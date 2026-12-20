// Alamat API dibaca dari environment variable Vite (VITE_API_URL).
// Nilainya dibaca saat build, jadi ubah nilai di Vercel lalu deploy ulang.
export const ALAMAT_API =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

// Semua request ke backend lewat fungsi ini. Kalau ada token,
// token dilampirkan di header Authorization: Bearer <token>
export async function panggilApi(jalur, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respons = await fetch(ALAMAT_API + jalur, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await respons.json().catch(() => null);

  if (!respons.ok) {
    const pesan = Array.isArray(data?.message) ? data.message.join(", ") : data?.message;
    const error = new Error(pesan || "Terjadi kesalahan, coba lagi");
    error.status = respons.status;
    throw error;
  }
  return data;
}
