# FixLink Architecture Decision Records

## Purpose

This document records important product and architecture decisions.

Decisions should distinguish confirmed requirements from proposals and unresolved questions.

A decision may be revised when new information or implementation experience justifies a change.

---

## ADR-001: Managed Marketplace Model

Status: DECIDED

Decision:

FixLink will operate as a managed repair marketplace rather than merely a technician directory.

Rationale:

- Better customer accountability.
- More control over the customer experience.
- Better transaction visibility.
- Stronger foundation for platform revenue.
- Better opportunities for customer support and dispute resolution.

Technicians remain independent businesses.

---

## ADR-002: Small, Vetted Initial Technician Network

Status: DECIDED

Decision:

Launch with a limited number of carefully vetted technicians and selected repair categories.

Rationale:

- Easier quality control.
- Lower operational complexity.
- Faster learning.
- Reduced customer trust risk.

Expansion should follow operational capability.

---

## ADR-003: Flexible Parts Procurement

Status: DECIDED

Decision:

Support multiple parts procurement arrangements.

Initial models:

1. Customer-funded parts.
2. Technician-supplied parts.

Future model:

3. FixLink-assisted procurement.

Rationale:

Technicians have established purchasing practices and different financial capabilities.

FixLink should standardize accountability without unnecessarily disrupting independent business operations.

---

## ADR-004: Repair-Specific Warranty

Status: DECIDED

Decision:

Warranty terms must be specific to the service and parts involved.

The platform must distinguish:

- Workmanship warranty.
- Parts warranty.
- Repair outcome warranty.
- Exclusions.
- No additional voluntary warranty.

Rationale:

Different repair procedures have different risks.

A generic booking-level warranty is insufficient.

---

## ADR-005: Platform-Mediated Payment Strategy

Status: STRATEGIC DIRECTION DECIDED; IMPLEMENTATION OPEN

Decision:

FixLink aims to manage customer payments through supported platform payment flows.

Rationale:

- Better transaction visibility.
- More reliable commission capture.
- Better refund and settlement control.
- Stronger customer trust.

Open requirements:

- Payment provider.
- Legal arrangement.
- Settlement capabilities.
- Refund support.
- Technician payout procedures.

---

## ADR-006: Commission Based on Eligible Service Value

Status: PRINCIPLE DECIDED; RULES OPEN

Decision:

Commission must distinguish service earnings from replacement-part pass-through costs.

Rationale:

Charging commission on expensive replacement-part costs may discourage technicians and distort the economics of repair services.

Open requirements:

- Commission rates.
- Eligible quotation components.
- Procurement and handling treatment.
- Travel and diagnosis treatment.

---

## ADR-007: REST API as the Core Interface

Status: DECIDED

Decision:

All essential marketplace operations must be available through ordinary authenticated API operations.

Rationale:

- Simpler MVP.
- AI-independent functionality.
- Easier testing.
- Reliable business logic.
- Support for future alternative interfaces.

---

## ADR-008: WebSockets and Webhooks

Status: ARCHITECTURE DIRECTION DECIDED; IMPLEMENTATION DEFERRED

Decision:

FixLink should support both WebSockets and webhooks in its future architecture.

They are not interchangeable.

WebSockets support real-time connected-client communication.

Webhooks support server-to-server event delivery.

Both should consume appropriate internal events.

---

## ADR-009: Internal Domain Events and Transactional Outbox

Status: ARCHITECTURE DIRECTION DECIDED; IMPLEMENTATION TO BE PLANNED

Decision:

Important business events should eventually use an internal event layer and transactional outbox.

Rationale:

- Reliable asynchronous processing.
- Separation of business operations from delivery channels.
- Foundation for notifications, webhooks, WebSockets and future integrations.

---

## ADR-010: Modular Monolith

Status: DECIDED

Decision:

Start with a modular NestJS monolith.

Do not introduce microservices prematurely.

Rationale:

- Lower operational complexity.
- Faster MVP development.
- Easier local development.
- Clear domain boundaries can be preserved inside one application.

---

## ADR-011: AI-Optional Architecture

Status: DECIDED

Decision:

AI agents are planned as alternative interfaces and assistants.

Core marketplace operations must work without AI.

Agents must use controlled domain tools and must not bypass authorization or business rules.

---

## ADR-012: Managed Infrastructure First

Status: DECIDED

Decision:

Use suitable free or low-cost managed infrastructure for the portfolio MVP.

Potential services:

- Vercel.
- Render.
- Supabase.
- GitHub.

Preserve the ability to migrate to self-hosted infrastructure later.

---

## ADR-013: International Architecture

Status: DECIDED

Decision:

Design the core data model to support multiple markets.

Market-specific configuration should handle currency, locale, time zones, service areas, commission policies and other local requirements.

Ethiopia remains the initial market.

---

## Decision Review Policy

For each new significant decision, record:

- Decision ID.
- Title.
- Status.
- Context.
- Decision.
- Rationale.
- Consequences.
- Open questions.

Possible statuses:

- PROPOSED
- DECIDED
- DEFERRED
- SUPERSEDED

A discussion or suggestion must not automatically become an implemented requirement.