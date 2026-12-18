# FixLink Marketplace Workflow

## 1. Overview

This document defines the intended interaction between customers, technicians and administrators throughout a repair transaction.

The marketplace must support independent technicians while maintaining consistent customer-facing processes.

## 2. Technician Onboarding

A technician registers and submits the required profile information.

The onboarding process may include:

- Identity verification.
- Contact verification.
- Profile information.
- Repair categories.
- Competence evidence.
- Service modes.
- Service locations.
- Availability.
- Business or workshop information where applicable.

Technician approval is category-specific.

A technician approved for refrigerator repair must not automatically receive authorization for phone, laptop or other appliance repairs.

Approval may also be market-specific.

## 3. Service Modes

Technicians may offer:

- On-site service at the customer's location.
- Workshop or shop-based service.
- Both on-site and workshop service.

Customers may request:

- Technician visits the customer.
- Customer visits the technician.
- Either arrangement is acceptable.

Technicians should only receive requests compatible with their approved categories and service capabilities.

## 4. Repair Request Submission

Customers provide relevant information:

- Appliance or device category.
- Brand and model, where known.
- Description of the problem.
- Photographs or supporting media.
- Preferred service mode.
- General service location.
- Preferred availability.

Precise residential address information must be protected.

The customer's precise home address should not be exposed to all technicians receiving a request.

Address disclosure must follow an explicitly defined booking and authorization policy.

Shop-based repairs should not require the customer's home address.

## 5. Technician Matching

FixLink identifies eligible technicians based on:

- Market.
- Repair category.
- Category-specific approval.
- Service mode.
- Service area.
- Availability.
- Other applicable eligibility rules.

Only eligible technicians should receive or access the request.

The matching system should not expose private customer information unnecessarily.

## 6. Diagnosis and Quotations

A technician may:

- Quote based on available information.
- Request additional information.
- Request an inspection.
- Charge an agreed diagnostic fee.
- Provide a quotation after diagnosis.

A quotation must describe the proposed work, price and relevant conditions.

Detailed quotation requirements are defined in quotations-and-pricing.md.

## 7. Quote Acceptance

The customer reviews the quotation and accepts or declines it.

Acceptance should preserve:

- Quoted amount.
- Itemized charges.
- Service scope.
- Parts procurement arrangement.
- Service mode.
- Agreed location.
- Estimated completion.
- Warranty terms.
- Other applicable conditions.

Changes after acceptance require agreement from the affected parties.

The platform must preserve the original accepted agreement and subsequent approved changes.

## 8. Booking Lifecycle

The repair request and the resulting booking are separate concepts.

A repair request may receive multiple quotations.

A booking represents an accepted service agreement.

### Proposed repair-request statuses

- OPEN
- QUOTED
- ACCEPTED
- CANCELLED
- EXPIRED

### Proposed booking statuses

- ACCEPTED
- IN_PROGRESS
- AWAITING_PARTS
- COMPLETED
- CONFIRMED
- CANCELLED
- DISPUTED

These statuses are proposed and require final transition rules before implementation.

## 9. Repair Execution

The technician performs the agreed work.

The technician may record:

- Diagnosis.
- Work performed.
- Parts installed.
- Parts supplied.
- Repair photographs.
- Additional findings.
- Agreed changes.
- Completion information.

Additional work or price changes must not be imposed without the customer's approval.

## 10. Completion

The technician marks the repair as completed.

The customer is asked to confirm completion.

The technician must not confirm completion on behalf of the customer.

The system must support reminders and an unresolved-completion process.

The exact behavior when a customer does not respond remains an open decision.

## 11. Reviews

Customers may review completed bookings.

Reviews should be linked to actual completed transactions.

The platform should provide mechanisms for reporting inappropriate or fraudulent reviews.

## 12. Cancellation and Disputes

The system must distinguish:

- Customer cancellation.
- Technician cancellation.
- Mutual cancellation.
- Incomplete service.
- No-show.
- Disputed completion.
- Disputed price changes.
- Warranty complaints.

Detailed rules will be documented in warranty-and-disputes.md.

## 13. Privacy and Authorization

- Customers access their own requests and bookings.
- Technicians access only eligible requests and assigned bookings.
- Administrators have controlled operational access.
- Sensitive customer information is disclosed only when required.
- All significant booking and financial changes should be auditable.

## 14. Open Questions

- Exact status transitions.
- Request expiration rules.
- Quote expiration rules.
- Address disclosure stages.
- Technician response deadlines.
- Customer confirmation timeout.
- Cancellation fees.
- No-show procedures.
- Dispute resolution deadlines.