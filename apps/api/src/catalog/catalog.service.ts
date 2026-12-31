import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq } from 'drizzle-orm';
import { DRIZZLE_DB, type Database } from '../database/database.provider.js';
import {
  markets,
  serviceAreas,
  marketServiceCategories,
  serviceCategories,
} from '../database/schema/index.js';

@Injectable()
export class CatalogService {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: Database,
  ) {}

  async marketsList() {
    const activeMarkets = await this.db
      .select({
        id: markets.id,
        code: markets.code,
        name: markets.name,
        currencyCode: markets.currencyCode,
        defaultTimezone: markets.defaultTimezone,
        defaultLocale: markets.defaultLocale,
      })
      .from(markets)
      .where(eq(markets.status, 'ACTIVE'))
      .orderBy(asc(markets.name));

    const result = await Promise.all(
      activeMarkets.map(async (market) => {
        const [areas, categories] = await Promise.all([
          this.db
            .select({
              id: serviceAreas.id,
              name: serviceAreas.name,
              slug: serviceAreas.slug,
              type: serviceAreas.type,
              parentAreaId: serviceAreas.parentAreaId,
            })
            .from(serviceAreas)
            .where(
              and(
                eq(serviceAreas.marketId, market.id),
                eq(serviceAreas.isActive, true),
              ),
            )
            .orderBy(asc(serviceAreas.name)),

          this.db
            .select({
              id: serviceCategories.id,
              name: serviceCategories.name,
              slug: serviceCategories.slug,
              description: serviceCategories.description,
            })
            .from(marketServiceCategories)
            .innerJoin(
              serviceCategories,
              eq(
                marketServiceCategories.categoryId,
                serviceCategories.id,
              ),
            )
            .where(
              and(
                eq(marketServiceCategories.marketId, market.id),
                eq(marketServiceCategories.isActive, true),
                eq(serviceCategories.isActive, true),
              ),
            )
            .orderBy(asc(serviceCategories.name)),
        ]);

        return {
          ...market,
          serviceAreas: areas,
          categories,
        };
      }),
    );

    return { markets: result };
  }
}
