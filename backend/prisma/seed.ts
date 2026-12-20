import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

// Dijalankan dengan: npx prisma db seed
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Contoh task awal, dipasang pada pengguna pertama yang ada di database
const dataAwal = [
  { title: 'Kerjakan Tugas Pendahuluan Minggu 11', description: 'Soal 1 sampai 5 tentang integrasi AI', priority: 'high' as const },
  { title: 'Baca materi Chat Completions', description: 'Pahami struktur choices dan message.content', priority: 'medium' as const },
  { title: 'Rapikan catatan kuliah', description: '', priority: 'low' as const },
];

async function main() {
  const pengguna = await prisma.user.findFirst({ orderBy: { id: 'asc' } });
  if (!pengguna) {
    console.log('Belum ada pengguna. Daftar dulu lewat POST /api/auth/register, baru jalankan seed.');
    return;
  }

  for (const task of dataAwal) {
    const sudahAda = await prisma.task.findFirst({
      where: { userId: pengguna.id, title: task.title },
    });
    if (!sudahAda) {
      await prisma.task.create({ data: { ...task, userId: pengguna.id } });
    }
  }
  console.log(`${dataAwal.length} task awal tersimpan untuk ${pengguna.email}`);
}

await main();
await prisma.$disconnect();
