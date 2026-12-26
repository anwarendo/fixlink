import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from '../auth/guards/access-token.guard.js';
import { CreateRepairQuoteDto } from './dto/create-repair-quote.dto.js';
import { QuotesService } from './quotes.service.js';

@Controller()
@UseGuards(AccessTokenGuard)
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post('requests/:requestId/quotes')
  @HttpCode(HttpStatus.CREATED)
  create(
    @Req() request: AuthenticatedRequest,
    @Param('requestId', ParseUUIDPipe) requestId: string,
    @Body() dto: CreateRepairQuoteDto,
  ) {
    return this.quotesService.create(
      request.user!.id,
      request.user!.roles,
      requestId,
      dto,
    );
  }

  @Get('requests/:requestId/quotes')
  listForCustomer(
    @Req() request: AuthenticatedRequest,
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return this.quotesService.listForCustomer(
      request.user!.id,
      requestId,
    );
  }

  @Post('quotes/:quoteId/accept')
  accept(
    @Req() request: AuthenticatedRequest,
    @Param('quoteId', ParseUUIDPipe) quoteId: string,
  ) {
    return this.quotesService.accept(request.user!.id, quoteId);
  }

  @Patch('bookings/:bookingId/start')
  startWork(
    @Req() request: AuthenticatedRequest,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.quotesService.startWork(request.user!.id, bookingId);
  }

  @Patch('bookings/:bookingId/awaiting-parts')
  markAwaitingParts(
    @Req() request: AuthenticatedRequest,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.quotesService.markAwaitingParts(request.user!.id, bookingId);
  }

  @Patch('bookings/:bookingId/resume')
  resumeWork(
    @Req() request: AuthenticatedRequest,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.quotesService.resumeWork(request.user!.id, bookingId);
  }

  @Patch('bookings/:bookingId/complete')
  completeWork(
    @Req() request: AuthenticatedRequest,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.quotesService.completeWork(request.user!.id, bookingId);
  }

  @Patch('bookings/:bookingId/confirm')
  confirmCompletion(
    @Req() request: AuthenticatedRequest,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.quotesService.confirmCompletion(request.user!.id, bookingId);
  }

  @Get('bookings/mine')
  mineForCustomer(@Req() request: AuthenticatedRequest) {
    return this.quotesService.mineBookings(request.user!.id);
  }

  @Get('bookings/:bookingId')
  bookingDetails(
    @Req() request: AuthenticatedRequest,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.quotesService.bookingDetails(
      request.user!.id,
      bookingId,
    );
  }
}
