# FixLink

### Find help. Fix things. Build trust.

FixLink is a location-based repair-services marketplace connecting customers with vetted independent technicians for household appliances, televisions, phones, laptops, and other repairable devices.

Customers can discover technicians, request repairs, compare quotations, book services, track repair progress, and review completed jobs.

Technicians can manage their services, receive eligible repair requests, submit quotations, manage bookings, and build their reputation.

FixLink aims to make finding reliable repair services easier, more transparent, and more accessible, starting in Ethiopia and expanding to other markets.

---

## Table of Contents

- [Product Vision](#product-vision)
- [Target Users](#target-users)
- [Core Marketplace Workflows](#core-marketplace-workflows)
- [Service Modes](#service-modes)
- [Location and Maps](#location-and-maps)
- [Trust, Privacy and Security](#trust-privacy-and-security)
- [Bookings and Repair Lifecycle](#bookings-and-repair-lifecycle)
- [Business Model](#business-model)
- [Reviews and Disputes](#reviews-and-disputes)
- [Technical Architecture](#technical-architecture)
- [AI and Agent Architecture](#ai-and-agent-architecture)
- [Voice AI and Human Call-Center Support](#voice-ai-and-human-call-center-support)
- [Authentication and Identity](#authentication-and-identity)
- [Internationalization and Multi-Market Support](#internationalization-and-multi-market-support)
- [Repository Structure](#repository-structure)
- [Current Implementation Status](#current-implementation-status)
- [Deployment Strategy](#deployment-strategy)
- [Development Setup](#development-setup)
- [MVP Scope](#mvp-scope)
- [Roadmap](#roadmap)
- [Development Principles](#development-principles)

---

## Product Vision

Finding a trustworthy repair technician should not require relying entirely on personal recommendations, searching through social media, or contacting multiple repair shops individually.

FixLink provides a centralized marketplace where customers can:

- Find technicians offering relevant repair services.
- Submit detailed repair requests.
- Upload photos and describe device problems.
- Choose where and how repairs should be performed.
- Receive and compare quotations.
- Book a technician.
- Follow the repair process.
- Confirm completed work.
- Review their experience.

For technicians, FixLink provides an opportunity to:

- Establish a professional presence.
- Showcase approved repair competencies.
- Define service availability and coverage.
- Receive relevant customer requests.
- Submit structured quotations.
- Manage bookings and repair progress.
- Build a verifiable reputation.

The platform is designed around transparency, customer choice, technician accountability, and secure interactions.

## Target Users

### 1. Customers

Customers use FixLink to find repair services and manage their repair requests.

They can:

- Register and manage their accounts.
- Browse repair categories and technicians.
- Submit repair requests.
- Upload device and problem photos.
- Specify preferred service arrangements.
- Receive and compare quotations.
- Accept a quotation and create a booking.
- Communicate about their repair.
- Follow booking progress.
- Confirm completed work.
- Submit reviews.
- Report problems and raise disputes.

### 2. Technicians

Technicians are independent service providers who offer repair services through the platform.

They can:

- Register as technicians.
- Create and manage professional profiles.
- Submit verification information.
- Request approval for specific repair categories.
- Define supported service modes.
- Set service areas and availability.
- Receive eligible repair requests.
- Submit quotations.
- Manage accepted bookings.
- Update repair progress.
- Mark work as completed.
- View their commission obligations and history.

Technician approval is category-specific.

Approval to repair mobile phones does not automatically authorize a technician to offer refrigerator, television, or laptop repair services.

### 3. Administrators

Administrators oversee platform operations and trust.

They can:

- Manage users and technician accounts.
- Review technician verification submissions.
- Approve or reject category-specific competencies.
- Manage repair categories.
- Monitor requests, quotations, and bookings.
- Handle disputes and reports.
- Review commission records.
- Manage platform configuration.
- Oversee customer support.
- Manage authorized human support agents.

Administrative actions must be permission-controlled and auditable.

---

## Core Marketplace Workflows

### Customer Repair Requests

A customer creates a repair request containing:

- Repair category.
- Device type and relevant details.
- Description of the problem.
- Optional photos or attachments.
- Preferred service arrangement.
- Location information where necessary.
- Preferred schedule or availability.

Customers can choose one of three service arrangements:

1. Technician visits the customer.
2. Customer visits the technician's shop.
3. Either arrangement is acceptable.

The platform matches requests with technicians whose approved competencies and service arrangements satisfy the request.

Technicians should not receive requests outside their approved categories or service capabilities.

### Technician Discovery

Customers should be able to discover technicians using relevant information such as:

- Repair category.
- Approved competencies.
- Service mode.
- Service coverage.
- Availability.
- Customer reviews.
- Relevant profile information.

The platform should avoid presenting unapproved competencies as verified services.

### Quotations

Eligible technicians can submit quotations for repair requests.

A quotation should include:

- Proposed price.
- Description of the work.
- Expected completion time.
- Service mode.
- Service location or applicable travel fee.
- Relevant conditions and limitations.

Customers can compare quotations and select the most suitable technician.

Accepting a quotation creates the corresponding booking.

The accepted quotation becomes the agreed basis for the booking.

Changes to price, scope, service arrangement, or other material terms require customer agreement.

The platform must preserve the accepted quotation and subsequent agreed changes for accountability.

---

## Service Modes

FixLink supports three service arrangements:

### On-Site Service

The technician travels to the customer's location.

The technician's service coverage and availability must support the requested location.

The customer's precise address must remain private until the appropriate booking stage.

### Shop-Based Service

The customer visits the technician's registered workshop or shop.

The technician's shop location can be displayed to customers where appropriate.

The customer's home address is not required for this arrangement.

### Flexible Service

Technicians may offer both on-site and shop-based services.

Customers can select their preferred arrangement or allow eligible technicians to propose either option.

Service eligibility must be checked against the technician's approved categories and supported service modes.

---

## Location and Maps

FixLink is a location-aware marketplace.

The initial mapping architecture is based on open mapping technologies.

Planned technologies include:

- OpenStreetMap for map data.
- Leaflet for interactive maps.
- Browser geolocation with explicit user permission.
- Geocoding for address and location lookup.
- Routing and distance calculations where needed.

Potential location features include:

- Customer-selected repair locations.
- Technician shop locations.
- Technician service coverage.
- Location-based technician discovery.
- Service-area validation.
- Distance estimates.
- Map-based service discovery.

### Location Privacy

Location access must be purpose-specific and permission-based.

The platform must distinguish between:

- Approximate location used for discovery.
- Shop location intended for public display.
- Private customer service address.
- Technician service coverage.

A customer's precise home address must not be exposed to every technician who can see a repair request.

It should only become available at the appropriate stage of an accepted service arrangement.

Shop-based bookings must not require unnecessary customer home-location information.

Live technician GPS tracking and background location collection are not required for the initial MVP.

---

## Trust, Privacy and Security

Trust is central to FixLink.

The platform must implement:

- Secure authentication and session management.
- Role-based access control.
- Category-specific technician approval.
- Protected customer contact and location information.
- Booking-level authorization.
- Secure file access.
- Auditable administrative operations.
- Rate limiting for sensitive public endpoints.
- Validation of all incoming requests.
- Protection against unauthorized booking and quotation changes.

Technicians must only access requests and customer information they are authorized to access.

Customers must only access their own requests, quotations, bookings, and associated information.

Administrative privileges must be explicitly assigned.

Sensitive operations should be logged and auditable.

Uploaded documents and repair photos must not be publicly accessible by default.

---

## Bookings and Repair Lifecycle

A booking represents an agreed repair arrangement between a customer and a technician.

The initial booking lifecycle includes:

| Status | Description |
|---|---|
| REQUESTED | Repair request has been submitted. |
| QUOTED | One or more quotations have been submitted. |
| ACCEPTED | Customer has accepted a quotation. |
| IN_PROGRESS | Repair work has started. |
| AWAITING_PARTS | Work is temporarily waiting for required parts. |
| COMPLETED | Technician has marked the repair as completed. |
| CONFIRMED | Customer has confirmed successful completion. |
| CANCELLED | Booking has been cancelled. |
| DISPUTED | A dispute has been raised. |

The backend must validate allowed state transitions.

Technicians can mark work as completed, but cannot confirm completion on behalf of customers.

Customer confirmation is required to establish successful completion for the platform's commission and review workflows.

Disputes and cancellations must preserve relevant booking history.

The platform should maintain a clear history of material booking events and agreed changes.

---

## Business Model

FixLink operates as a marketplace connecting customers with independent technicians.

The platform earns revenue through commissions on successfully completed repair bookings.

The initial business model follows these principles:

- Customers pay technicians directly.
- FixLink does not initially hold customer funds.
- FixLink does not provide escrow.
- Commissions are recorded against eligible completed bookings.
- Commission calculations and settlement records must be auditable.

The platform should maintain an internal commission ledger.

Commission rules should be configurable rather than permanently hardcoded into booking logic.

Market-specific commission policies may be introduced as FixLink expands.

---

## Reviews and Disputes

### Reviews

Customers can review technicians after successfully completed bookings.

Reviews help customers make informed decisions and allow technicians to build a reputation.

Review eligibility must be enforced by the backend.

Only customers associated with eligible completed bookings may submit reviews.

The platform should prevent duplicate reviews for the same booking unless an explicit review-editing policy is implemented.

### Disputes

Customers and technicians need a way to report problems.

Potential dispute scenarios include:

- Work was not completed.
- Repair quality was unsatisfactory.
- The agreed price changed without approval.
- A customer or technician did not attend.
- Damage occurred during the repair.
- The parties disagree about the agreed scope of work.

Disputes should be associated with their relevant bookings.

Administrators should be able to review evidence, booking history, quotations, and communications before making a decision.

The dispute process must not allow either party to alter the original accepted agreement without an auditable record.

---

## Technical Architecture

FixLink uses a TypeScript-based full-stack architecture.

The initial architecture is a modular monolith, not a microservices system.

This keeps development, deployment, and maintenance manageable while allowing the application to grow through well-defined modules.

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

The frontend provides customer, technician, and administrative interfaces.

### Backend

- NestJS
- TypeScript
- Node.js

The backend owns marketplace business logic, authentication, authorization, booking workflows, commissions, and integrations.

### Database

- PostgreSQL
- Drizzle ORM

PostgreSQL is the authoritative source of application data.

Drizzle provides typed database access and schema management.

Database migrations must be maintained and committed to source control.

### File Storage

The portfolio MVP may use Supabase Storage.

The application should interact with storage through a provider-independent storage service.

A future self-hosted deployment may use Garage, an S3-compatible object-storage solution.

The application should not depend directly on Supabase-specific storage behavior.

### Maps

Planned mapping technologies:

- OpenStreetMap.
- Leaflet.
- Replaceable geocoding and routing integrations.

Map and geolocation providers should be isolated behind appropriate application services.

### External Integrations

External services may be used for infrastructure and specialized capabilities.

Examples include:

- Hosted PostgreSQL.
- Object storage.
- Email delivery.
- SMS delivery.
- Telephony.
- AI models.
- Geocoding and routing.

External providers should not own FixLink's core marketplace business rules.

---

## AI and Agent Architecture

FixLink is designed to be AI-optional and agent-ready.

AI should enhance the platform without becoming a requirement for its core operations.

The marketplace must remain fully functional without AI services.

### Core Principles

- AI is an enhancement, not a dependency.
- Conventional interfaces remain available.
- Business rules remain in the FixLink backend.
- AI providers must be replaceable.
- Agents must use controlled backend operations.
- Agents must not have unrestricted database access.
- Sensitive operations must enforce normal authorization rules.
- Human oversight must remain available where appropriate.

### Planned AI Capabilities

AI may assist with:

- Understanding customer repair descriptions.
- Categorizing repair requests.
- Improving customer support.
- Helping technicians manage requests.
- Summarizing conversations.
- Assisting administrators.
- Identifying operational patterns.
- Generating business insights.
- Voice-based customer interaction.

AI-generated information must not be treated as authoritative without appropriate backend validation.

For example, an AI agent cannot invent a technician's availability, fabricate a quotation, or confirm a booking without a valid authorized backend operation.

### Agent Architecture

The future agent architecture will include:

- Agent orchestration.
- Conversation and session management.
- AI provider adapters.
- Structured agent tools.
- Permission and context management.
- Human handoff.
- Audit logging.

Agents interact with controlled tools that invoke existing FixLink domain services.

The same business operations must be available through conventional application interfaces and authorized agent interactions.

The backend remains the source of truth.

### AI Providers

Gemini is the initial AI provider under consideration.

The architecture should allow other language-model providers and speech services to be integrated without changing marketplace business logic.

---

## Voice AI and Human Call-Center Support

FixLink is planned to support telephone-based customer and technician assistance through AI voice agents and human support.

The goal is to provide accessible support without requiring customers to navigate the application for every interaction.

### Voice AI Agent

The voice AI agent may assist with:

- Understanding customer inquiries.
- Repair-service discovery.
- Repair-request creation.
- Booking inquiries.
- Booking status checks.
- General platform assistance.
- Technician support.
- Authorized customer-support operations.

The initial voice AI provider under consideration is Gemini Live.

### Human Call-Center Fallback

A manual human-support system is a first-class part of the architecture.

Customers must be able to request human assistance instead of being forced to interact with an AI agent.

Human escalation should also occur when:

- The AI cannot understand the caller.
- The AI cannot resolve the issue.
- The caller repeatedly experiences misunderstandings.
- A complaint or dispute requires human judgment.
- A sensitive situation requires human intervention.
- AI or telephony infrastructure becomes unavailable.

### Remote Human Support

The initial human call-center model will allow authorized FixLink administrators and support staff to answer calls remotely.

FixLink does not need to establish a physical call-center office for the initial implementation.

Support agents should be able to access a secure support dashboard and answer assigned calls from wherever they are.

The system should support:

- Agent availability.
- Call queues.
- Inbound and outbound calls.
- AI-to-human handoff.
- Conversation summaries.
- Customer and booking context.
- Support-case management.
- Call history and dispositions.
- Escalation and reassignment.

The customer should not have to repeat their entire conversation when transferred from an AI agent to a human.

### Planned Voice Infrastructure

Technologies under consideration:

- LiveKit for real-time voice infrastructure and agent handoff.
- Gemini Live for conversational AI.
- SIP-compatible telephony integration.
- A replaceable telephony provider.
- NestJS for business operations and authorization.

Ethio telecom will be investigated as a potential local telephony integration provider.

Telephony integration, number availability, SIP access, pricing, and call-transfer capabilities must be verified before selecting a production provider.

Voice AI and human support are planned capabilities, not part of the current implemented MVP.

---

## Authentication and Identity

FixLink owns its authentication and authorization architecture.

Authentication is implemented in the NestJS backend rather than delegated to a hosted authentication provider.

The design separates identity providers from communication and verification gateways.

### Current Authentication Foundation

The initial authentication implementation includes:

- Email and password registration.
- Email and password login.
- Argon2id password hashing.
- Short-lived JWT access tokens.
- Opaque refresh tokens.
- Hashed refresh-token storage.
- Refresh-token rotation.
- Refresh-token reuse detection.
- Server-side sessions.
- Session revocation.
- Logout.
- Protected routes using access-token guards.

Refresh tokens are stored in secure, HTTP-only cookies for browser use.

### Planned Identity Providers

Potential future identity providers include:

- Telegram Login.
- Google.
- Apple.
- Passkeys.

External identity providers should use established authentication protocols such as OpenID Connect where applicable.

Provider identities should be linked through verified provider-specific identifiers.

Accounts must not be automatically linked merely because two providers return matching email addresses or phone numbers.

### Verification and Delivery

Identity providers and message-delivery gateways are separate concerns.

Potential delivery channels include:

- Email.
- SMS.
- WhatsApp.
- Telegram Bot API.

These channels may be used for account verification, recovery, notifications, and other communication workflows.

The platform should support replaceable delivery providers.

Telegram Login and Telegram Bot messaging are separate capabilities. A Telegram bot must not be assumed to deliver OTP messages to arbitrary phone numbers without the required user interaction and authorization.

---

## Internationalization and Multi-Market Support

FixLink will initially focus on Ethiopia, with future expansion to the United States and other markets.

The application should be designed to support multiple countries without duplicating the core marketplace implementation.

### Multi-Market Principles

The architecture should support:

- Multiple countries and markets.
- Market-specific currencies.
- Different service areas.
- Localized user interfaces.
- Market-specific commission rules.
- Local phone-number formats.
- Time zones.
- Address formats.
- Market-specific business and compliance rules.

### Planned Data Design

Market-sensitive business records should have explicit market context.

Potential entities include:

- Markets.
- Market memberships.
- Market-specific service areas.
- Technician market availability.
- Market-specific category approvals.
- Market-specific commission configuration.

One user may participate in multiple markets.

Technician approval in one market must not automatically grant approval in another market.

### Currency and Time

Amounts should use integer minor units rather than floating-point monetary values.

Currency should be represented using ISO currency codes.

Dates and timestamps should be stored consistently in UTC and displayed using the relevant market or user time zone.

Phone numbers should use international E.164 formatting where applicable.

### Compliance

Expansion into new countries requires review of local privacy, consumer-protection, payment, telecommunications, and data-residency requirements.

The initial implementation should avoid unnecessary assumptions that all markets follow the same regulatory rules.

---

## Repository Structure

The current repository is organized as a monorepo.

```text
fixlink/
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
├── apps/
│   ├── api/
│   │   ├── drizzle/
│   │   ├── src/
│   │   │   ├── auth/
│   │   │   │   ├── dto/
│   │   │   │   └── guards/
│   │   │   ├── database/
│   │   │   │   └── schema/
│   │   │   ├── app.controller.ts
│   │   │   ├── app.module.ts
│   │   │   ├── app.service.ts
│   │   │   └── main.ts
│   │   ├── package.json
│   │   └── drizzle.config.ts
│   └── web/
│       ├── app/
│       ├── package.json
│       └── ...
├── packages/
│   └── shared/
│       └── package.json
└── docs/
```
The repository will evolve as new modules and shared packages are introduced.
Potential future backend modules include:
```text
apps/api/src/
├── auth/
├── users/
├── technicians/
├── categories/
├── service-areas/
├── requests/
├── quotations/
├── bookings/
├── commissions/
├── reviews/
├── disputes/
├── notifications/
├── storage/
├── support/
├── agents/
├── voice/
├── audit/
└── database/
```
These represent the intended architectural direction, not a claim that all modules currently exist.
---

## Current Implementation Status

FixLink is under active development.

The repository and initial backend foundation have been established.

### Implemented

- [x] Monorepo initialized.
- [x] Git repository created and connected to GitHub.
- [x] Next.js frontend scaffolded.
- [x] NestJS backend scaffolded.
- [x] PostgreSQL integration.
- [x] Drizzle ORM integration.
- [x] Database migration foundation.
- [x] Environment-variable loading.
- [x] Database health check.
- [x] Email/password registration.
- [x] Email/password login.
- [x] Argon2id password hashing.
- [x] JWT access-token generation and validation.
- [x] Refresh-token rotation and reuse detection.
- [x] Server-side session management.
- [x] Logout and session revocation.

### Planned or In Progress

- [ ] Customer-facing marketplace interface.
- [ ] Technician-facing marketplace interface.
- [ ] Technician registration and approval workflows.
- [ ] Repair categories and competencies.
- [ ] Repair requests.
- [ ] Quotation management.
- [ ] Booking lifecycle.
- [ ] Location and map integration.
- [ ] Customer and technician communication.
- [ ] Reviews.
- [ ] Disputes.
- [ ] Commission ledger.
- [ ] Email and SMS delivery.
- [ ] File storage integration.
- [ ] Administrative dashboard.
- [ ] Human support dashboard.
- [ ] AI agent integration.
- [ ] Voice AI and telephony integration.

Features in this section must not be considered implemented merely because their architectural direction has been documented.

---

## Deployment Strategy

FixLink follows a phased deployment strategy.

The initial goal is to build and demonstrate the portfolio MVP using available free hosting tiers.

A self-hosted VPS is a future deployment option, not an initial requirement.

### Phase 1: Portfolio MVP

The initial deployment strategy is:

| Component | Planned Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| PostgreSQL | Supabase |
| File storage | Supabase Storage, if needed |
| Source control | GitHub |
| CI/CD | GitHub Actions or platform integrations |

The application should remain portable and avoid unnecessary dependency on platform-specific features.

Supabase is used as managed PostgreSQL infrastructure and potentially object storage.

FixLink retains ownership of its:

- Authentication.
- Authorization.
- Marketplace logic.
- Database schema.
- Booking workflows.
- Commission logic.
- Domain services.

Supabase Auth and Supabase Realtime are not required architectural dependencies.

Free-tier limitations, inactivity policies, resource limits, and deployment behavior must be checked at the time of deployment.

The application must not depend on local filesystem persistence in hosting environments where application storage is ephemeral.

### Phase 2: Self-Hosted VPS

When real usage, reliability requirements, data-residency requirements, or infrastructure costs justify migration, FixLink may move to a self-hosted VPS.

The planned VPS stack is:

| Component | Planned Technology |
|---|---|
| Containerization | Docker |
| Service orchestration | Docker Compose |
| Reverse proxy | Caddy |
| Frontend | Next.js |
| Backend | NestJS |
| Database | PostgreSQL |
| Object storage | Garage |
| HTTPS | Caddy automatic TLS |
| Monitoring | To be selected |
| Backups | Automated encrypted off-server backups |

The intended deployment structure:

```text
VPS
│
└── Docker Compose
    │
    ├── Caddy
    │   └── HTTPS and reverse proxy
    │
    ├── Web
    │   └── Next.js
    │
    ├── API
    │   └── NestJS
    │
    ├── PostgreSQL
    │
    └── Garage
        └── S3-compatible object storage

```

Only the necessary public entry points should be exposed.
Internal services such as PostgreSQL and administrative storage interfaces should remain on private Docker networks.
Persistent volumes must be used for database and object-storage data.
Backups must be stored separately from the VPS so that server failure does not destroy the only copy of application data.
The deployment should be reproducible using version-controlled Dockerfiles and Docker Compose configuration.


## Portability

The application should not require a complete rewrite when moving between deployment providers.

This requires:

- Standard PostgreSQL.
- Drizzle migrations.
- Provider-independent authentication.
- Replaceable object storage.
- Replaceable email and SMS delivery.
- Replaceable AI providers.
- Environment-based configuration.
- Containerized deployment.

---

## Development Setup

### Prerequisites

- Node.js.
- npm.
- PostgreSQL.
- Git.

Docker is not required for the initial local development environment.

### Clone the Repository

```bash
git clone git@github.com:anwarendo/fixlink.git
cd fixlink
```

### Install Dependencies

```bash
npm install
```

### Database

Create a PostgreSQL database and configure the backend database connection through the API environment configuration.

The API requires a valid `DATABASE_URL`.

Authentication also requires an appropriately generated `ACCESS_TOKEN_SECRET` containing at least 32 bytes of secret material, encoded using base64url.

Environment files must remain private and must never be committed to Git.

Use the package scripts and application-specific instructions as they evolve.

---

## MVP Scope

The MVP should focus on proving the core marketplace workflow.

### Included in the Initial MVP

- Customer registration and login.
- Technician registration.
- Technician profile management.
- Technician verification and category approval.
- Repair categories.
- Repair request creation.
- Photo attachments.
- Service-mode selection.
- Technician request eligibility.
- Quotation submission.
- Quotation comparison.
- Quotation acceptance.
- Booking management.
- Basic booking status updates.
- Customer confirmation.
- Basic administrative oversight.
- Reviews for eligible completed bookings.
- Basic commission tracking.

### Excluded from the Initial MVP

- Real-time technician GPS tracking.
- Background location tracking.
- Automated dispatch systems.
- Escrow and payment processing.
- Complex automated settlement.
- Full AI call-center implementation.
- Advanced conversational agents.
- Multi-country production operations.
- Microservices.
- Kubernetes.
- Large-scale distributed infrastructure.

These capabilities may be considered after the core marketplace has been validated.

---

## Roadmap

The roadmap is iterative and may change based on development progress and feedback.

### Stage 1: Foundation

- Repository and monorepo setup.
- Backend and frontend foundations.
- Database schema and migrations.
- Authentication and sessions.
- Initial application structure.

### Stage 2: Core Marketplace

- Customer and technician profiles.
- Technician verification.
- Repair categories.
- Repair requests.
- Quotation workflows.
- Booking lifecycle.
- Basic administrative operations.

### Stage 3: Marketplace Experience

- Location and map integration.
- Technician discovery.
- File and image storage.
- Customer and technician notifications.
- Reviews.
- Dispute handling.
- Commission tracking.

### Stage 4: Portfolio Deployment

- Frontend deployment.
- Backend deployment.
- Hosted PostgreSQL.
- Storage integration.
- Environment configuration.
- Production security review.
- Basic monitoring and backups.

### Stage 5: Communication and AI

- Email delivery.
- SMS integration.
- Telegram integration.
- AI-assisted customer support.
- Structured agent tools.
- AI voice agent.
- Human call-center dashboard.
- AI-to-human call handoff.
- Remote support-agent operations.

### Stage 6: Self-Hosted Infrastructure

- Dockerfiles.
- Docker Compose.
- Caddy reverse proxy.
- Self-hosted PostgreSQL.
- Garage object storage.
- Automated backups.
- Monitoring and recovery procedures.

### Stage 7: Expansion

- Additional markets.
- Market-specific configuration.
- Additional languages.
- More identity providers.
- Additional communication channels.
- Advanced AI-assisted workflows.

---

## Development Principles

FixLink follows these principles:

### 1. Build the Core Before Expanding

The initial priority is a reliable marketplace workflow.

New features must not unnecessarily delay the MVP.

### 2. Modular Monolith First

Keep the backend organized into well-defined modules.

Avoid premature microservices and distributed complexity.

### 3. Own the Business Logic

Authentication, authorization, bookings, commissions, disputes, and marketplace rules belong to FixLink.

External services provide infrastructure and specialized capabilities, not ownership of the business domain.

### 4. Provider Independence

Avoid unnecessary lock-in to hosting, database, storage, authentication, communication, and AI providers.

Use adapters and well-defined interfaces where integrations may change.

### 5. AI-Optional, Agent-Ready

AI should improve the customer and technician experience without becoming necessary for essential platform operations.

Every core operation must remain accessible through conventional application interfaces and backend APIs.

### 6. Security and Privacy by Design

Customer information, technician records, uploaded files, location data, and administrative operations must be protected through explicit authorization and access controls.

### 7. Build for Multiple Markets

The architecture should support future international expansion without introducing unnecessary complexity into the initial MVP.

### 8. Keep Infrastructure Practical

Use free or low-cost managed services while validating the portfolio MVP.

Adopt self-hosted infrastructure when there is a real reason to do so.

### 9. Human Oversight Matters

AI agents should assist customers, technicians, administrators, and support staff.

Human support must remain available for situations where automation is insufficient or inappropriate.

---

## Project Status

FixLink is an actively developed project.

The current focus is establishing a reliable technical foundation and implementing the core repair-services marketplace.

The long-term vision is a provider-independent, internationally extensible marketplace with optional AI agents, voice-based assistance, and human support.

**Find help. Fix things. Build trust.**

