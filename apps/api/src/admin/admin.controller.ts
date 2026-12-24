import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from '../auth/guards/access-token.guard.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';
import { AdminService } from './admin.service.js';
import { ReviewDecisionDto } from './dto/review-decision.dto.js';

@Controller('admin')
@UseGuards(AccessTokenGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('technicians/review-queue')
  getReviewQueue() {
    return this.adminService.getReviewQueue();
  }

  @Patch('technicians/applications/:id')
  reviewProfile(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: ReviewDecisionDto,
  ) {
    return this.adminService.reviewProfile(id, request.user!.id, dto);
  }

  @Patch('technicians/markets/:id')
  reviewMarket(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: ReviewDecisionDto,
  ) {
    return this.adminService.reviewMarket(id, request.user!.id, dto);
  }

  @Patch('technicians/categories/:id')
  reviewCategory(
    @Param('id') id: string,
    @Req() request: AuthenticatedRequest,
    @Body() dto: ReviewDecisionDto,
  ) {
    return this.adminService.reviewCategory(id, request.user!.id, dto);
  }
}
