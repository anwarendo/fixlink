# FixLink

**Find help. Fix things. Build trust.**

FixLink is a location-based repair-services marketplace connecting customers with vetted, independent technicians who repair household appliances, televisions, mobile phones, laptops, and other electronic equipment.

Customers can find qualified technicians, request repair quotations, compare offers, book services, and review completed work.

Technicians can receive repair requests, quote jobs, manage bookings, and build their professional reputation.

FixLink supports two service arrangements:

- **On-site service:** The technician travels to the customer's location.
- **Shop-based service:** The customer takes the item to the technician's registered shop.

The goal is to make finding trustworthy repair services easier while creating a sustainable marketplace for independent technicians.

---

## 1. Product Vision

Finding a reliable repair technician is often difficult. Customers may depend on personal recommendations, informal advertisements, or unverified contacts.

FixLink aims to solve this by providing a structured marketplace where:

- Customers can discover qualified technicians.
- Technicians can find new customers.
- Customers can compare quotations before accepting a job.
- Technicians can operate from their shops, travel to customers, or offer both options.
- Customers can see relevant technician and service-location information.
- Completed jobs contribute to transparent reviews and marketplace reputation.
- The platform earns revenue through commissions on successful jobs.

FixLink is a marketplace facilitator, not a repair company.

---

## 2. Target Users

### 2.1 Customers

People who need repairs for:

- Refrigerators and freezers.
- Washing machines.
- Televisions.
- Mobile phones.
- Laptops and desktop computers.
- Other household appliances and electronics.

Customers can:

- Register and manage their profiles.
- Submit repair requests.
- Upload photos of damaged items.
- Specify their preferred service arrangement.
- Receive and compare quotations.
- Select a technician.
- Manage bookings.
- Confirm completed work.
- Submit reviews.

### 2.2 Technicians

Independent repair professionals who want to find customers and grow their businesses.

Technicians can:

- Apply to join FixLink.
- Provide identity and professional information.
- Select their repair categories.
- Specify their service arrangements.
- Register their shop location when applicable.
- Define their service coverage area when offering on-site repairs.
- Receive relevant repair requests.
- Submit quotations.
- Manage bookings.
- Track their completed jobs and commission balances.

Technicians are independent service providers, not employees of FixLink. They contract directly with customers.

### 2.3 Administrators

Administrators manage marketplace quality and platform operations.

They can:

- Review technician applications.
- Verify technician identity and experience.
- Approve or reject applications.
- Approve specific repair categories.
- Manage service categories.
- Review reported problems and disputes.
- Monitor bookings and commissions.
- Manage platform users.

---

## 3. Technician Registration and Verification

Technician registration is application-based, not unrestricted public registration.

A technician must apply and receive administrative approval before accessing customer repair requests.

The application should collect:

- Full name.
- Phone number.
- Profile information.
- Identity verification information.
- Skills and experience.
- Repair categories.
- Service modes.
- Shop information, if applicable.
- Service coverage area, if applicable.
- Supporting documents or references where appropriate.

### Category-specific approval

Approval is specific to the technician's demonstrated skills.

For example, approval for mobile phone repair does not automatically qualify someone to repair refrigerators or perform electrical installations.

Administrators approve the technician for individual service categories.

### Technician service modes

Technicians can offer one or both service modes:

**A. On-site service**

The technician travels to the customer's location.

Examples:

- Refrigerator repair.
- Washing machine repair.
- Electrical installation.
- Large appliance repair.

The technician provides their service coverage area and may specify travel fees.

**B. Shop-based service**

The technician receives customers at their registered workshop or shop.

Examples:

- Mobile phone repair.
- Laptop repair.
- Television repair.
- Small electronics repair.

The technician provides:

- Shop name, if applicable.
- Shop address.
- Shop location pin.
- Contact information.
- Opening hours, if available.

**C. Both service modes**

Technicians may offer both on-site and shop-based services.

Their available service modes should be configurable per service category where practical.

---

## 4. Customer Repair Requests

Customers can create repair requests by providing:

- Repair category.
- Item or appliance information.
- Problem description.
- Photos, if available.
- Preferred service arrangement.
- Location information when necessary.
- Additional instructions.

### Customer service-arrangement options

Each request supports three choices:

1. **Technician comes to me:** The technician travels to the customer's specified location.
2. **I'll visit the technician:** The customer takes the item to the technician's shop.
3. **Either option works:** The customer is open to both arrangements.

The request should only be sent to technicians who are approved for the relevant repair category and offer a compatible service mode.

### Location privacy

For on-site requests, customers provide a location using:

- GPS coordinates.
- A map pin.
- A manually entered address.
- Nearby landmarks or additional directions.

A customer's precise home address must not be exposed to every technician browsing requests.

The platform should reveal precise location information only to the selected technician at the appropriate booking stage.

For shop-based requests, customers do not need to provide their home address. They need access to the selected technician's shop location and directions.

---

## 5. Quotations and Technician Selection

Approved technicians can review compatible repair requests and submit quotations.

A quotation should include:

- Proposed price.
- Repair description or scope.
- Estimated completion time.
- Service arrangement.
- Service location.
- Travel fee, if applicable.
- Additional conditions or notes.

The customer can compare quotations and select a technician.

The agreed service arrangement and location must be preserved in the resulting booking.

A technician must not silently change an accepted service arrangement or price. Changes require customer agreement.

---

## 6. Booking and Repair Workflow

A typical workflow:

1. Customer submits a repair request.
2. Platform identifies eligible technicians.
3. Technicians submit quotations.
4. Customer compares quotations.
5. Customer selects a technician and quotation.
6. Booking is created.
7. Customer and technician coordinate the repair.
8. Technician performs the repair.
9. Technician marks the job as completed.
10. Customer confirms completion or reports a problem.
11. Completed work becomes eligible for review and commission accounting.

### Booking statuses

Suggested booking states:

- `REQUESTED`
- `QUOTED`
- `ACCEPTED`
- `IN_PROGRESS`
- `AWAITING_PARTS`
- `COMPLETED`
- `CONFIRMED`
- `CANCELLED`
- `DISPUTED`

Status changes must follow authorized transitions.

A technician cannot unilaterally finalize a booking as customer-confirmed.

The platform must preserve a history of important booking events.

### Service-mode-specific workflow

**On-site booking**

- Customer provides a service location.
- Technician accepts the booking.
- Technician travels to the customer.
- Customer can receive relevant arrival or location updates when available.
- Technician performs the repair.

**Shop-based booking**

- Technician provides the registered shop location.
- Customer receives shop address and directions.
- Customer visits the shop.
- Technician receives and repairs the item.
- Customer confirms completion.

The system should not require technician dispatch or live GPS tracking for shop-based bookings.

---

## 7. Location and Maps

FixLink uses location information to make service discovery and coordination easier.

Proposed technologies:

- OpenStreetMap.
- Leaflet.
- Browser Geolocation API.
- Supabase Realtime for optional live location updates.

### MVP location features

- Customers can select a location pin for on-site repair requests.
- Technicians can register their shop locations.
- Customers can view shop locations on a map.
- Technicians can specify their service coverage areas.

### Optional live tracking

For on-site bookings, technicians may optionally share their location while traveling to an accepted job.

Location sharing should:

- Be limited to the relevant active booking.
- Be visible only to the relevant customer.
- Stop when the technician arrives, the booking is cancelled, or the job ends.
- Avoid unnecessary location-data retention.

Background GPS tracking is not part of the MVP.

Live tracking is a stretch feature and must not delay delivery of the core marketplace.

---

## 8. Business Model and Commission

FixLink earns revenue through a commission on successfully completed jobs.

For example, if a completed repair costs ETB 2,000 and the illustrative commission rate is 10%, the platform commission would be ETB 200.

This is an example, not a finalized commission rate.

### Direct customer-technician payments

For the initial MVP:

- Customers pay technicians directly.
- Technicians receive payment themselves.
- FixLink does not hold customer funds.
- FixLink does not provide escrow or payment processing.

This keeps the initial system simpler and avoids introducing unnecessary payment infrastructure.

### Commission accounting

The platform records the commission associated with completed jobs.

Booking, customer-technician payment, commission calculation, and commission settlement must remain separate concepts.

The system should maintain an auditable commission ledger.

Commission records must not be silently modified or deleted.

### Early marketplace strategy

FixLink should prioritize building trust, attracting customers, and retaining good technicians.

The initial commission policy should be flexible and transparent.

Avoid aggressive commission enforcement before the marketplace has established meaningful value.

The platform should encourage voluntary settlement and gradually introduce reasonable outstanding-balance limits as the marketplace matures.

Long-term retention should come from useful customer demand, reputation, repeat business, and reliable matching rather than coercive restrictions.

---

## 9. Reviews and Reputation

Customers can review technicians after completed jobs.

Reviews should be connected to legitimate bookings.

Possible review information:

- Overall rating.
- Service quality.
- Communication.
- Professionalism.
- Written feedback.

Technicians should also have an opportunity to respond to reviews where appropriate.

Financial disputes must not manipulate or erase legitimate service history.

The platform should provide a way to report suspicious reviews or misconduct.

---

## 10. Disputes and Customer Protection

The MVP should provide a basic reporting and dispute mechanism.

Examples:

- Technician does not arrive.
- Customer does not show up.
- Repair is incomplete.
- Agreed price changes unexpectedly.
- Item is damaged during service.
- Customer and technician disagree about completion.

Administrators can review reported cases and record their decisions.

FixLink facilitates communication and marketplace accountability, but the service contract remains between the customer and independent technician.

---

## 11. Technical Architecture

### Frontend

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.

### Backend

- NestJS.
- TypeScript.
- Express HTTP adapter.

### Database and infrastructure

- PostgreSQL through Supabase.
- Prisma ORM.
- Supabase Auth.
- Supabase Storage.
- Supabase Realtime.

### Maps

- OpenStreetMap.
- Leaflet.

### Deployment

- GitHub for source control.
- Vercel for frontend hosting.
- Render for the backend demo service.
- Supabase for database, authentication, and storage.

The initial deployment should use free tiers where practical.

Free hosting services may sleep, pause, or impose resource limits. They are suitable for a portfolio demonstration, not a guarantee of production-grade uptime. Database exports and backups should be handled regularly.

---

## 12. Initial Database Entities

The initial relational data model should include:

- User
- CustomerProfile
- TechnicianProfile
- TechnicianApplication
- TechnicianVerification
- ServiceCategory
- TechnicianServiceCategory
- TechnicianServiceMode
- TechnicianShop
- ServiceArea
- ServiceRequest
- ServiceRequestImage
- Quotation
- Booking
- BookingStatusHistory
- TechnicianLocationUpdate
- Transaction
- CommissionLedger
- CommissionSettlement
- Review
- Dispute
- AdminAuditLog

### Important relationships

- A technician can have multiple approved service categories.
- A technician can offer one or both service modes.
- A technician may have a registered shop.
- A technician may serve multiple geographic areas.
- A customer can create multiple service requests.
- A service request can receive multiple quotations.
- A quotation belongs to one technician and one service request.
- An accepted quotation creates a booking.
- A booking preserves its agreed service mode and location.
- A completed booking can generate a commission ledger entry.
- A completed booking can receive a review.

### Data integrity

Use PostgreSQL relational constraints and transactions for important operations.

Store monetary values using integer minor units or an appropriate exact decimal type. Never use floating-point numbers for financial calculations.

Use database transactions for operations that must succeed or fail together.

---

## 13. Security and Authorization

Security must be enforced by the backend, not merely by hiding frontend controls.

Important requirements:

- Role-based authorization.
- Server-side permission checks.
- Category-specific technician approval.
- Input validation.
- Rate limiting.
- Private storage for sensitive documents.
- Booking access restricted to relevant users.
- Location access restricted to authorized bookings.
- Commission records protected from unauthorized modification.
- Administrative actions recorded in audit logs.
- Secrets and credentials excluded from source control.

A technician must not access requests outside their approved categories or compatible service modes.

Customers must not access another customer's private booking information.

---

## 14. MVP Scope

The MVP must demonstrate a functioning repair-services marketplace.

### Included

- Customer registration and authentication.
- Technician application.
- Administrative technician approval.
- Category-specific technician approval.
- Technician service-mode configuration.
- Technician shop location registration.
- Customer repair requests.
- Customer selection of on-site, shop-based, or either service arrangement.
- Request eligibility based on technician categories and service modes.
- Technician quotations.
- Customer quotation selection.
- Booking creation and status management.
- Basic reviews.
- Commission calculation and ledger.
- Map pins for customer and shop locations.
- Basic dispute reporting.
- Deployment and documentation.

### Excluded from the 14-day MVP

- Native Android and iOS applications.
- Integrated customer payments.
- Escrow.
- Technician payouts.
- Automated identity-verification integrations.
- AI-powered technician matching.
- Advanced route optimization.
- Background GPS tracking.
- Complex live ETA prediction.
- Multi-country support.
- Advanced analytics.
- Sophisticated dispute-resolution automation.

The goal is a complete, demonstrable core workflow, not a fully mature commercial platform.

---

## 15. Fourteen-Day Implementation Plan

The first project has a strict maximum implementation period of 14 days.

### Days 1–2: Foundation

- Create GitHub repository.
- Initialize Next.js frontend.
- Initialize NestJS backend.
- Configure Supabase.
- Configure Prisma.
- Create initial database schema.
- Implement authentication foundation.

### Days 3–4: Technician onboarding

- Technician application form.
- Technician profile.
- Service category selection.
- Service-mode selection.
- Shop information and location.
- Admin application review.
- Category-specific approval.

### Days 5–6: Customer marketplace

- Customer dashboard.
- Service category browsing.
- Repair request creation.
- Image uploads.
- Service arrangement selection.
- Location pin selection for on-site requests.

### Days 7–9: Quotations and bookings

- Eligible technician request discovery.
- Quotation submission.
- Quotation comparison.
- Customer technician selection.
- Booking creation.
- Booking status transitions.
- Shop-based booking details and directions.

### Days 10–11: Commission and reputation

- Commission calculation.
- Commission ledger.
- Basic settlement tracking.
- Customer reviews.
- Basic dispute reporting.

### Day 12: Location features

- Map display.
- Technician shop markers.
- Customer service-location markers.
- Optional basic location updates for active on-site bookings, only if the core workflow is already complete.

### Days 13–14: Quality and deployment

- Test customer workflows.
- Test technician workflows.
- Test administrator workflows.
- Test service-mode restrictions.
- Test authorization and data privacy.
- Fix critical bugs.
- Deploy frontend and backend.
- Complete README and API documentation.
- Capture portfolio screenshots.

---

## 16. Definition of Done

FixLink's MVP is complete when:

1. A customer can register and submit a repair request.
2. A technician cannot access marketplace requests before approval.
3. An administrator can approve technicians for specific repair categories.
4. Technicians can specify whether they provide on-site service, shop-based service, or both.
5. Customers can choose their preferred service arrangement.
6. Only compatible technicians receive or access the request.
7. Technicians can submit quotations.
8. Customers can compare and accept quotations.
9. The booking preserves the agreed service mode and location.
10. Both shop-based and on-site bookings can be completed.
11. Completed jobs generate auditable commission records.
12. Customers can review completed jobs.
13. Customer and technician information is protected by appropriate authorization.
14. The application is deployed and demonstrable.

---

## 17. Repository Structure

Suggested monorepo structure:

```text
fixlink/
  apps/
    web/
    api/
  docs/
    architecture.md
    database.md
    api.md
  README.md
  .gitignore
```

Frontend and backend should remain separate applications within one repository.

---

## 18. Development Philosophy

FixLink should be built around practical marketplace value.

### Priorities

1. Trustworthy technicians.
2. Useful customer demand.
3. Clear service arrangements.
4. Reliable booking workflows.
5. Fair and transparent commission accounting.
6. Privacy and security.
7. Simple, maintainable architecture.

Avoid unnecessary complexity.

Do not build advanced features before the core marketplace works.

The first version should solve a real problem for customers and technicians, even if some operations remain manual.

**Fourteen days. One functioning marketplace. No scope creep.**
