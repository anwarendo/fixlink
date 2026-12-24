import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from '../auth/guards/access-token.guard.js';
import { CreateRepairRequestDto } from './dto/create-repair-request.dto.js';
import { RequestsService } from './requests.service.js';

@Controller('requests')
@UseGuards(AccessTokenGuard)
export class RequestsController {
  constructor(
    private readonly requestsService: RequestsService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateRepairRequestDto,
  ) {
    return this.requestsService.create(request.user!.id, dto);
  }

  @Get('mine')
  mine(@Req() request: AuthenticatedRequest) {
    return this.requestsService.mine(request.user!.id);
  }

  @Get('available')
  available(@Req() request: AuthenticatedRequest) {
    return this.requestsService.available(
      request.user!.id,
      request.user!.roles,
    );
  }
}
