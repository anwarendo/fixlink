import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from '../database/database.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AccessTokenGuard } from './guards/access-token.guard.js';
import { AdminGuard } from './guards/admin.guard.js';

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;

if (
  !accessTokenSecret ||
  Buffer.from(accessTokenSecret, 'base64url').length < 32
) {
  throw new Error(
    'ACCESS_TOKEN_SECRET must contain at least 32 bytes of base64url-encoded secret material',
  );
}

@Module({
  imports: [
    DatabaseModule,
    JwtModule.register({
      secret: accessTokenSecret,
      signOptions: {
        algorithm: 'HS256',
        expiresIn: '15m',
        issuer: 'fixlink-api',
        audience: 'fixlink-app',
      },
      verifyOptions: {
        algorithms: ['HS256'],
        issuer: 'fixlink-api',
        audience: 'fixlink-app',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AccessTokenGuard, AdminGuard],
  exports: [AuthService, JwtModule, AccessTokenGuard, AdminGuard],
})
export class AuthModule {}
