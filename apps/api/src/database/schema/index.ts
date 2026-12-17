import {
  pgEnum,
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  uniqueIndex,
  index,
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

// ------------------------------------------
// Users
// ------------------------------------------

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    email: varchar('email', { length: 320 })
      .unique(),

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
// Technician category approvals
// ------------------------------------------

export const technicianServiceCategories = pgTable(
  'technician_service_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianId: uuid('technician_id')
      .notNull()
      .references(() => technicianProfiles.id, {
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
    uniqueIndex('technician_category_unique').on(
      table.technicianId,
      table.categoryId,
    ),
    index('technician_categories_approval_idx').on(
      table.categoryId,
      table.approvalStatus,
    ),
  ],
);

// ------------------------------------------
// Technician service modes
// ------------------------------------------

export const technicianServiceModes = pgTable(
  'technician_service_modes',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    technicianId: uuid('technician_id')
      .notNull()
      .references(() => technicianProfiles.id, {
        onDelete: 'cascade',
      }),

    mode: serviceModeEnum('mode').notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('technician_service_mode_unique').on(
      table.technicianId,
      table.mode,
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
