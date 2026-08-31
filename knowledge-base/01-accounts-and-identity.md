# 01 — Accounts & Identity

**Domain prefix:** `ACC` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Establishes who is permitted to trade on the platform, and defines the **postal
identity** that a customer carries into every shipment they create.

## 2. Scope

**In scope:** account creation, sign-in, session duration, the profile as sender
identity, and the data-quality standards applied to personal details.

**Out of scope:** payment identity, business/corporate accounts, delegated
access, address books, identity verification (KYC).

---

## 3. Key Concepts

### 3.1 The customer *is* the sender

The most consequential structural decision in the whole platform. The postal
details captured at registration — name, phone, country, city, street, postal
code — are not merely account metadata. They **are** the sender of record on
every shipment, copied onto the order and locked against editing.

**Commercial consequences:**

- One account = **one origin address**. There is no address book.
- A customer cannot ship on behalf of a third party.
- To ship from a different address, the customer must change their profile —
  which changes the sender on all future shipments.
- The origin country drives the [collection charge](./06-ancillary-services-and-collection.md)
  and gates the heavy-parcel rule, so the profile has direct pricing effect.

### 3.2 Registration is self-service and immediate

There is no email verification, no approval queue, and no waiting period. A
completed registration grants an active trading session at once. The business
optimises for time-to-first-quote over identity assurance.

---

## 4. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **ACC-01** | A customer must hold an account to quote, save, or ship. Guests may only register or sign in. | Shipments must be attributable to an owner. |
| **ACC-02** | Registration captures a complete postal identity: full name, phone, country, city, street, postal code — plus email and password. | This identity becomes the sender on every shipment; a partial address could not be collected from. |
| **ACC-03** | Email is the unique account key. One email address may hold only one account. | Prevents duplicate identities. |
| **ACC-04** | A successful registration immediately grants an active session. | Self-service; no gatekeeping. |
| **ACC-05** | A session remains valid for **30 days**, after which the customer must sign in again. | Balances convenience against stale access on shared devices. |
| **ACC-06** | Signing out ends the session immediately. | Shared-device hygiene. |
| **ACC-07** | A failed sign-in must not reveal whether the email address exists on the platform. | Prevents account enumeration — see [SEC](./10-security-and-data-governance.md). |
| **ACC-08** | The customer may view their own profile at any time. The password is never disclosed back to them. | — |
| **ACC-09** | Sender details on a shipment are drawn from the profile and are **read-only**. | See §3.1. The sender cannot be varied per shipment. |

---

## 5. Data Quality Standards

These standards are applied at registration and again to sender and receiver
details on every shipment. They are the platform's minimum bar for an address
that can be collected from or delivered to.

| Field | Standard | Notes |
|---|---|---|
| Full name | ≥ 2 characters | |
| Phone | ≥ **10 digits** | Counted after ignoring spaces, brackets, hyphens, dots and `+`. International dialling codes are accepted and count toward the total. |
| Country | Must be one of the ten served countries | See [GEO](./02-geography-and-trade-lanes.md) |
| City | ≥ 2 characters | |
| Street | Conditional | Mandatory for Gulf addresses — see [ELG-01/ELG-02](./03-route-eligibility-and-restrictions.md) |
| Postal code | 3–10 characters | Upper bound is documented but **not enforced** — see [Finding 6](./12-findings-and-open-questions.md) |
| Email | Must be a well-formed address | |
| Password | ≥ 6 characters | |

### 5.1 Phone number policy

The business deliberately accepts **any format** and judges only the digit
count. This supports a customer base spread across ten dialling plans without
imposing a national format on any of them.

| Entered | Digits counted | Accepted |
|---|---|---|
| `5550123456` | 10 | Yes |
| `555-012-3456` | 10 | Yes |
| `(555) 012-3456` | 10 | Yes |
| `+966501234567` | 12 | Yes |
| `12345` | 5 | **No** |

---

## 6. Boundaries & Edge Cases

| Field | Rejected | Accepted |
|---|---|---|
| Full name | 1 character | 2 characters |
| Phone | 9 digits | 10 digits |
| City | 1 character | 2 characters |
| Postal code | 2 characters | 3 characters |
| Password | 5 characters | 6 characters |
| Email | Already registered → refused as a conflict | Unused address |

**Known gap:** the published standards state that names may contain only
letters, spaces, hyphens and apostrophes — explicitly rejecting `John123` and
`User@Name`. Only the 2-character minimum is enforced; `John123` is accepted.
See [Finding 6](./12-findings-and-open-questions.md).

---

## 7. Out of Scope for this Domain

- **Identity verification.** No KYC, no document checks, no address validation
  against a postal database.
- **Business accounts.** No organisations, roles, teams, or delegated access.
- **Address books.** No saved recipients, no alternative origin addresses.
- **Account recovery.** No password reset or forgotten-password journey.
- **Account closure.** No deletion or deactivation journey.
- **Profile change history.** Changing a profile silently changes the sender
  identity for future shipments, with no record of what it was before.

---

## 8. Traceability

| Source | Covers |
|---|---|
| `stories/01-authentication-stories.md` | US-001 – US-006 |
| `stories/02-sender-information-stories.md` | US-010 – US-017 |
| `stories/10-security-stories.md` | US-110 – US-120 (session and credential handling) |
| Enforced standards | The shipment validator's sender checks |

---

## 9. Related Documents

- [02 — Geography & Trade Lanes](./02-geography-and-trade-lanes.md) — the origin country's commercial effect
- [03 — Route Eligibility](./03-route-eligibility-and-restrictions.md) — the Gulf street rule applied to the sender
- [06 — Ancillary Services & Collection](./06-ancillary-services-and-collection.md) — collection charged by origin country
- [10 — Security & Data Governance](./10-security-and-data-governance.md) — session and isolation controls
