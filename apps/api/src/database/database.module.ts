import {
  Inject,
  Injectable,
  Module,
  OnApplicationShutdown,
} from '@nestjs/common';
import { Pool } from 'pg';
import { databaseProviders, PG_POOL, DRIZZLE_DB } from './database.provider.js';

@Injectable()
class DatabaseShutdown implements OnApplicationShutdown {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

@Module({
  providers: [...databaseProviders, DatabaseShutdown],
  exports: [DRIZZLE_DB],
})
export class DatabaseModule {}
