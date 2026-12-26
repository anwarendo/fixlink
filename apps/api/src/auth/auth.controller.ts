import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from './guards/access-token.guard.js';

const REFRESH_COOKIE = 'fixlink_refresh';
const REFRESH_COOKIE_MAX_AGE = 30 * 24 * 60 * 60 * 1000;

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax';
  path: string;
  maxAge?: number;
};

type CookieResponse = {
  cookie(name: string, value: string, options: CookieOptions): void;
  clearCookie(
    name: string,
    options: Omit<CookieOptions, 'maxAge'>,
  ): void;
};

type CookieRequest = {
  headers: {
    cookie?: string;
  };
};

function readRefreshCookie(request: CookieRequest): string | null {
  const cookies = request.headers.cookie?.split(';') ?? [];
  const prefix = `${REFRESH_COOKIE}=`;

  for (const cookie of cookies) {
    const item = cookie.trim();

    if (item.startsWith(prefix)) {
      return item.slice(prefix.length) || null;
    }
  }

  return null;
}

function setRefreshCookie(response: CookieResponse, token: string) {
  response.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/auth',
    maxAge: REFRESH_COOKIE_MAX_AGE,
  });
}

function clearRefreshCookie(response: CookieResponse) {
  response.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/auth',
  });
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    const result = await this.authService.register(dto);
    setRefreshCookie(response, result.refreshToken);

    const { refreshToken, ...publicResult } = result;
    return publicResult;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    const result = await this.authService.login(dto);
    setRefreshCookie(response, result.refreshToken);

    const { refreshToken, ...publicResult } = result;
    return publicResult;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() request: CookieRequest,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    const token = readRefreshCookie(request);
    const result = await this.authService.refresh(token ?? '');

    setRefreshCookie(response, result.refreshToken);

    const { refreshToken, ...publicResult } = result;
    return publicResult;
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  me(@Req() request: AuthenticatedRequest) {
    return {
      id: request.user!.id,
      roles: request.user!.roles,
    };
  }

  @Post('logout')
  @UseGuards(AccessTokenGuard)
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    await this.authService.logout(request.user!.sessionId);
    clearRefreshCookie(response);

    return { success: true };
  }
}
