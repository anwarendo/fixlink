import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DatabaseModule } from '../database/database.module.js';
import { QuotesController } from './quotes.controller.js';
import { QuotesService } from './quotes.service.js';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [RequestsController, QuotesController],
  providers: [RequestsService, QuotesService],
})
export class RequestsModule {}
