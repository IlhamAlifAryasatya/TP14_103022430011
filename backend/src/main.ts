import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as helmetModule from 'helmet';
import { AppModule } from './app.module.js';

// helmet diekspor sebagai default export; build lokal dan build di Vercel
// menyelesaikan ekspor ini dengan cara berbeda, jadi ambil bentuk yang bisa dipanggil
type Middleware = (req: unknown, res: unknown, next: () => void) => void;
const helmet = ('default' in helmetModule
  ? helmetModule.default
  : helmetModule) as unknown as () => Middleware;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // helmet menambah security header (Content-Security-Policy, X-Frame-Options,
  // X-Content-Type-Options, Strict-Transport-Security, dan lain-lain) di setiap response
  app.use(helmet());

  // asal yang diizinkan, boleh lebih dari satu dipisah koma
  const corsOrigin = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({ origin: corsOrigin ?? 'http://localhost:5173' });

  // Semua endpoint API diawali /api, contoh: /api/task
  app.setGlobalPrefix('api');

  // Validasi DTO berlaku untuk semua endpoint.
  // whitelist membuang field yang tidak ada di DTO, forbidNonWhitelisted menolaknya.
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  // Render menyuntikkan nomor port lewat environment variable
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
}
await bootstrap();
