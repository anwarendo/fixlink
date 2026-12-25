import { sql } from 'drizzle-orm';

import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  doublePrecision,
  timestamp,
  uniqueIndex,
  index,
  check,
  AnyPgColumn,
} from 'drizzle-orm/pg-core';

// ------------------------------------------
// Enums
// ------------------------------------------

export const userRoleEnum = pgEnum('user_role', [
  'CUSTOMER',
  'TECHNICIAN',
  'ADMIN',
]);

export const userStatusEnum = pgEnum('user_status', [
  'ACTIVE',
  'SUSPENDED',
  'DISABLED',
]);

export const technicianStatusEnum = pgEnum('technician_status', [
  'PENDING',
  'ACTIVE',
  'PAUSED',
  'SUSPENDED',
  'REJECTED',
]);

export const categoryApprovalStatusEnum = pgEnum(
  'category_approval_status',
  [
    'PENDING',
    'APPROVED',
    'REJECTED',
    'SUSPENDED',
  ],
);

export const serviceModeEnum = pgEnum('service_mode', [
  'SHOP',
  'CUSTOMER_LOCATION',
]);

export const marketStatusEnum = pgEnum('market_status', [
  'ACTIVE',
  'PAUSED',
  'INACTIVE',
]);

export const serviceAreaTypeEnum = pgEnum('service_area_type', [
  'REGION',
  'CITY',
  'TOWN',
  'VILLAGE',
  'DISTRICT',
  'NEIGHBORHOOD',
  'OTHER',
]);

export const technicianMarketStatusEnum = pgEnum(
  'technician_market_status',
  [
    'PENDING',
    'ACTIVE',
    'PAUSED',
    'SUSPENDED',
    'REJECTED',
  ],
);


// ------------------------------------------
// Users
// ------------------------------------------

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    email: varchar('email', { length: 320 }).unique(),

    passwordHash: varchar('password_hash', {
      length: 255,
    }),

    firstName: varchar('first_name', {
      length: 100,
    }),

    lastName: varchar('last_name', {
      length: 100,
    }),

    phone: varchar('phone', { length: 30 }),

    status: userStatusEnum('status')
      .notNull()
      .default('ACTIVE'),

    emailVerifiedAt: timestamp('email_verified_at', {
      withTimezone: true,
    }),

    phoneVerifiedAt: timestamp('phone_verified_at', {
      withTimezone: true,
    }),

    lastLoginAt: timestamp('last_login_at', {
      withTimezone: true,
    }),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('users_status_idx').on(table.status),
  ],
);

// ------------------------------------------
// User roles
// ------------------------------------------

export const userRoles = pgTable(
  'user_roles',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    role: userRoleEnum('role').notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('user_roles_user_role_unique').on(
      table.userId,
      table.role,
    ),
    index('user_roles_role_idx').on(table.role),
  ],
);

// ------------------------------------------
// Technician profiles
// ------------------------------------------

export const technicianProfiles = pgTable(
  'technician_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),

    businessName: varchar('business_name', {
      length: 150,
    }),

    bio: text('bio'),

    yearsExperience: integer('years_experience'),

    profileImageUrl: text('profile_image_url'),

    status: technicianStatusEnum('status')
      .notNull()
      .default('PENDING'),

    applicationSubmittedAt: timestamp('application_submitted_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    applicationReviewedBy: uuid('application_reviewed_by')
      .references(() => users.id, { onDelete: 'set null' }),

    applicationReviewedAt: timestamp('application_reviewed_at', {
      withTimezone: true,
    }),

    applicationReviewNotes: text('application_review_notes'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('technician_profiles_status_idx').on(table.status),
  ],
);

// ------------------------------------------
// Service categories
// ------------------------------------------

export const serviceCategories = pgTable(
  'service_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    name: varchar('name', { length: 120 })
      .notNull(),

    slug: varchar('slug', { length: 140 })
      .notNull()
      .unique(),

    description: text('description'),

    isActive: boolean('is_active')
      .notNull()
      .default(true),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('service_categories_active_idx').on(table.isActive),
  ],
);

// ------------------------------------------
// Markets
// ------------------------------------------

export const markets = pgTable(
  'markets',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    // ISO 3166-1 alpha-2 country code, e.g. ET or US.
    code: varchar('code', { length: 2 })
      .notNull()
      .unique(),

    name: varchar('name', { length: 120 })
      .notNull(),

    // ISO 4217 currency code, e.g. ETB or USD.
    currencyCode: varchar('currency_code', { length: 3 })
      .notNull(),

    defaultTimezone: varchar('default_timezone', {
      length: 64,
    }).notNull(),

    defaultLocale: varchar('default_locale', {
      length: 20,
    }).notNull().default('en'),

    status: marketStatusEnum('status')
      .notNull()
      .default('ACTIVE'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('markets_status_idx').on(table.status),
  ],
);

// ------------------------------------------
// Service areas
// ------------------------------------------

export const serviceAreas = pgTable(
  'service_areas',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    marketId: uuid('market_id')
      .notNull()
      .references(() => markets.id, {
        onDelete: 'restrict',
      }),

    parentAreaId: uuid('parent_area_id').references(
      (): AnyPgColumn => serviceAreas.id,
      { onDelete: 'restrict' },
    ),

    name: varchar('name', { length: 150 })
      .notNull(),

    slug: varchar('slug', { length: 180 })
      .notNull(),

    type: serviceAreaTypeEnum('type')
      .notNull(),

    // Optional external geographic identifier.
    code: varchar('code', { length: 100 }),

    isActive: boolean('is_active')
      .notNull()
      .default(true),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('service_areas_market_slug_unique').on(
      table.marketId,
      table.slug,
    ),
    index('service_areas_market_idx').on(table.marketId),
    index('service_areas_parent_idx').on(table.parentAreaId),
    index('service_areas_active_idx').on(table.isActive),
  ],
);

// ------------------------------------------
// Categories available in each market
// ------------------------------------------

export const marketServiceCategories = pgTable(
  'market_service_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    marketId: uuid('market_id')
      .notNull()
      .references(() => markets.id, {
        onDelete: 'cascade',
      }),

    categoryId: uuid('category_id')
      .notNull()
      .references(() => serviceCategories.id, {
        onDelete: 'restrict',
      }),

    isActive: boolean('is_active')
      .notNull()
      .default(true),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('market_service_category_unique').on(
      table.marketId,
      table.categoryId,
    ),
    index('market_service_categories_category_idx').on(
      table.categoryId,
    ),
  ],
);

// ------------------------------------------
// Technician participation in markets
// ------------------------------------------

export const technicianMarkets = pgTable(
  'technician_markets',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianId: uuid('technician_id')
      .notNull()
      .references(() => technicianProfiles.id, {
        onDelete: 'cascade',
      }),

    marketId: uuid('market_id')
      .notNull()
      .references(() => markets.id, {
        onDelete: 'restrict',
      }),

    status: technicianMarketStatusEnum('status')
      .notNull()
      .default('PENDING'),

    isOnline: boolean('is_online')
      .notNull()
      .default(false),

    reviewedBy: uuid('reviewed_by').references(
      () => users.id,
      { onDelete: 'set null' },
    ),

    reviewedAt: timestamp('reviewed_at', {
      withTimezone: true,
    }),

    reviewNotes: text('review_notes'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('technician_market_unique').on(
      table.technicianId,
      table.marketId,
    ),
    index('technician_markets_market_status_idx').on(
      table.marketId,
      table.status,
    ),
    index('technician_markets_technician_idx').on(
      table.technicianId,
    ),
  ],
);

// ------------------------------------------
// Technician category approvals per market
// ------------------------------------------

export const technicianServiceCategories = pgTable(
  'technician_service_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianMarketId: uuid('technician_market_id')
      .notNull()
      .references(() => technicianMarkets.id, {
        onDelete: 'cascade',
      }),

    categoryId: uuid('category_id')
      .notNull()
      .references(() => serviceCategories.id, {
        onDelete: 'restrict',
      }),

    approvalStatus: categoryApprovalStatusEnum(
      'approval_status',
    ).notNull().default('PENDING'),

    reviewedBy: uuid('reviewed_by').references(
      () => users.id,
      { onDelete: 'set null' },
    ),

    reviewedAt: timestamp('reviewed_at', {
      withTimezone: true,
    }),

    reviewNotes: text('review_notes'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('technician_market_category_unique').on(
      table.technicianMarketId,
      table.categoryId,
    ),
    index('technician_categories_approval_idx').on(
      table.categoryId,
      table.approvalStatus,
    ),
  ],
);

// ------------------------------------------
// Optional technician shop locations
// ------------------------------------------

export const technicianShops = pgTable(
  'technician_shops',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianMarketId: uuid('technician_market_id')
      .notNull()
      .references(() => technicianMarkets.id, {
        onDelete: 'cascade',
      }),

    serviceAreaId: uuid('service_area_id')
      .notNull()
      .references(() => serviceAreas.id, {
        onDelete: 'restrict',
      }),

    name: varchar('name', { length: 150 })
      .notNull(),

    address: text('address')
      .notNull(),

    latitude: doublePrecision('latitude'),

    longitude: doublePrecision('longitude'),

    phone: varchar('phone', { length: 30 }),

    isActive: boolean('is_active')
      .notNull()
      .default(true),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('technician_shops_market_idx').on(
      table.technicianMarketId,
    ),
    index('technician_shops_area_idx').on(
      table.serviceAreaId,
    ),
    index('technician_shops_active_idx').on(table.isActive),
    check(
      'technician_shops_latitude_range',
      sql`${table.latitude} IS NULL OR (${table.latitude} >= -90 AND ${table.latitude} <= 90)`,
    ),
    check(
      'technician_shops_longitude_range',
      sql`${table.longitude} IS NULL OR (${table.longitude} >= -180 AND ${table.longitude} <= 180)`,
    ),
  ],
);

// ------------------------------------------
// Technician service areas
// ------------------------------------------

export const technicianServiceAreas = pgTable(
  'technician_service_areas',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianMarketId: uuid('technician_market_id')
      .notNull()
      .references(() => technicianMarkets.id, {
        onDelete: 'cascade',
      }),

    serviceAreaId: uuid('service_area_id')
      .notNull()
      .references(() => serviceAreas.id, {
        onDelete: 'restrict',
      }),

    isActive: boolean('is_active')
      .notNull()
      .default(true),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('technician_service_area_unique').on(
      table.technicianMarketId,
      table.serviceAreaId,
    ),
    index('technician_service_areas_area_idx').on(
      table.serviceAreaId,
      table.isActive,
    ),
  ],
);

// ------------------------------------------
// Service modes offered in each area
// ------------------------------------------

export const technicianServiceAreaModes = pgTable(
  'technician_service_area_modes',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianServiceAreaId: uuid('technician_service_area_id')
      .notNull()
      .references(() => technicianServiceAreas.id, {
        onDelete: 'cascade',
      }),

    mode: serviceModeEnum('mode').notNull(),

    isActive: boolean('is_active')
      .notNull()
      .default(true),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('technician_service_area_mode_unique').on(
      table.technicianServiceAreaId,
      table.mode,
    ),
    index('technician_service_area_modes_active_idx').on(
      table.mode,
      table.isActive,
    ),
  ],
);


// ------------------------------------------
// Authentication sessions
// ------------------------------------------

export const authSessions = pgTable(
  'auth_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),

    expiresAt: timestamp('expires_at', {
      withTimezone: true,
    }).notNull(),

    revokedAt: timestamp('revoked_at', {
      withTimezone: true,
    }),

    lastUsedAt: timestamp('last_used_at', {
      withTimezone: true,
    }),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('auth_sessions_user_idx').on(table.userId),
    index('auth_sessions_expiry_idx').on(table.expiresAt),
  ],
);

// ------------------------------------------
// Refresh tokens
// ------------------------------------------

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, {
        onDelete: 'cascade',
      }),

    tokenHash: varchar('token_hash', {
      length: 64,
    }).notNull().unique(),

    sessionId: uuid('session_id')
      .notNull()
      .references(() => authSessions.id, {
        onDelete: 'cascade',
      }),

    expiresAt: timestamp('expires_at', {
      withTimezone: true,
    }).notNull(),

    revokedAt: timestamp('revoked_at', {
      withTimezone: true,
    }),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('refresh_tokens_user_idx').on(table.userId),
    index('refresh_tokens_session_idx').on(table.sessionId),
    index('refresh_tokens_expiry_idx').on(table.expiresAt),
  ],
);

// ------------------------------------------
// External authentication identities
// ------------------------------------------

export const authIdentities = pgTable(
  'auth_identities',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    provider: varchar('provider', { length: 40 }).notNull(),

    providerSubject: varchar('provider_subject', {
      length: 255,
    }).notNull(),

    providerEmail: varchar('provider_email', {
      length: 320,
    }),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    lastUsedAt: timestamp('last_used_at', {
      withTimezone: true,
    }),
  },
  (table) => [
    uniqueIndex('auth_identities_provider_subject_unique').on(
      table.provider,
      table.providerSubject,
    ),
    index('auth_identities_user_idx').on(table.userId),
  ],
);

// ------------------------------------------
// Repair requests
// ------------------------------------------

export const requestServicePreferenceEnum = pgEnum(
  'request_service_preference',
  ['SHOP', 'CUSTOMER_LOCATION', 'EITHER'],
);

export const repairRequestStatusEnum = pgEnum(
  'repair_request_status',
  ['OPEN', 'QUOTED', 'ACCEPTED', 'CANCELLED', 'EXPIRED'],
);

export const repairRequests = pgTable(
  'repair_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    customerId: uuid('customer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),

    marketId: uuid('market_id')
      .notNull()
      .references(() => markets.id, { onDelete: 'restrict' }),

    categoryId: uuid('category_id')
      .notNull()
      .references(() => serviceCategories.id, { onDelete: 'restrict' }),

    serviceAreaId: uuid('service_area_id')
      .notNull()
      .references(() => serviceAreas.id, { onDelete: 'restrict' }),

    servicePreference: requestServicePreferenceEnum(
      'service_preference',
    ).notNull(),

    deviceBrand: varchar('device_brand', { length: 100 }),

    deviceModel: varchar('device_model', { length: 120 }),

    description: text('description').notNull(),

    // Private customer location: never expose in technician discovery.
    customerAddress: text('customer_address'),

    customerLatitude: doublePrecision('customer_latitude'),

    customerLongitude: doublePrecision('customer_longitude'),

    status: repairRequestStatusEnum('status')
      .notNull()
      .default('OPEN'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index('repair_requests_customer_status_idx').on(
      table.customerId,
      table.status,
    ),
    index('repair_requests_market_category_status_idx').on(
      table.marketId,
      table.categoryId,
      table.status,
    ),
    index('repair_requests_area_status_idx').on(
      table.serviceAreaId,
      table.status,
    ),
    check(
      'repair_requests_latitude_range_check',
      sql`${table.customerLatitude} IS NULL OR (${table.customerLatitude} >= -90 AND ${table.customerLatitude} <= 90)`,
    ),
    check(
      'repair_requests_longitude_range_check',
      sql`${table.customerLongitude} IS NULL OR (${table.customerLongitude} >= -180 AND ${table.customerLongitude} <= 180)`,
    ),
    check(
      'repair_requests_coordinates_pair_check',
      sql`(${table.customerLatitude} IS NULL) = (${table.customerLongitude} IS NULL)`,
    ),
  ],
);


// ------------------------------------------
// Repair quotes and bookings
// ------------------------------------------

export const repairQuoteStatusEnum = pgEnum(
  'repair_quote_status',
  ['SUBMITTED', 'ACCEPTED', 'NOT_SELECTED', 'WITHDRAWN'],
);

export const partsArrangementEnum = pgEnum(
  'parts_arrangement',
  ['CUSTOMER_PURCHASES', 'TECHNICIAN_SUPPLIES'],
);

export const bookingStatusEnum = pgEnum(
  'booking_status',
  [
    'ACCEPTED',
    'IN_PROGRESS',
    'AWAITING_PARTS',
    'COMPLETED',
    'CONFIRMED',
    'CANCELLED',
    'DISPUTED',
  ],
);

export const repairQuotes = pgTable(
  'repair_quotes',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    requestId: uuid('request_id')
      .notNull()
      .references(() => repairRequests.id, { onDelete: 'restrict' }),

    technicianId: uuid('technician_id')
      .notNull()
      .references(() => technicianProfiles.id, { onDelete: 'restrict' }),

    priceMinor: integer('price_minor').notNull(),

    currencyCode: varchar('currency_code', { length: 3 }).notNull(),

    scope: text('scope').notNull(),

    estimatedCompletionHours: integer('estimated_completion_hours').notNull(),

    serviceMode: serviceModeEnum('service_mode').notNull(),

    diagnosticRequired: boolean('diagnostic_required')
      .notNull()
      .default(false),

    diagnosticFeeMinor: integer('diagnostic_fee_minor')
      .notNull()
      .default(0),

    diagnosticFeeCredited: boolean('diagnostic_fee_credited')
      .notNull()
      .default(false),

    partsArrangement: partsArrangementEnum('parts_arrangement').notNull(),

    terms: text('terms').notNull(),

    warranty: text('warranty'),

    status: repairQuoteStatusEnum('status')
      .notNull()
      .default('SUBMITTED'),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('repair_quotes_request_technician_unique').on(
      table.requestId,
      table.technicianId,
    ),
    index('repair_quotes_request_status_idx').on(
      table.requestId,
      table.status,
    ),
    index('repair_quotes_technician_created_idx').on(
      table.technicianId,
      table.createdAt,
    ),
    check('repair_quotes_price_nonnegative', sql`${table.priceMinor} >= 0`),
    check(
      'repair_quotes_diagnostic_fee_nonnegative',
      sql`${table.diagnosticFeeMinor} >= 0`,
    ),
    check(
      'repair_quotes_estimated_hours_positive',
      sql`${table.estimatedCompletionHours} > 0`,
    ),
    check(
      'repair_quotes_diagnostic_fee_consistency',
      sql`${table.diagnosticRequired} OR ${table.diagnosticFeeMinor} = 0`,
    ),
    check(
      'repair_quotes_diagnostic_credit_consistency',
      sql`NOT ${table.diagnosticFeeCredited} OR ${table.diagnosticRequired}`,
    ),
  ],
);

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    requestId: uuid('request_id')
      .notNull()
      .references(() => repairRequests.id, { onDelete: 'restrict' }),

    quoteId: uuid('quote_id')
      .notNull()
      .references(() => repairQuotes.id, { onDelete: 'restrict' }),

    customerId: uuid('customer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),

    technicianId: uuid('technician_id')
      .notNull()
      .references(() => technicianProfiles.id, { onDelete: 'restrict' }),

    status: bookingStatusEnum('status')
      .notNull()
      .default('ACCEPTED'),

    acceptedAt: timestamp('accepted_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('bookings_request_unique').on(table.requestId),
    uniqueIndex('bookings_quote_unique').on(table.quoteId),
    index('bookings_customer_status_idx').on(
      table.customerId,
      table.status,
    ),
    index('bookings_technician_status_idx').on(
      table.technicianId,
      table.status,
    ),
  ],
);
