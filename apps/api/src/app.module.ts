import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { TechniciansModule } from './technicians/technicians.module.js';
import { AdminModule } from './admin/admin.module.js';
import { RequestsModule } from './requests/requests.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, TechniciansModule, AdminModule, RequestsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
