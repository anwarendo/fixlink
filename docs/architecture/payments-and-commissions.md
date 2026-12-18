# FixLink Payments and Commissions

## 1. Purpose

This document defines the financial concepts and intended payment architecture for FixLink.

Payment processing, technician compensation and platform revenue must be represented separately.

## 2. Payment Strategy

Strategic direction:

FixLink aims to manage customer payments through supported platform payment flows.

The platform should not depend entirely on voluntary technician commission reporting.

However, the exact payment-provider arrangement must be verified before implementation.

Required investigation includes:

- Payment collection.
- Technician payouts.
- Refunds.
- Partial refunds.
- Settlement timing.
- Payment splitting.
- Provider fees.
- Supported payment methods.
- Legal and regulatory requirements.

## 3. Technician Independence

Technicians remain independent businesses.

They may use different parts procurement methods.

The payment system must accommodate:

- Customer-funded parts.
- Technician-supplied parts.
- Future FixLink-assisted procurement.

## 4. Financial Components

A repair transaction may contain:

- Diagnosis.
- Labour.
- Parts selling price.
- Parts procurement or handling.
- Travel.
- Other agreed charges.
- Taxes where applicable.

The financial system must distinguish customer payment from technician earnings.

## 5. Commission Principles

FixLink's proposed primary revenue source is commission on eligible repair-service value.

Commission should not automatically apply to all money in the quotation.

Potentially excluded components:

- Pass-through replacement-part costs.
- Customer-purchased parts.
- Taxes or third-party amounts collected on behalf of others, where applicable.

Potentially commissionable components:

- Labour.
- Eligible diagnosis charges.
- Eligible procurement or handling fees.
- Other explicitly approved service charges.

Exact commission rules require a separate business decision.

## 6. Commission Ledger

The commission ledger should distinguish:

- Accrued.
- Payable.
- Collected.
- Waived.
- Adjusted.
- Disputed.

A completed booking may create a commission obligation without confirming that FixLink has received the money.

Commission calculations must be reproducible and auditable.

## 7. Technician Compensation

Technician compensation should distinguish:

- Labour earnings.
- Parts reimbursement.
- Parts procurement margin where represented.
- Travel compensation.
- Other agreed compensation.
- Deductions or adjustments.

The accepted quotation and approved changes determine the agreed commercial arrangement.

## 8. Payment Lifecycle

A possible lifecycle:

1. Customer accepts quotation.
2. Payment instructions are created.
3. Customer completes payment through an available provider.
4. Provider confirmation is verified.
5. Payment record is stored.
6. Technician performs the repair.
7. Completion or dispute is recorded.
8. Settlement eligibility is evaluated.
9. Technician payout is initiated.
10. Payout result is recorded.

The exact lifecycle depends on provider capabilities and legal requirements.

## 9. Payment and Settlement Are Different

Payment collection means FixLink or its payment provider has received customer funds.

Settlement means the relevant funds are transferred to the technician or another entitled party.

These must be separate records and states.

Do not assume that a successful customer payment means technician payout has succeeded.

## 10. Refunds and Adjustments

The system should eventually support:

- Full refunds.
- Partial refunds.
- Cancellation adjustments.
- Dispute adjustments.
- Commission reversals.
- Technician payout corrections.

Every adjustment must have a reason and audit trail.

## 11. Working Capital

Initial preferred arrangements:

- Customer-funded parts.
- Approved supplier-direct payments.

Future possibilities:

- Supplier credit.
- Licensed financing partners.
- Transaction-specific financing for eligible technicians.

FixLink should not assume lending or deposit-taking capabilities without legal and regulatory review.

## 12. Financial Data Integrity

- Use integer minor-unit amounts.
- Store explicit currency codes.
- Preserve original accepted financial terms.
- Avoid floating-point financial calculations.
- Record provider references.
- Support idempotent payment processing.
- Reconcile provider transactions.
- Maintain an audit trail.
- Never trust client-submitted payment success claims.

## 13. Open Questions

- Commission rate.
- Commissionable components.
- Payment provider.
- Payment custody arrangement.
- Technician payout schedule.
- Dispute-related payout holds.
- Refund policy.
- Parts reimbursement policy.
- Provider fee allocation.
- Applicable financial licensing and regulations.