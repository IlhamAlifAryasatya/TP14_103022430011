// api/index.ts
// Pembungkus agar aplikasi NestJS bisa dijalankan sebagai satu Vercel Function.
// Untuk menjalankan di laptop tetap memakai src/main.ts (npm run start:dev).
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppModule } from '../src/app.module.js';

type Penangan = (req: IncomingMessage, res: ServerResponse) => void;

let server: Penangan | undefined;

async function siapkanServer(): Promise<Penangan> {
  if (server) return server;

  const app = await NestFactory.create(AppModule);

  // asal yang diizinkan, boleh lebih dari satu dipisah koma
  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({ origin: corsOrigin ?? 'http://localhost:5173' });

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  await app.init();
  server = app.getHttpAdapter().getInstance() as Penangan;
  return server;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const penangan = await siapkanServer();
  penangan(req, res);
}
