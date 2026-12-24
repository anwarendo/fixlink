import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { and, eq, inArray } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type Database,
} from '../database/database.provider.js';
import {
  technicianProfiles,
  technicianMarkets,
  technicianServiceCategories,
  markets,
  marketServiceCategories,
  serviceCategories,
} from '../database/schema/index.js';
import type { ApplyTechnicianDto } from './dto/apply-technician.dto.js';

@Injectable()
export class TechniciansService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: Database,
  ) {}

  async apply(userId: string, dto: ApplyTechnicianDto) {
    return this.db.transaction(async (tx) => {
      // Create one profile per user. Concurrent submissions are safe.
      await tx
        .insert(technicianProfiles)
        .values({ userId })
        .onConflictDoNothing({
          target: technicianProfiles.userId,
        });

      const [profile] = await tx
        .select({
          id: technicianProfiles.id,
          status: technicianProfiles.status,
        })
        .from(technicianProfiles)
        .where(eq(technicianProfiles.userId, userId))
        .limit(1);

      if (!profile) {
        throw new ConflictException(
          'Unable to create technician application',
        );
      }

      if (
        profile.status !== 'PENDING' &&
        profile.status !== 'ACTIVE'
      ) {
        throw new ConflictException(
          'This technician profile cannot accept new applications',
        );
      }

      const results = [];

      for (const requestedMarket of dto.markets) {
        // Only active markets accept applications.
        const [market] = await tx
          .select({ id: markets.id })
          .from(markets)
          .where(
            and(
              eq(markets.id, requestedMarket.marketId),
              eq(markets.status, 'ACTIVE'),
            ),
          )
          .limit(1);

        if (!market) {
          throw new BadRequestException(
            `Market ${requestedMarket.marketId} is unavailable`,
          );
        }

        // Every requested category must be active globally
        // and enabled in the selected market.
        const availableCategories = await tx
          .select({
            categoryId: marketServiceCategories.categoryId,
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
              eq(
                marketServiceCategories.marketId,
                requestedMarket.marketId,
              ),
              eq(marketServiceCategories.isActive, true),
              eq(serviceCategories.isActive, true),
              inArray(
                marketServiceCategories.categoryId,
                requestedMarket.categoryIds,
              ),
            ),
          );

        const availableIds = new Set(
          availableCategories.map((item) => item.categoryId),
        );

        const invalidCategoryIds =
          requestedMarket.categoryIds.filter(
            (id) => !availableIds.has(id),
          );

        if (invalidCategoryIds.length > 0) {
          throw new BadRequestException({
            message:
              'One or more categories are unavailable in this market',
            categoryIds: invalidCategoryIds,
          });
        }

        // Create the market application if it does not exist.
        // Existing approval status is never overwritten.
        await tx
          .insert(technicianMarkets)
          .values({
            technicianId: profile.id,
            marketId: requestedMarket.marketId,
          })
          .onConflictDoNothing({
            target: [
              technicianMarkets.technicianId,
              technicianMarkets.marketId,
            ],
          });

        const [technicianMarket] = await tx
          .select({
            id: technicianMarkets.id,
            status: technicianMarkets.status,
          })
          .from(technicianMarkets)
          .where(
            and(
              eq(technicianMarkets.technicianId, profile.id),
              eq(
                technicianMarkets.marketId,
                requestedMarket.marketId,
              ),
            ),
          )
          .limit(1);

        if (
          !technicianMarket ||
          (technicianMarket.status !== 'PENDING' &&
            technicianMarket.status !== 'ACTIVE')
        ) {
          throw new ConflictException(
            `Technician participation in market ${requestedMarket.marketId} cannot accept new categories`,
          );
        }

        // Add only missing category applications.
        // Existing approvals and rejections are preserved.
        await tx
          .insert(technicianServiceCategories)
          .values(
            requestedMarket.categoryIds.map((categoryId) => ({
              technicianMarketId: technicianMarket.id,
              categoryId,
            })),
          )
          .onConflictDoNothing({
            target: [
              technicianServiceCategories.technicianMarketId,
              technicianServiceCategories.categoryId,
            ],
          });

        const categories = await tx
          .select({
            categoryId: technicianServiceCategories.categoryId,
            approvalStatus:
              technicianServiceCategories.approvalStatus,
          })
          .from(technicianServiceCategories)
          .where(
            and(
              eq(
                technicianServiceCategories.technicianMarketId,
                technicianMarket.id,
              ),
              inArray(
                technicianServiceCategories.categoryId,
                requestedMarket.categoryIds,
              ),
            ),
          );

        results.push({
          marketId: requestedMarket.marketId,
          status: technicianMarket.status,
          categories,
        });
      }

      return {
        technicianProfileId: profile.id,
        profileStatus: profile.status,
        markets: results,
      };
    });
  }
}
