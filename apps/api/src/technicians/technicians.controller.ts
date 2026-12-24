import {
  Body,
  Controller,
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
import { ApplyTechnicianDto } from './dto/apply-technician.dto.js';
import { TechniciansService } from './technicians.service.js';

@Controller('technicians')
@UseGuards(AccessTokenGuard)
export class TechniciansController {
  constructor(
    private readonly techniciansService: TechniciansService,
  ) {}

  @Post('applications')
  @HttpCode(HttpStatus.OK)
  apply(
    @Req() request: AuthenticatedRequest,
    @Body() dto: ApplyTechnicianDto,
  ) {
    return this.techniciansService.apply(
      request.user!.id,
      dto,
    );
  }
}
