import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from '@node-rs/argon2';
import { createHash, randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type Database,
} from '../database/database.provider.js';
import {
  users,
  userRoles,
  authSessions,
  refreshTokens,
} from '../database/schema/index.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

const ACCESS_TOKEN_SECONDS = 15 * 60;
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: Database,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await hash(dto.password, {
      algorithm: 2,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    const now = new Date();
    const sessionExpiresAt = new Date(
      now.getTime() + SESSION_DURATION_MS,
    );
    const refreshToken = randomBytes(32).toString('base64url');
    const tokenHash = hashRefreshToken(refreshToken);

    try {
      const result = await this.db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            email: dto.email,
            passwordHash,
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone || null,
          })
          .returning({
            id: users.id,
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName,
            phone: users.phone,
            status: users.status,
            createdAt: users.createdAt,
          });

        await tx.insert(userRoles).values({
          userId: user.id,
          role: 'CUSTOMER',
        });

        const [session] = await tx
          .insert(authSessions)
          .values({
            userId: user.id,
            expiresAt: sessionExpiresAt,
            lastUsedAt: now,
          })
          .returning({ id: authSessions.id });

        await tx.insert(refreshTokens).values({
          userId: user.id,
          sessionId: session.id,
          tokenHash,
          expiresAt: sessionExpiresAt,
        });

        return { user, session };
      });

      const accessToken = await this.jwtService.signAsync({
        sub: result.user.id,
        sid: result.session.id,
        roles: ['CUSTOMER'],
      });

      return {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresIn: ACCESS_TOKEN_SECONDS,
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          phone: result.user.phone,
          roles: ['CUSTOMER'],
        },
      };
    } catch (error) {
      const dbError =
        typeof error === 'object' && error !== null && 'cause' in error
          ? error.cause
          : error;

      if (
        typeof dbError === 'object' &&
        dbError !== null &&
        'code' in dbError &&
        dbError.code === '23505'
      ) {
        throw new ConflictException(
          'An account with this email already exists',
        );
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    const [user] = await this.db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        status: users.status,
      })
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (!user || !user.passwordHash || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await verify(
      user.passwordHash,
      dto.password,
    );

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const roles = await this.db
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, user.id));

    const sessionExpiresAt = new Date(
      Date.now() + SESSION_DURATION_MS,
    );
    const refreshToken = randomBytes(32).toString('base64url');
    const tokenHash = hashRefreshToken(refreshToken);

    const session = await this.db.transaction(async (tx) => {
      const [createdSession] = await tx
        .insert(authSessions)
        .values({
          userId: user.id,
          expiresAt: sessionExpiresAt,
          lastUsedAt: new Date(),
        })
        .returning({ id: authSessions.id });

      await tx.insert(refreshTokens).values({
        userId: user.id,
        sessionId: createdSession.id,
        tokenHash,
        expiresAt: sessionExpiresAt,
      });

      await tx
        .update(users)
        .set({ lastLoginAt: new Date() })
        .where(eq(users.id, user.id));

      return createdSession;
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      sid: session.id,
      roles: roles.map((item) => item.role),
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_SECONDS,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        roles: roles.map((item) => item.role),
      },
    };
  }

  async refresh(presentedToken: string) {
    if (!presentedToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const oldHash = hashRefreshToken(presentedToken);
    const replacementToken = randomBytes(32).toString('base64url');
    const replacementHash = hashRefreshToken(replacementToken);
    const now = new Date();

    const outcome = await this.db.transaction(async (tx) => {
      const [storedToken] = await tx
        .select()
        .from(refreshTokens)
        .where(eq(refreshTokens.tokenHash, oldHash))
        .limit(1)
        .for('update');

      if (!storedToken) {
        return { status: 'invalid' as const };
      }

      // A previously rotated token was presented again.
      // Revoke every token and the whole session.
      if (storedToken.revokedAt) {
        await tx
          .update(authSessions)
          .set({ revokedAt: now })
          .where(eq(authSessions.id, storedToken.sessionId));

        await tx
          .update(refreshTokens)
          .set({ revokedAt: now })
          .where(eq(refreshTokens.sessionId, storedToken.sessionId));

        return { status: 'reused' as const };
      }

      const [session] = await tx
        .select()
        .from(authSessions)
        .where(eq(authSessions.id, storedToken.sessionId))
        .limit(1)
        .for('update');

      if (
        !session ||
        session.userId !== storedToken.userId ||
        session.revokedAt ||
        session.expiresAt <= now ||
        storedToken.expiresAt <= now
      ) {
        return { status: 'invalid' as const };
      }

      const [user] = await tx
        .select({
          id: users.id,
          status: users.status,
        })
        .from(users)
        .where(eq(users.id, storedToken.userId))
        .limit(1);

      if (!user || user.status !== 'ACTIVE') {
        await tx
          .update(authSessions)
          .set({ revokedAt: now })
          .where(eq(authSessions.id, session.id));

        await tx
          .update(refreshTokens)
          .set({ revokedAt: now })
          .where(eq(refreshTokens.sessionId, session.id));

        return { status: 'invalid' as const };
      }

      await tx
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(eq(refreshTokens.id, storedToken.id));

      await tx.insert(refreshTokens).values({
        userId: storedToken.userId,
        sessionId: storedToken.sessionId,
        tokenHash: replacementHash,
        expiresAt: session.expiresAt,
      });

      await tx
        .update(authSessions)
        .set({ lastUsedAt: now })
        .where(eq(authSessions.id, session.id));

      return {
        status: 'rotated' as const,
        userId: storedToken.userId,
        sessionId: session.id,
      };
    });

    if (outcome.status !== 'rotated') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const roles = await this.db
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, outcome.userId));

    const accessToken = await this.jwtService.signAsync({
      sub: outcome.userId,
      sid: outcome.sessionId,
      roles: roles.map((item) => item.role),
    });

    return {
      accessToken,
      refreshToken: replacementToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_SECONDS,
    };
  }

  async logout(sessionId: string) {
    const now = new Date();

    await this.db.transaction(async (tx) => {
      await tx
        .update(authSessions)
        .set({ revokedAt: now })
        .where(eq(authSessions.id, sessionId));

      await tx
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(eq(refreshTokens.sessionId, sessionId));
    });

    return { success: true };
  }

}
