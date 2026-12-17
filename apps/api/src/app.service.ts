import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { DRIZZLE_DB, type Database } from './database/database.provider.js';

@Injectable()
export class AppService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: Database,
  ) {}

  async getHealth() {
    await this.db.execute(sql`SELECT 1`);

    return {
      status: 'ok',
      database: 'connected',
    };
  }
}
