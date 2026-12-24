import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type Database,
} from '../database/database.provider.js';
import {
  users,
  userRoles,
  technicianProfiles,
  technicianMarkets,
  technicianServiceCategories,
  markets,
  serviceCategories,
  marketServiceCategories,
} from '../database/schema/index.js';
import type { ReviewDecisionDto } from './dto/review-decision.dto.js';

@Injectable()
export class AdminService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: Database,
  ) {}

  async getReviewQueue() {
    const profiles = await this.db
      .select({
        id: technicianProfiles.id,
        userId: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        businessName: technicianProfiles.businessName,
        status: technicianProfiles.status,
        submittedAt: technicianProfiles.applicationSubmittedAt,
      })
      .from(technicianProfiles)
      .innerJoin(users, eq(technicianProfiles.userId, users.id))
      .where(eq(technicianProfiles.status, 'PENDING'));

    const marketApplications = await this.db
      .select({
        id: technicianMarkets.id,
        technicianProfileId: technicianProfiles.id,
        businessName: technicianProfiles.businessName,
        email: users.email,
        marketId: markets.id,
        marketName: markets.name,
        status: technicianMarkets.status,
        submittedAt: technicianMarkets.createdAt,
      })
      .from(technicianMarkets)
      .innerJoin(
        technicianProfiles,
        eq(technicianMarkets.technicianId, technicianProfiles.id),
      )
      .innerJoin(users, eq(technicianProfiles.userId, users.id))
      .innerJoin(markets, eq(technicianMarkets.marketId, markets.id))
      .where(eq(technicianMarkets.status, 'PENDING'));

    const categoryApplications = await this.db
      .select({
        id: technicianServiceCategories.id,
        technicianMarketId: technicianMarkets.id,
        technicianProfileId: technicianProfiles.id,
        businessName: technicianProfiles.businessName,
        email: users.email,
        marketName: markets.name,
        categoryId: serviceCategories.id,
        categoryName: serviceCategories.name,
        approvalStatus:
          technicianServiceCategories.approvalStatus,
        submittedAt: technicianServiceCategories.createdAt,
      })
      .from(technicianServiceCategories)
      .innerJoin(
        technicianMarkets,
        eq(
          technicianServiceCategories.technicianMarketId,
          technicianMarkets.id,
        ),
      )
      .innerJoin(
        technicianProfiles,
        eq(technicianMarkets.technicianId, technicianProfiles.id),
      )
      .innerJoin(users, eq(technicianProfiles.userId, users.id))
      .innerJoin(markets, eq(technicianMarkets.marketId, markets.id))
      .innerJoin(
        serviceCategories,
        eq(technicianServiceCategories.categoryId, serviceCategories.id),
      )
      .where(
        eq(technicianServiceCategories.approvalStatus, 'PENDING'),
      );

    return {
      profiles,
      markets: marketApplications,
      categories: categoryApplications,
    };
  }

  async reviewProfile(
    profileId: string,
    adminId: string,
    dto: ReviewDecisionDto,
  ) {
    return this.db.transaction(async (tx) => {
      const [profile] = await tx
        .select({ id: technicianProfiles.id })
        .from(technicianProfiles)
        .where(eq(technicianProfiles.id, profileId))
        .limit(1);

      if (!profile) {
        throw new NotFoundException('Technician profile not found');
      }

      const [updated] = await tx
        .update(technicianProfiles)
        .set({
          status: dto.decision === 'APPROVE' ? 'ACTIVE' : 'REJECTED',
          applicationReviewedBy: adminId,
          applicationReviewedAt: new Date(),
          applicationReviewNotes: dto.notes?.trim() || null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(technicianProfiles.id, profileId),
            eq(technicianProfiles.status, 'PENDING'),
          ),
        )
        .returning({
          id: technicianProfiles.id,
          status: technicianProfiles.status,
        });

      if (!updated) {
        throw new ConflictException(
          'This technician profile has already been reviewed',
        );
      }

      return updated;
    });
  }

  async reviewMarket(
    technicianMarketId: string,
    adminId: string,
    dto: ReviewDecisionDto,
  ) {
    return this.db.transaction(async (tx) => {
      const [application] = await tx
        .select({
          id: technicianMarkets.id,
          profileStatus: technicianProfiles.status,
          marketStatus: markets.status,
        })
        .from(technicianMarkets)
        .innerJoin(
          technicianProfiles,
          eq(technicianMarkets.technicianId, technicianProfiles.id),
        )
        .innerJoin(markets, eq(technicianMarkets.marketId, markets.id))
        .where(eq(technicianMarkets.id, technicianMarketId))
        .limit(1);

      if (!application) {
        throw new NotFoundException('Market application not found');
      }

      if (dto.decision === 'APPROVE') {
        if (application.profileStatus !== 'ACTIVE') {
          throw new ConflictException(
            'Approve the technician profile before approving market participation',
          );
        }

        if (application.marketStatus !== 'ACTIVE') {
          throw new ConflictException('This market is not active');
        }
      }

      const [updated] = await tx
        .update(technicianMarkets)
        .set({
          status: dto.decision === 'APPROVE' ? 'ACTIVE' : 'REJECTED',
          reviewedBy: adminId,
          reviewedAt: new Date(),
          reviewNotes: dto.notes?.trim() || null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(technicianMarkets.id, technicianMarketId),
            eq(technicianMarkets.status, 'PENDING'),
          ),
        )
        .returning({
          id: technicianMarkets.id,
          status: technicianMarkets.status,
        });

      if (!updated) {
        throw new ConflictException(
          'This market application has already been reviewed',
        );
      }

      return updated;
    });
  }

  async reviewCategory(
    categoryApplicationId: string,
    adminId: string,
    dto: ReviewDecisionDto,
  ) {
    return this.db.transaction(async (tx) => {
      const [application] = await tx
        .select({
          id: technicianServiceCategories.id,
          profileId: technicianProfiles.id,
          userId: technicianProfiles.userId,
          profileStatus: technicianProfiles.status,
          marketParticipationStatus: technicianMarkets.status,
          marketStatus: markets.status,
          categoryIsActive: serviceCategories.isActive,
          marketCategoryIsActive: marketServiceCategories.isActive,
        })
        .from(technicianServiceCategories)
        .innerJoin(
          technicianMarkets,
          eq(
            technicianServiceCategories.technicianMarketId,
            technicianMarkets.id,
          ),
        )
        .innerJoin(
          technicianProfiles,
          eq(technicianMarkets.technicianId, technicianProfiles.id),
        )
        .innerJoin(markets, eq(technicianMarkets.marketId, markets.id))
        .innerJoin(
          serviceCategories,
          eq(technicianServiceCategories.categoryId, serviceCategories.id),
        )
        .leftJoin(
          marketServiceCategories,
          and(
            eq(marketServiceCategories.marketId, technicianMarkets.marketId),
            eq(marketServiceCategories.categoryId, technicianServiceCategories.categoryId),
          ),
        )
        .where(
          eq(technicianServiceCategories.id, categoryApplicationId),
        )
        .limit(1);

      if (!application) {
        throw new NotFoundException('Category application not found');
      }

      if (dto.decision === 'APPROVE') {
        if (application.profileStatus !== 'ACTIVE') {
          throw new ConflictException(
            'Approve the technician profile first',
          );
        }

        if (application.marketParticipationStatus !== 'ACTIVE') {
          throw new ConflictException(
            'Approve the technician market participation first',
          );
        }

        if (application.marketStatus !== 'ACTIVE') {
          throw new ConflictException('This market is not active');
        }

        if (!application.categoryIsActive) {
          throw new ConflictException('This service category is inactive');
        }

        if (!application.marketCategoryIsActive) {
          throw new ConflictException(
            'This service category is not active in this market',
          );
        }
      }

      const [updated] = await tx
        .update(technicianServiceCategories)
        .set({
          approvalStatus:
            dto.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
          reviewedBy: adminId,
          reviewedAt: new Date(),
          reviewNotes: dto.notes?.trim() || null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(
              technicianServiceCategories.id,
              categoryApplicationId,
            ),
            eq(
              technicianServiceCategories.approvalStatus,
              'PENDING',
            ),
          ),
        )
        .returning({
          id: technicianServiceCategories.id,
          approvalStatus: technicianServiceCategories.approvalStatus,
        });

      if (!updated) {
        throw new ConflictException(
          'This category application has already been reviewed',
        );
      }

      if (dto.decision === 'APPROVE') {
        await tx
          .insert(userRoles)
          .values({
            userId: application.userId,
            role: 'TECHNICIAN',
          })
          .onConflictDoNothing({
            target: [userRoles.userId, userRoles.role],
          });
      }

      return updated;
    });
  }
}
