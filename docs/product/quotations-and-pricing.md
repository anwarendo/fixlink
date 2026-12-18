# FixLink Quotations and Pricing

## 1. Purpose

This document defines how technicians prepare quotations and how customers review and accept repair prices.

FixLink must support different technician pricing practices without sacrificing transparency.

## 2. Quotation Principles

Every quotation must communicate:

- What work will be performed.
- What parts or materials are required.
- Who supplies the parts.
- What the customer will pay.
- What is included and excluded.
- What warranty is offered.
- Where and how the service will take place.

Customers must approve the quotation before the technician proceeds with the agreed work.

## 3. Quotation Components

A quotation may include:

### Diagnosis

A charge for identifying the fault.

Diagnosis may be:

- Free.
- Charged separately.
- Credited toward the repair when the customer proceeds.

The technician must disclose the arrangement.

### Labour

Compensation for repair work performed by the technician.

### Replacement Parts

Costs associated with replacement components.

### Parts Procurement or Handling

An agreed charge for sourcing, obtaining, transporting or handling parts.

### Travel

An agreed transportation or service-visit charge.

### Other Charges

Additional explicitly described charges associated with the repair.

## 4. Parts Procurement Arrangements

A quotation must identify the parts procurement arrangement.

Supported arrangements:

### Customer-Supplied Parts

The customer purchases the required components.

The technician performs the agreed installation or repair.

### Technician-Supplied Parts

The technician purchases or sources the components and supplies them as part of the repair.

The technician may include a procurement margin.

FixLink does not require disclosure of confidential wholesale supplier prices as a general rule.

The customer must see the agreed selling price and relevant part information.

### FixLink-Assisted Procurement

Future capability.

FixLink may facilitate purchasing through approved suppliers or payment arrangements.

This must not be assumed available in the MVP.

## 5. Itemized and Combined Quotes

FixLink should support:

- Itemized quotations.
- Clearly explained combined quotations.

Itemized quotations are preferred where practical.

A combined quotation must still disclose the service scope, parts arrangement and applicable warranty terms.

## 6. Example

Illustrative quotation:

| Component | Amount |
|---|---:|
| Replacement compressor | ETB 3,500 |
| Labour | ETB 1,000 |
| Installation materials | ETB 300 |
| Total | ETB 4,800 |

The technician may supply the compressor and include a procurement margin in its quoted price.

The customer approves the final amount rather than negotiating individual supplier costs.

## 7. Quote Validity

Quotations should have an expiration time or validity period.

The technician may withdraw or revise an expired quotation.

An accepted quotation must not be silently changed.

## 8. Price Changes

Additional work, unexpected parts or other changes require customer approval.

The system should preserve:

- Original quotation.
- Proposed change.
- Reason for change.
- Revised price.
- Customer approval.
- Timestamp and responsible party.

## 9. Currency and Amount Representation

Amounts must use explicit market currencies.

Use integer minor units rather than floating-point values for financial calculations.

For example, store currency as an ISO currency code and amount as an integer in its smallest applicable unit.

The platform must not assume all markets use ETB.

## 10. Commission Implications

Quotation components must be distinguishable for financial calculations.

Commission rules should not automatically treat replacement-part costs as technician service earnings.

Commissionable and non-commissionable components are defined in payments-and-commissions.md.

## 11. Open Questions

- Whether diagnosis fees are commissionable.
- Whether travel charges are commissionable.
- Treatment of procurement and handling charges.
- Quote expiration defaults.
- Tax representation.
- Price adjustment rules.
- Required disclosure for combined quotations.