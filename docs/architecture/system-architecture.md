# FixLink System Architecture

## 1. Overview

FixLink uses a modular architecture designed to support a managed repair marketplace.

The system should remain portable, maintainable and suitable for deployment on a single VPS in the future.

The initial development and portfolio deployment may use managed infrastructure.

## 2. Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- NestJS
- TypeScript
- REST API
- PostgreSQL
- Drizzle ORM

### Infrastructure

Initial portfolio deployment:

- GitHub for source control.
- Vercel for frontend hosting.
- Render for API hosting.
- Supabase for managed PostgreSQL and potentially object storage.

Future self-hosted deployment:

- Docker Compose.
- PostgreSQL.
- Caddy or equivalent reverse proxy.
- Self-hosted object storage.

Managed providers should be replaceable without rewriting marketplace business logic.

## 3. Architectural Principles

- Modular monolith initially.
- Domain logic belongs in the backend.
- PostgreSQL is the authoritative business-data store.
- REST APIs support all essential operations.
- Real-time communication is optional.
- AI is optional and provider-independent.
- External integrations use replaceable adapters.
- Sensitive operations require authorization.
- Financial operations must be auditable.

## 4. Planned Domain Modules

Potential modules:

- Auth
- Users
- Markets
- Technicians
- Categories
- Competence approvals
- Service areas
- Repair requests
- Quotations
- Bookings
- Parts procurement
- Payments
- Commissions
- Settlements
- Reviews
- Disputes
- Notifications
- Administration
- Audit

The exact module boundaries should evolve with implementation.

## 5. Authentication and Authorization

FixLink owns its authentication and authorization domain.

Supported or planned identity methods include:

- Email/password.
- Telegram Login.
- Google.
- Apple.
- Passkeys.

Authentication identity providers must be distinguished from email, SMS and messaging delivery providers.

Roles and market membership should remain separate concepts.

Authorization must be enforced by the backend, not merely by frontend visibility.

## 6. Database

PostgreSQL is the authoritative store for:

- Users.
- Technician profiles.
- Marketplace requests.
- Quotations.
- Bookings.
- Financial records.
- Warranty terms.
- Disputes.
- Audit records.

Drizzle ORM manages database schema and migrations.

Financial amounts should use integer minor units and explicit currency codes.

## 7. Location

OpenStreetMap and Leaflet are the planned mapping foundation.

Location functionality may include:

- Customer service locations.
- Technician service areas.
- Workshop locations.
- Geographic matching.

Precise customer addresses must be protected.

Live technician tracking is optional and outside the initial MVP.

## 8. Internationalization

The architecture should support multiple markets.

Potential market-specific configuration:

- Currency.
- Language and locale.
- Time zone.
- Address format.
- Service areas.
- Commission policies.
- Payment methods.
- Market-specific legal requirements.

Store timestamps in UTC and use IANA time zones for local presentation.

Technician competence approval should be market- and category-specific.

## 9. AI and Agents

AI-enhanced functionality is optional.

Core marketplace workflows must remain fully functional without AI.

Agents may eventually support:

- Customer assistance.
- Technician assistance.
- Administration.
- Customer support.
- Voice and messaging interfaces.
- Internal development and operations.

Agents must use controlled backend tools and domain services.

Agents must not have unrestricted database access or bypass business authorization.

## 10. Future Communication Infrastructure

Plan for:

- Internal domain events.
- Transactional outbox.
- WebSocket gateway.
- Webhook delivery.
- Notification adapters.

These are architectural directions, not MVP implementation requirements.

## 11. Deployment Strategy

### Phase 1

Use managed free or low-cost services where practical.

### Phase 2

Move to a self-hosted VPS when real usage, reliability, costs or operational requirements justify it.

The application should not depend on proprietary managed-platform functionality for its core business logic.

## 12. Open Questions

- Final module boundaries.
- Object-storage adapter design.
- Production hosting configuration.
- Backup and disaster-recovery strategy.
- Data residency and cross-border transfer requirements.
- Multi-instance deployment requirements.