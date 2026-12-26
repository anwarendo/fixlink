import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import {
  and,
  desc,
  eq,
  inArray,
  or,
  sql,
} from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type Database,
} from '../database/database.provider.js';
import {
  repairRequests,
  markets,
  marketServiceCategories,
  serviceCategories,
  serviceAreas,
  technicianProfiles,
  technicianMarkets,
  technicianServiceCategories,
  technicianServiceAreas,
  technicianServiceAreaModes,
} from '../database/schema/index.js';
import type { CreateRepairRequestDto } from './dto/create-repair-request.dto.js';

@Injectable()
export class RequestsService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: Database,
  ) {}

  async create(userId: string, dto: CreateRepairRequestDto) {
    if (
      (dto.customerLatitude === undefined) !==
      (dto.customerLongitude === undefined)
    ) {
      throw new BadRequestException(
        'Latitude and longitude must be provided together',
      );
    }

    if (
      dto.servicePreference === 'CUSTOMER_LOCATION' &&
      !dto.customerAddress?.trim()
    ) {
      throw new BadRequestException(
        'An address is required for customer-location service',
      );
    }

    const [eligible] = await this.db
      .select({ id: markets.id })
      .from(markets)
      .innerJoin(
        marketServiceCategories,
        and(
          eq(marketServiceCategories.marketId, markets.id),
          eq(marketServiceCategories.categoryId, dto.categoryId),
          eq(marketServiceCategories.isActive, true),
        ),
      )
      .innerJoin(
        serviceCategories,
        and(
          eq(serviceCategories.id, marketServiceCategories.categoryId),
          eq(serviceCategories.isActive, true),
        ),
      )
      .innerJoin(
        serviceAreas,
        and(
          eq(serviceAreas.marketId, markets.id),
          eq(serviceAreas.id, dto.serviceAreaId),
          eq(serviceAreas.isActive, true),
        ),
      )
      .where(
        and(
          eq(markets.id, dto.marketId),
          eq(markets.status, 'ACTIVE'),
        ),
      )
      .limit(1);

    if (!eligible) {
      throw new BadRequestException(
        'The selected market, category, or service area is unavailable',
      );
    }

    const [created] = await this.db
      .insert(repairRequests)
      .values({
        customerId: userId,
        marketId: dto.marketId,
        categoryId: dto.categoryId,
        serviceAreaId: dto.serviceAreaId,
        servicePreference: dto.servicePreference,
        description: dto.description.trim(),
        deviceBrand: dto.deviceBrand?.trim() || null,
        deviceModel: dto.deviceModel?.trim() || null,
        customerAddress: dto.customerAddress?.trim() || null,
        customerLatitude: dto.customerLatitude ?? null,
        customerLongitude: dto.customerLongitude ?? null,
      })
      .returning();

    return created;
  }

  async mine(userId: string) {
    return this.db
      .select({
        id: repairRequests.id,
        categoryId: repairRequests.categoryId,
        categoryName: serviceCategories.name,
        servicePreference: repairRequests.servicePreference,
        deviceBrand: repairRequests.deviceBrand,
        deviceModel: repairRequests.deviceModel,
        description: repairRequests.description,
        status: repairRequests.status,
        createdAt: repairRequests.createdAt,
        updatedAt: repairRequests.updatedAt,
      })
      .from(repairRequests)
      .innerJoin(
        serviceCategories,
        eq(repairRequests.categoryId, serviceCategories.id),
      )
      .where(eq(repairRequests.customerId, userId))
      .orderBy(desc(repairRequests.createdAt))
      .limit(100);
  }

  async available(userId: string, roles: string[]) {
    if (!roles.includes('TECHNICIAN')) {
      throw new ForbiddenException(
        'An approved technician account is required',
      );
    }

    return this.db
      .selectDistinct({
        id: repairRequests.id,
        marketId: repairRequests.marketId,
        categoryId: repairRequests.categoryId,
        serviceAreaId: repairRequests.serviceAreaId,
        servicePreference: repairRequests.servicePreference,
        deviceBrand: repairRequests.deviceBrand,
        deviceModel: repairRequests.deviceModel,
        description: repairRequests.description,
        status: repairRequests.status,
        createdAt: repairRequests.createdAt,
      })
      .from(repairRequests)
      .innerJoin(
        technicianProfiles,
        eq(technicianProfiles.userId, userId),
      )
      .innerJoin(
        technicianMarkets,
        and(
          eq(technicianMarkets.technicianId, technicianProfiles.id),
          eq(technicianMarkets.status, 'ACTIVE'),
        ),
      )
      .innerJoin(
        markets,
        and(
          eq(markets.id, repairRequests.marketId),
          eq(markets.id, technicianMarkets.marketId),
          eq(markets.status, 'ACTIVE'),
        ),
      )
      .innerJoin(
        technicianServiceCategories,
        and(
          eq(
            technicianServiceCategories.technicianMarketId,
            technicianMarkets.id,
          ),
          eq(
            technicianServiceCategories.categoryId,
            repairRequests.categoryId,
          ),
          eq(technicianServiceCategories.approvalStatus, 'APPROVED'),
        ),
      )
      .innerJoin(
        marketServiceCategories,
        and(
          eq(marketServiceCategories.marketId, markets.id),
          eq(
            marketServiceCategories.categoryId,
            repairRequests.categoryId,
          ),
          eq(marketServiceCategories.isActive, true),
        ),
      )
      .innerJoin(
        serviceCategories,
        and(
          eq(serviceCategories.id, repairRequests.categoryId),
          eq(serviceCategories.isActive, true),
        ),
      )
      .innerJoin(
        technicianServiceAreas,
        and(
          eq(
            technicianServiceAreas.technicianMarketId,
            technicianMarkets.id,
          ),
          eq(
            technicianServiceAreas.serviceAreaId,
            repairRequests.serviceAreaId,
          ),
          eq(technicianServiceAreas.isActive, true),
        ),
      )
      .innerJoin(
        serviceAreas,
        and(
          eq(serviceAreas.id, repairRequests.serviceAreaId),
          eq(serviceAreas.marketId, markets.id),
          eq(serviceAreas.isActive, true),
        ),
      )
      .innerJoin(
        technicianServiceAreaModes,
        and(
          eq(
            technicianServiceAreaModes.technicianServiceAreaId,
            technicianServiceAreas.id,
          ),
          eq(technicianServiceAreaModes.isActive, true),
        ),
      )
      .where(
        and(
          eq(technicianProfiles.status, 'ACTIVE'),
          inArray(repairRequests.status, ['OPEN', 'QUOTED']),
          or(
            eq(repairRequests.servicePreference, 'EITHER'),
            sql`${repairRequests.servicePreference}::text = ${technicianServiceAreaModes.mode}::text`,
          ),
        ),
      )
      .orderBy(desc(repairRequests.createdAt))
      .limit(100);
  }
}
