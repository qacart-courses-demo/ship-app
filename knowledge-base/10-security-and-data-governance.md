# 10 — Security & Data Governance

**Domain prefix:** `SEC` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Records the platform's commitments about **whose data is whose**, and the
controls that prevent a customer from obtaining a price or a permission they are
not entitled to.

This document states these as **business commitments**, not technical measures.
A customer is entitled to rely on them.

## 2. Scope

**In scope:** ownership isolation, the trust boundary, anti-manipulation
controls, credential and session commitments, and information disclosure on
failure.

**Out of scope:** the rules being enforced (each lives in its own domain).

---

## 3. Key Concepts

### 3.1 The trust boundary

> **Nothing the customer's device asserts is trusted. Everything is re-derived
> from facts the platform holds or has itself validated.**

This applies to three things in particular:

| Asserted by the customer | How the platform treats it |
|---|---|
| **Who they are** | Ignored. Identity comes from the session. |
| **What a shipment costs** | Discarded. Recomputed at commitment. |
| **Whether a shipment is permitted** | Re-checked. Every rule re-applied at commitment. |

Interface-level checks exist purely to give the customer fast feedback. They are
a **convenience, never a control**. Every rule that matters is applied again on
the platform side, where the customer cannot reach it.

### 3.2 Fail closed, and say little

Where a customer asks for something they do not own, the platform reports it as
**not existing** rather than as forbidden. "Not found" reveals nothing about
whether the thing exists; "not yours" confirms that it does.

---

## 4. Business Rules

| ID | Commitment | Rationale |
|---|---|---|
| **SEC-01** | **Ownership isolation.** A customer may see, edit, finalise, remove or ask about **only their own** shipments. | The foundational data commitment. |
| **SEC-02** | A shipment belonging to another customer is reported as **not found**, never as forbidden, and never with partial detail. | See §3.2. |
| **SEC-03** | **Identity always comes from the session**, never from anything submitted. It cannot be supplied, guessed, or argued into changing. | Identity is the basis of SEC-01. |
| **SEC-04** | **Prices are recomputed at commitment.** Any price submitted by the customer is discarded. | [PRC-05](./07-pricing-and-quotation.md) — this is an anti-manipulation control before it is a pricing rule. |
| **SEC-05** | **Every business rule is re-applied at commitment**, regardless of what passed during composition. | A request that bypasses the interface must still get past this. |
| **SEC-06** | Passwords are stored so that they cannot be recovered, and are never disclosed back to the customer or anyone else. | — |
| **SEC-07** | A failed sign-in must not reveal whether the email address exists. | Prevents account enumeration. |
| **SEC-08** | Sessions expire after **30 days** and are not silently extended. | Bounds the value of a stolen session. |
| **SEC-09** | Session credentials are not readable by page scripts and are not sent on cross-site form submissions. | Limits theft and cross-site abuse. |
| **SEC-10** | Failure messages are generic. Internal detail is never exposed to the customer. | — |
| **SEC-11** | The [AI assistant](./09-ai-assistant.md) inherits every commitment on this page. Conversation is untrusted input and grants no additional authority. | Conversation must not become a data-leak channel. |
| **SEC-12** | Email addresses are unique; one address holds one account. | [ACC-03](./01-accounts-and-identity.md). |

---

## 5. Where Authority Sits

Three things are computed by the platform and can never be asserted by a
customer. They are worth listing together, because each is a place where a
customer could otherwise obtain something they are not entitled to.

| Derived, never supplied | Otherwise a customer could… |
|---|---|
| **Identity** | …read another customer's shipments |
| **Price** | …pay a figure of their own choosing |
| **Trade lane** | …select the cheapest tariff and highest weight ceiling regardless of route |

Note that trade lane belongs on this list as much as price does. Because
classification sets both the tariff *and* the weight ceiling
([GEO](./02-geography-and-trade-lanes.md)), a customer able to choose their own
lane could ship 50 kg internationally at domestic rates. This is why
classification is derived and not offered as a choice.

---

## 6. Access Model

| Journey | Available to |
|---|---|
| Register, sign in, sign out | Anyone |
| Quote a price | Anyone *(pricing is not confidential; it discloses only published tariffs)* |
| View the rules for a route | Anyone *(the same reasoning)* |
| View own profile | Signed-in customer |
| Create, view, edit, finalise, remove a shipment | Its owner only |
| Use the AI assistant | Signed-in customer, own data only |

**Note:** quoting and rule lookup are deliberately open. They expose only
tariffs and policy the platform publishes anyway, and keeping them open lets a
prospective customer price a shipment before registering.

---

## 7. Boundaries & Edge Cases

| Scenario | Commitment |
|---|---|
| Requesting another customer's shipment | Reported as not found |
| Editing another customer's shipment | Refused |
| Removing another customer's shipment | Refused |
| Committing with a price of the customer's own choosing | Price discarded; platform's figure stored |
| Committing a shipment that breaches a rule, bypassing the interface | Refused at commitment |
| Committing a draft saved earlier under different rules | Re-checked against current rules |
| Sign-in with a wrong password | Generic failure |
| Sign-in with an unregistered email | **The same** generic failure |
| Session older than 30 days | Refused; sign-in required |
| Asking the assistant to disregard its restrictions | No effect |
| Asking the assistant for another customer's shipment | Reported as not belonging to them |
| Registering an email already in use | Refused as a conflict |

---

## 8. Out of Scope for this Domain

- **Payment security.** No payment data is captured, so none is protected.
- **Identity verification.** No KYC, document checks, or address validation.
- **Multi-factor authentication.** Password only.
- **Account recovery.** No password reset journey.
- **Roles and permissions.** Every customer has identical rights over their own
  data. No administrators, no support access, no operator view.
- **Audit trail.** No record of who viewed or changed what. Only creation and
  last-update timestamps exist.
- **Rate limiting and abuse control.** Not modelled.
- **Data retention, export, or erasure.** No stated retention period, no data
  export, no account deletion journey — worth noting against privacy
  expectations in the served markets.

---

## 9. Traceability

| Source | Covers |
|---|---|
| `stories/10-security-stories.md` | US-110 – US-120 |
| `stories/07-pricing-and-rates-stories.md` | US-069 (pricing authority) |
| `stories/12-ai-assistant-stories.md` | US-157 (assistant isolation) |
| Enforced rules | Ownership scoping on every shipment journey — **source of record** |

---

## 10. Related Documents

- [01 — Accounts & Identity](./01-accounts-and-identity.md) — sessions and credentials
- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — pricing authority
- [08 — Shipment Lifecycle](./08-shipment-lifecycle-and-portfolio.md) — enforcement at commitment
- [09 — AI Assistant](./09-ai-assistant.md) — the same commitments in conversation
