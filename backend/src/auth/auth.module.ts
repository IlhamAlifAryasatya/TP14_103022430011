import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { RateLimitGuard } from './rate-limit.guard.js';
import { JWT_SECRET } from './auth.constants.js';

@Global()
@Module({
  imports: [
    // Token ditandatangani dengan JWT_SECRET dari .env dan berlaku 1 jam
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: JWT_SECRET,
        signOptions: { expiresIn: '1h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, RateLimitGuard],
  exports: [JwtModule, AuthGuard],
})
export class AuthModule {}
