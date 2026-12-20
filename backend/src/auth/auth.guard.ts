import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export type IsiToken = { sub: number; email: string; nama: string };

// Dipasang di endpoint privat. Request harus membawa header
// Authorization: Bearer <token>, kalau tidak ada atau tidak valid ditolak 401.
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: IsiToken }>();
    const [jenis, token] = request.headers.authorization?.split(' ') ?? [];

    if (jenis !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token tidak ada, silakan login dulu');
    }

    try {
      // Cek tanda tangan token dengan JWT_SECRET dan masa berlakunya
      request.user = await this.jwtService.verifyAsync<IsiToken>(token);
    } catch {
      throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa');
    }
    return true;
  }
}
