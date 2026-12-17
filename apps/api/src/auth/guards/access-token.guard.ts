import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { eq } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type Database,
} from '../../database/database.provider.js';
import {
  authSessions,
  users,
} from '../../database/schema/index.js';

type AccessTokenPayload = {
  sub: string;
  sid: string;
  roles: string[];
};

export type AuthenticatedRequest = {
  headers: {
    authorization?: string;
  };
  user?: {
    id: string;
    sessionId: string;
    roles: string[];
  };
};

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(DRIZZLE_DB) private readonly db: Database,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request =
      context.switchToHttp().getRequest<AuthenticatedRequest>();

    const authorization = request.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      throw new UnauthorizedException('Authentication required');
    }

    let payload: AccessTokenPayload;

    try {
      payload =
        await this.jwtService.verifyAsync<AccessTokenPayload>(match[1]);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    if (
      typeof payload.sub !== 'string' ||
      typeof payload.sid !== 'string' ||
      !Array.isArray(payload.roles) ||
      !payload.roles.every((role) => typeof role === 'string')
    ) {
      throw new UnauthorizedException('Invalid access token');
    }

    const [session] = await this.db
      .select({
        sessionId: authSessions.id,
        userId: users.id,
        status: users.status,
        expiresAt: authSessions.expiresAt,
        revokedAt: authSessions.revokedAt,
      })
      .from(authSessions)
      .innerJoin(users, eq(authSessions.userId, users.id))
      .where(eq(authSessions.id, payload.sid))
      .limit(1);

    if (
      !session ||
      session.userId !== payload.sub ||
      session.status !== 'ACTIVE' ||
      session.revokedAt ||
      session.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException('Session is no longer active');
    }

    request.user = {
      id: payload.sub,
      sessionId: payload.sid,
      roles: payload.roles,
    };

    return true;
  }
}
