import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

// Prisma Client dibungkus jadi provider supaya bisa di-inject ke service lain
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    super({ adapter });
  }

  onModuleInit() {
    // Tidak memanggil $connect() di sini: di lingkungan serverless koneksi
    // dibuka saat query pertama, supaya startup tidak tertahan
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
