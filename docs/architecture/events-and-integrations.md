# FixLink Events and Integrations

## 1. Purpose

FixLink should support internal domain events and future external communication mechanisms.

WebSockets and webhooks serve different purposes and should not replace each other.

## 2. Internal Domain Events

Domain modules may publish events when important business operations occur.

Examples:

- repair_request.created
- quotation.created
- quotation.accepted
- booking.created
- booking.started
- booking.completed
- booking.confirmed
- booking.cancelled
- payment.confirmed
- technician.payout.completed
- dispute.opened

Events should describe meaningful business facts.

## 3. Internal Event Architecture

Domain modules should not depend directly on specific delivery channels.

An internal event layer should distribute events to appropriate handlers.

Potential consumers:

- Notifications.
- WebSocket gateway.
- Webhook delivery.
- Audit.
- Analytics.
- AI agent workflows.
- Other internal modules.

## 4. Transactional Outbox

The transactional outbox is the preferred reliability mechanism for important asynchronous events.

When a business operation changes database state, its event record should be saved in the same database transaction.

A background worker can subsequently process the event.

This reduces the risk of committing a booking update while losing its notification due to an application crash.

The outbox should support:

- Pending events.
- Processing status.
- Retry attempts.
- Failure tracking.
- Idempotent processing.
- Event timestamps.

## 5. WebSockets

WebSockets provide persistent, two-way communication between FixLink servers and connected clients.

Potential uses:

- Booking status updates.
- New repair request notifications.
- New quotation notifications.
- Customer-technician chat.
- Administrative support interfaces.

Planned implementation:

- NestJS WebSocket Gateway.
- Socket.IO or another selected transport.
- Authenticated connections.
- Resource-based authorization.
- Reconnection handling.
- Missed-event recovery.

WebSockets are a post-MVP feature.

The database and REST API remain authoritative.

## 6. Webhooks

Webhooks provide server-to-server HTTP event delivery.

Potential uses:

- External payment notifications.
- Payment status callbacks.
- Future partner integrations.
- External business systems.

Future outgoing webhook capabilities may include:

- Configurable endpoints.
- Event subscriptions.
- Signed payloads.
- Delivery history.
- Retry policies.
- Idempotency.
- Secret rotation.
- Failure monitoring.

Incoming provider webhooks must be verified before changing financial records.

Webhook delivery is a post-MVP feature unless required by an initial payment integration.

## 7. WebSockets and Webhooks Are Not Interchangeable

WebSockets are intended primarily for connected clients and real-time interactive communication.

Webhooks are intended for reliable server-to-server notifications.

Both may consume the same internal domain events.

Neither should replace durable business records or transactional processing.

## 8. AI Agents

Future AI agents should interact with FixLink through controlled domain tools.

Agents may receive relevant events and initiate authorized operations.

They must not bypass:

- Authentication.
- Authorization.
- Business validation.
- Financial controls.
- Audit requirements.

## 9. MVP Scope

MVP requirements:

- Ordinary REST operations.
- Normal frontend refresh or polling where necessary.
- Durable business records.
- Basic notification strategy.

Deferred:

- WebSocket infrastructure.
- General-purpose outgoing webhook subscriptions.
- Distributed message brokers.
- Multi-instance real-time scaling.

## 10. Open Questions

- Final event naming convention.
- Event versioning.
- Outbox retention.
- Background worker design.
- WebSocket authentication strategy.
- WebSocket authorization model.
- Webhook subscription model.
- Delivery retry policy.
- Event replay and recovery.