import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  and,
  desc,
  eq,
  inArray,
  sql,
} from 'drizzle-orm';
import {
  DRIZZLE_DB,
  type Database,
} from '../database/database.provider.js';
import {
  bookings,
  markets,
  marketServiceCategories,
  repairQuotes,
  repairRequests,
  serviceAreas,
  serviceCategories,
  technicianMarkets,
  technicianProfiles,
  technicianServiceAreaModes,
  technicianServiceAreas,
  technicianServiceCategories,
  users,
} from '../database/schema/index.js';
import type { CreateRepairQuoteDto } from './dto/create-repair-quote.dto.js';

@Injectable()
export class QuotesService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: Database,
  ) {}

  async create(
    userId: string,
    roles: string[],
    requestId: string,
    dto: CreateRepairQuoteDto,
  ) {
    if (!roles.includes('TECHNICIAN')) {
      throw new ForbiddenException('An approved technician account is required');
    }

    const diagnosticFeeMinor = dto.diagnosticFeeMinor ?? 0;

    if (!dto.diagnosticRequired && (diagnosticFeeMinor !== 0 || dto.diagnosticFeeCredited)) {
      throw new BadRequestException(
        'A diagnostic fee or credit requires diagnosis to be enabled',
      );
    }

    return this.db.transaction(async (tx) => {
      const [request] = await tx
        .select()
        .from(repairRequests)
        .where(eq(repairRequests.id, requestId))
        .for('update');

      if (!request) {
        throw new NotFoundException('Repair request not found');
      }

      if (!['OPEN', 'QUOTED'].includes(request.status)) {
        throw new ConflictException('This repair request is no longer accepting quotes');
      }

      const [eligible] = await tx
        .select({
          technicianId: technicianProfiles.id,
          currencyCode: markets.currencyCode,
        })
        .from(technicianProfiles)
        .innerJoin(
          technicianMarkets,
          and(
            eq(technicianMarkets.technicianId, technicianProfiles.id),
            eq(technicianMarkets.marketId, request.marketId),
            eq(technicianMarkets.status, 'ACTIVE'),
          ),
        )
        .innerJoin(
          markets,
          and(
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
              request.categoryId,
            ),
            eq(technicianServiceCategories.approvalStatus, 'APPROVED'),
          ),
        )
        .innerJoin(
          marketServiceCategories,
          and(
            eq(marketServiceCategories.marketId, markets.id),
            eq(marketServiceCategories.categoryId, request.categoryId),
            eq(marketServiceCategories.isActive, true),
          ),
        )
        .innerJoin(
          serviceCategories,
          and(
            eq(serviceCategories.id, request.categoryId),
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
              request.serviceAreaId,
            ),
            eq(technicianServiceAreas.isActive, true),
          ),
        )
        .innerJoin(
          serviceAreas,
          and(
            eq(serviceAreas.id, request.serviceAreaId),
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
            eq(technicianServiceAreaModes.mode, dto.serviceMode),
            eq(technicianServiceAreaModes.isActive, true),
          ),
        )
        .where(
          and(
            eq(technicianProfiles.userId, userId),
            eq(technicianProfiles.status, 'ACTIVE'),
            sql`(
              ${request.servicePreference}::text = 'EITHER'
              OR ${request.servicePreference}::text = ${dto.serviceMode}
            )`,
          ),
        )
        .limit(1);

      if (!eligible) {
        throw new ForbiddenException(
          'You are not approved to serve this request in the selected mode and area',
        );
      }

      const [existing] = await tx
        .select({ id: repairQuotes.id })
        .from(repairQuotes)
        .where(
          and(
            eq(repairQuotes.requestId, requestId),
            eq(repairQuotes.technicianId, eligible.technicianId),
          ),
        )
        .limit(1);

      if (existing) {
        throw new ConflictException('You have already submitted a quote for this request');
      }

      const [created] = await tx
        .insert(repairQuotes)
        .values({
          requestId,
          technicianId: eligible.technicianId,
          priceMinor: dto.priceMinor,
          currencyCode: eligible.currencyCode,
          scope: dto.scope.trim(),
          estimatedCompletionHours: dto.estimatedCompletionHours,
          serviceMode: dto.serviceMode,
          diagnosticRequired: dto.diagnosticRequired,
          diagnosticFeeMinor,
          diagnosticFeeCredited: dto.diagnosticFeeCredited,
          partsArrangement: dto.partsArrangement,
          terms: dto.terms.trim(),
          warranty: dto.warranty?.trim() || null,
        })
        .returning();

      if (request.status === 'OPEN') {
        await tx
          .update(repairRequests)
          .set({
            status: 'QUOTED',
            updatedAt: new Date(),
          })
          .where(eq(repairRequests.id, requestId));
      }

      return created;
    });
  }

  async listForCustomer(userId: string, requestId: string) {
    const [request] = await this.db
      .select({ id: repairRequests.id })
      .from(repairRequests)
      .where(
        and(
          eq(repairRequests.id, requestId),
          eq(repairRequests.customerId, userId),
        ),
      )
      .limit(1);

    if (!request) {
      throw new NotFoundException('Repair request not found');
    }

    return this.db
      .select({
        id: repairQuotes.id,
        priceMinor: repairQuotes.priceMinor,
        currencyCode: repairQuotes.currencyCode,
        scope: repairQuotes.scope,
        estimatedCompletionHours: repairQuotes.estimatedCompletionHours,
        serviceMode: repairQuotes.serviceMode,
        diagnosticRequired: repairQuotes.diagnosticRequired,
        diagnosticFeeMinor: repairQuotes.diagnosticFeeMinor,
        diagnosticFeeCredited: repairQuotes.diagnosticFeeCredited,
        partsArrangement: repairQuotes.partsArrangement,
        terms: repairQuotes.terms,
        warranty: repairQuotes.warranty,
        status: repairQuotes.status,
        createdAt: repairQuotes.createdAt,
        technician: {
          businessName: technicianProfiles.businessName,
          firstName: users.firstName,
          lastName: users.lastName,
        },
      })
      .from(repairQuotes)
      .innerJoin(
        technicianProfiles,
        eq(technicianProfiles.id, repairQuotes.technicianId),
      )
      .innerJoin(users, eq(users.id, technicianProfiles.userId))
      .where(eq(repairQuotes.requestId, requestId))
      .orderBy(desc(repairQuotes.createdAt));
  }

  async accept(userId: string, quoteId: string) {
    return this.db.transaction(async (tx) => {
      const [initialQuote] = await tx
        .select({
          id: repairQuotes.id,
          requestId: repairQuotes.requestId,
        })
        .from(repairQuotes)
        .where(eq(repairQuotes.id, quoteId))
        .limit(1);

      if (!initialQuote) {
        throw new NotFoundException('Quote not found');
      }

      const [request] = await tx
        .select()
        .from(repairRequests)
        .where(eq(repairRequests.id, initialQuote.requestId))
        .for('update');

      if (!request || request.customerId !== userId) {
        throw new NotFoundException('Repair request not found');
      }

      if (!['OPEN', 'QUOTED'].includes(request.status)) {
        throw new ConflictException('This repair request has already been resolved');
      }

      const [quote] = await tx
        .select()
        .from(repairQuotes)
        .where(
          and(
            eq(repairQuotes.id, quoteId),
            eq(repairQuotes.requestId, request.id),
          ),
        )
        .limit(1);

      if (!quote || quote.status !== 'SUBMITTED') {
        throw new ConflictException('This quote is no longer available');
      }

      const [technician] = await tx
        .select({ userId: technicianProfiles.userId })
        .from(technicianProfiles)
        .where(eq(technicianProfiles.id, quote.technicianId))
        .limit(1);

      if (!technician || technician.userId === userId) {
        throw new ForbiddenException(
          'You cannot accept a quote submitted from your own account',
        );
      }

      const [booking] = await tx
        .insert(bookings)
        .values({
          requestId: request.id,
          quoteId: quote.id,
          customerId: userId,
          technicianId: quote.technicianId,
        })
        .returning();

      await tx
        .update(repairQuotes)
        .set({
          status: 'ACCEPTED',
          updatedAt: new Date(),
        })
        .where(eq(repairQuotes.id, quote.id));

      await tx
        .update(repairQuotes)
        .set({
          status: 'NOT_SELECTED',
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(repairQuotes.requestId, request.id),
            eq(repairQuotes.status, 'SUBMITTED'),
          ),
        );

      await tx
        .update(repairRequests)
        .set({
          status: 'ACCEPTED',
          updatedAt: new Date(),
        })
        .where(eq(repairRequests.id, request.id));

      return booking;
    });
  }

  async startWork(userId: string, bookingId: string) {
    return this.transitionBooking(
      userId, bookingId, 'TECHNICIAN', ['ACCEPTED'], 'IN_PROGRESS',
    );
  }

  async markAwaitingParts(userId: string, bookingId: string) {
    return this.transitionBooking(
      userId, bookingId, 'TECHNICIAN', ['IN_PROGRESS'], 'AWAITING_PARTS',
    );
  }

  async resumeWork(userId: string, bookingId: string) {
    return this.transitionBooking(
      userId, bookingId, 'TECHNICIAN', ['AWAITING_PARTS'], 'IN_PROGRESS',
    );
  }

  async completeWork(userId: string, bookingId: string) {
    return this.transitionBooking(
      userId, bookingId, 'TECHNICIAN', ['IN_PROGRESS'], 'COMPLETED',
    );
  }

  async confirmCompletion(userId: string, bookingId: string) {
    return this.transitionBooking(
      userId, bookingId, 'CUSTOMER', ['COMPLETED'], 'CONFIRMED',
    );
  }

  private async transitionBooking(
    userId: string,
    bookingId: string,
    actor: 'TECHNICIAN' | 'CUSTOMER',
    allowedStatuses: Array<(typeof bookings.$inferSelect)['status']>,
    nextStatus: (typeof bookings.$inferSelect)['status'],
  ) {
    return this.db.transaction(async (tx) => {
      const [booking] = await tx
        .select()
        .from(bookings)
        .where(eq(bookings.id, bookingId))
        .for('update');

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (actor === 'CUSTOMER') {
        if (booking.customerId !== userId) {
          throw new NotFoundException('Booking not found');
        }
      } else {
        const [technician] = await tx
          .select({ userId: technicianProfiles.userId })
          .from(technicianProfiles)
          .where(eq(technicianProfiles.id, booking.technicianId))
          .limit(1);

        if (!technician || technician.userId !== userId) {
          throw new NotFoundException('Booking not found');
        }
      }

      if (!allowedStatuses.includes(booking.status)) {
        throw new ConflictException(
          `Cannot change booking from ${booking.status} to ${nextStatus}`,
        );
      }

      const [updated] = await tx
        .update(bookings)
        .set({
          status: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(bookings.id, bookingId))
        .returning();

      return updated;
    });
  }

  async mineBookings(userId: string) {
    return this.db
      .select({
        booking: {
          id: bookings.id,
          status: bookings.status,
          acceptedAt: bookings.acceptedAt,
          createdAt: bookings.createdAt,
          updatedAt: bookings.updatedAt,
        },
        request: {
          id: repairRequests.id,
          description: repairRequests.description,
          deviceBrand: repairRequests.deviceBrand,
          deviceModel: repairRequests.deviceModel,
          servicePreference: repairRequests.servicePreference,
          status: repairRequests.status,
          createdAt: repairRequests.createdAt,
        },
        quote: {
          id: repairQuotes.id,
          priceMinor: repairQuotes.priceMinor,
          currencyCode: repairQuotes.currencyCode,
          scope: repairQuotes.scope,
          estimatedCompletionHours: repairQuotes.estimatedCompletionHours,
          serviceMode: repairQuotes.serviceMode,
          diagnosticRequired: repairQuotes.diagnosticRequired,
          diagnosticFeeMinor: repairQuotes.diagnosticFeeMinor,
          diagnosticFeeCredited: repairQuotes.diagnosticFeeCredited,
          partsArrangement: repairQuotes.partsArrangement,
          terms: repairQuotes.terms,
          warranty: repairQuotes.warranty,
        },
        technician: {
          businessName: technicianProfiles.businessName,
          firstName: users.firstName,
          lastName: users.lastName,
        },
        category: {
          name: serviceCategories.name,
        },
      })
      .from(bookings)
      .innerJoin(
        repairRequests,
        eq(repairRequests.id, bookings.requestId),
      )
      .innerJoin(
        repairQuotes,
        eq(repairQuotes.id, bookings.quoteId),
      )
      .innerJoin(
        technicianProfiles,
        eq(technicianProfiles.id, bookings.technicianId),
      )
      .innerJoin(users, eq(users.id, technicianProfiles.userId))
      .leftJoin(
        serviceCategories,
        eq(serviceCategories.id, repairRequests.categoryId),
      )
      .where(eq(bookings.customerId, userId))
      .orderBy(desc(bookings.acceptedAt), desc(bookings.createdAt));
  }

  async bookingDetails(userId: string, bookingId: string) {
    const [result] = await this.db
      .select({
        booking: bookings,
        request: repairRequests,
        quote: repairQuotes,
        technicianUserId: technicianProfiles.userId,
      })
      .from(bookings)
      .innerJoin(
        repairRequests,
        eq(repairRequests.id, bookings.requestId),
      )
      .innerJoin(
        repairQuotes,
        eq(repairQuotes.id, bookings.quoteId),
      )
      .innerJoin(
        technicianProfiles,
        eq(technicianProfiles.id, bookings.technicianId),
      )
      .where(eq(bookings.id, bookingId))
      .limit(1);

    if (!result) {
      throw new NotFoundException('Booking not found');
    }

    if (
      result.booking.customerId !== userId &&
      result.technicianUserId !== userId
    ) {
      throw new NotFoundException('Booking not found');
    }

    return {
      booking: result.booking,
      quote: result.quote,
      request: {
        id: result.request.id,
        description: result.request.description,
        deviceBrand: result.request.deviceBrand,
        deviceModel: result.request.deviceModel,
        serviceAreaId: result.request.serviceAreaId,
        customerAddress: result.request.customerAddress,
      },
    };
  }
}
