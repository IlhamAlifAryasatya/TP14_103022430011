import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';

// Batas percobaan: 5 permintaan per 1 menit untuk setiap alamat IP.
// Dipakai di endpoint login supaya tidak bisa ditebak paksa (brute force).
const BATAS = 5;
const RENTANG_MS = 60_000;

// Catatan waktu percobaan per IP. Disimpan di memori proses,
// jadi batas ini berlaku per instance server.
const riwayat = new Map<string, number[]>();

@Injectable()
export class RateLimitGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    // Di belakang proxy (Vercel), IP asli ada di header X-Forwarded-For
    const diteruskan = request.headers['x-forwarded-for'];
    const dariHeader = Array.isArray(diteruskan)
      ? diteruskan[0]
      : diteruskan?.split(',')[0]?.trim();
    const kunci = dariHeader || request.ip || 'tidak-dikenal';

    const sekarang = Date.now();
    const percobaan = (riwayat.get(kunci) ?? []).filter(
      (waktu) => sekarang - waktu < RENTANG_MS,
    );

    if (percobaan.length >= BATAS) {
      throw new HttpException(
        'Terlalu banyak percobaan login, coba lagi 1 menit lagi',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    percobaan.push(sekarang);
    riwayat.set(kunci, percobaan);
    return true;
  }
}
