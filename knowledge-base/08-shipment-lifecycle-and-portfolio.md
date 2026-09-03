# 08 — Shipment Lifecycle & Portfolio

**Domain prefix:** `LIF` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Defines the states a shipment can hold, the moment of commercial commitment,
what may be changed and when, and how a customer manages their book of
shipments.

## 2. Scope

**In scope:** draft and finalised states, the commitment event, tracking-number
issuance, editing, cancellation, repeat shipping, and the portfolio view.

**Out of scope:** delivery status and tracking events (not modelled — see §9).

---

## 3. Key Concepts

### 3.1 Two commercial states, and only two

| State | Meaning | Editable | Removable | Has a binding price |
|---|---|---|---|---|
| **Draft** | A saved quotation. No commitment. | Yes | Yes *(delete)* | No |
| **Finalised** | A committed order. | **No — immutable** | Yes *(cancel)* | Yes |

There is no third state. Nothing models collected, in transit, out for delivery,
delivered, or exception. **The lifecycle ends at the moment of booking.**

### 3.2 Finalisation is the commercial pivot

Everything before it is quotation; everything after it is an order.

| | Before finalisation | At finalisation |
|---|---|---|
| Business rules | **Suspended** | **All applied at once** |
| Price | Indicative, may be stale | Recomputed and binding |
| Completeness | May be partial | Must be complete |
| Mutability | Freely editable | Frozen |

### 3.3 Drafts are deliberately permissive

A draft may be incomplete **and may break business rules**. It can hold a parcel
over the lane ceiling, a missing customs description, or even an embargoed
route. This is intentional: the customer must be able to stop mid-thought, walk
away, and come back. The rules are a gate on *committing*, not on *saving*.

The consequence is that a stored draft is **not** a valid shipment, and
finalisation may legitimately refuse one.

---

## 4. The Lifecycle

```
   compose
      │
      ▼
  ┌────────────────────────────────────────────┐
  │  DRAFT                                     │
  │  · rules suspended                         │
  │  · may be incomplete or invalid            │
  │  · price is a stale snapshot               │
  │  · freely editable                         │
  └───────────┬───────────────────┬────────────┘
              │                   │
       finalise                 delete
              │                   │
              ▼                   ▼
  ┌─────────────────────────┐   gone
  │ ALL RULES APPLIED       │
  │ PRICE RECOMPUTED        │──── fails ──► stays a draft,
  └───────────┬─────────────┘               faults reported
              │ passes
              ▼
  ┌────────────────────────────────────────────┐
  │  FINALISED                                 │
  │  · tracking number issued                  │
  │  · price is binding                        │
  │  · immutable                               │
  └───────────┬───────────────────┬────────────┘
              │                   │
          cancel                repeat
              │                   │
              ▼                   ▼
            gone            a NEW independent draft
```

---

## 5. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **LIF-01** | A shipment may be saved as a draft at **any** stage of completeness. Business rules are not applied. | The customer must be able to pause. |
| **LIF-02** | A draft may be edited freely, except that the sender cannot be changed. | Sender comes from the profile — [ACC-09](./01-accounts-and-identity.md). |
| **LIF-03** | Finalisation applies **every business rule in this knowledge base**, together, at the platform. | Single, unavoidable gate. |
| **LIF-04** | A draft that breaches any rule cannot be finalised, and the customer is told which fields are at fault. | Actionable refusal. |
| **LIF-05** | Finalisation recomputes the price authoritatively and stores it. | [PRC-05](./07-pricing-and-quotation.md). |
| **LIF-06** | Finalisation issues a tracking number of the form **`TR` + 9 digits**, unique across the platform. | Customer reference. |
| **LIF-07** | A finalised shipment is **immutable**. Editing is refused. | It is a booked order. |
| **LIF-08** | A finalised shipment cannot be finalised again. | Prevents duplicate booking. |
| **LIF-09** | A shipment may be committed either directly from composition, or later from a saved draft. Both paths apply identical rules and identical pricing. | No weaker back door. |
| **LIF-10** | Either state may be removed by its owner — a draft is *deleted*, a finalised order is *cancelled*. Removal requires explicit confirmation. | — |
| **LIF-11** | **Cancellation is unconditional, unlimited, free, and available at any time.** | No cancellation policy is modelled — see §9. |
| **LIF-12** | A finalised shipment may seed a **new, independent draft** ("repeat"). The copy is not linked to the original and is priced at current tariffs. | Convenience for repeat recipients. |
| **LIF-13** | A customer may only see, edit, finalise, or remove **their own** shipments. Another customer's shipment is reported as non-existent. | [SEC-01](./10-security-and-data-governance.md). |

---

## 6. Composition Flow

The business guides composition as a **progressive disclosure**: each step
unlocks the next, because each step's rules depend on the previous step's
answers.

| Step | Unlocks after | Why the order matters |
|---|---|---|
| 1 · Sender | Always available | Comes from the profile; sets the origin country |
| 2 · Receiver | Sender complete | Destination sets the trade lane and screens the route |
| 3 · Parcel | Receiver complete | The lane must be known before a weight ceiling can be applied |
| 4 · Service | Parcel complete | The catalogue is filtered by lane **and** weight |
| 5 · Extras | Parcel complete | Weight drives the collection rule; destination drives the signature rule |
| 6 · Price | Service chosen | Every formula input is now known |

This sequence is a **business necessity, not a presentation choice** — each rule
genuinely requires the prior answer. It is also the mechanism behind the
platform's stated differentiator: the customer learns what is permitted while
quoting rather than after committing.

**Validation is applied at two levels:**

| Action | Level |
|---|---|
| Save as draft | Format only — is this a number? |
| Finalise | Every business rule |

---

## 7. Tracking Numbers

| Property | Value |
|---|---|
| Format | `TR` + 9 digits |
| Length | 11 characters |
| Example | `TR482910375` |
| Uniqueness | Guaranteed across the platform |

> ⚠️ **Known discrepancy.** Policy states a tracking number is issued *at
> finalisation* and that drafts show "Draft" instead. In practice **every
> shipment receives one when first saved**, drafts included. An uncommitted
> quotation therefore carries what appears to be a live tracking reference. See
> [Finding 2](./12-findings-and-open-questions.md).

The tracking number is a **reference only**. Nothing can be tracked with it:
there are no delivery events behind it.

---

## 8. Portfolio Management

A customer is entitled to manage their book of shipments.

| Capability | Detail |
|---|---|
| **Summary counts** | Total, drafts, finalised — kept current |
| **Filter by state** | All / draft / finalised |
| **Filter by trade lane** | All / Domestic / IntraGulf / International |
| **Combined filters** | State and lane filters apply together |
| **Sort** | By date created, by total value, or by state — ascending or descending |
| **Default order** | Newest first |
| **Paging** | 10 per page |
| **Detail view** | Full disclosure: both addresses, parcel, lane, product, collection method, every extra, and the itemised price |
| **Actions** | Edit *(drafts only)* · finalise *(drafts only)* · repeat *(finalised only)* · remove *(both)* |

Filtering by lane is the one place the portfolio exposes the commercial
classification directly to the customer.

---

## 9. Out of Scope for this Domain

- **Delivery lifecycle.** The single largest exclusion. There is no collected,
  in-transit, out-for-delivery, delivered, or exception state. No tracking
  events, no proof of delivery, no delivery date recorded.
- **Delivery promise.** Transit days are advertised per product, and policy
  states an estimated delivery date should be recorded at finalisation — but
  nothing ever populates it. The customer is never given a delivery expectation
  on their order. See [Finding 4](./12-findings-and-open-questions.md).
- **Cancellation policy.** No window, no fee, no approval, no refund process.
  Because payment is not modelled, cancelling a finalised order has no financial
  consequence at all.
- **Amendment after booking.** A finalised order cannot be corrected — only
  cancelled and re-created, at whatever the tariff is then.
- **Change history.** Only creation and last-update timestamps. No record of
  what changed, or who changed it.
- **Bulk operations.** No multi-select, no bulk finalise, no import, no export.
- **Search.** Filter and sort only — there is no free-text or tracking-number
  search across the portfolio. *(The [AI assistant](./09-ai-assistant.md) can
  look a shipment up by tracking number conversationally.)*
- **Notifications.** No email or message on booking, cancellation, or any event.

---

## 10. Traceability

| Source | Covers |
|---|---|
| `stories/08-shipment-management-stories.md` | US-070 – US-083 |
| `stories/11-progressive-form-stories.md` | US-130 – US-143 |
| Enforced rules | The draft, finalise, update and delete journeys — **source of record** |

**Note:** `US-070` is used for two unrelated requirements in the source material.
See [Finding 7](./12-findings-and-open-questions.md).

---

## 11. Related Documents

- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — when the binding price is struck
- [03 — Route Eligibility](./03-route-eligibility-and-restrictions.md) — screening applied at commitment
- [10 — Security & Data Governance](./10-security-and-data-governance.md) — ownership isolation
- [11 — Business Rules Register](./11-business-rules-register.md) — everything finalisation enforces
