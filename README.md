# Taskin

Aplikasi task manager sederhana: backend NestJS + Prisma (folder `backend/`) dan
frontend React + Vite (root repo).

## Menjalankan di laptop

```bash
# backend (port 3001)
cd backend
npm install
npm run start:dev

# frontend (port 5173)
npm install
npm run dev
```

Salin `backend/.env.example` menjadi `backend/.env`, lalu isi nilainya.

## Production

- Frontend: https://tp14-stokin.vercel.app
- Backend: https://tp14-stokin-backend.vercel.app
- Basis data: PostgreSQL (Neon)

Konfigurasi production diisi lewat Environment Variables di Vercel:
`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` untuk backend, dan `VITE_API_URL`
untuk frontend.
