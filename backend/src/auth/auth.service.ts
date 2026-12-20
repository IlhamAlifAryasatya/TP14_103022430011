import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { IsiToken } from './auth.guard.js';

const PUTARAN_HASH = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    const sudahAda = await this.prisma.user.findUnique({ where: { email } });
    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // Password tidak pernah disimpan apa adanya, yang masuk database hanya hash bcrypt
    const hash = await bcrypt.hash(dto.password, PUTARAN_HASH);
    const user = await this.prisma.user.create({
      data: { nama: dto.nama, email, password: hash },
    });
    return { id: user.id, nama: user.nama, email: user.email };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });

    // Pesan dibuat sama untuk email dan password yang salah,
    // supaya orang lain tidak bisa menebak email mana yang terdaftar
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isi: IsiToken = { sub: user.id, email: user.email, nama: user.nama };
    return {
      accessToken: await this.jwtService.signAsync(isi),
      user: { id: user.id, nama: user.nama, email: user.email },
    };
  }
}
