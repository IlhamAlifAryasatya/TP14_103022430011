import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard, IsiToken } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { RateLimitGuard } from './rate-limit.guard.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Rate limit: maksimal 5 percobaan login per menit dari IP yang sama,
  // percobaan berikutnya dijawab 429 Too Many Requests
  @Post('login')
  @HttpCode(200)
  @UseGuards(RateLimitGuard)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('profil')
  @UseGuards(AuthGuard)
  profil(@Req() request: Request & { user: IsiToken }) {
    return request.user;
  }
}
