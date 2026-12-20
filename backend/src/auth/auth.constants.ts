// src/auth/auth.constants.ts
// JWT_SECRET dibaca dari environment variable. Nilai cadangan hanya untuk
// kemudahan di laptop; di production nilainya wajib diisi lewat dashboard Render.
export const JWT_SECRET =
  process.env.JWT_SECRET ?? 'dev-secret-ganti-di-produksi';
