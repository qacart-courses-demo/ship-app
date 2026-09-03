# ShipTest — Business Knowledge Base

A domain-by-domain record of **what the business does and why**, derived from
the `qacart-courses-demo/ship-app` repository and verified against the rules the
platform actually enforces.

This knowledge base is **business-only**. It contains no framework names, no
code, and no implementation instructions. Where a rule is stated here, it is
stated as a commercial policy, not as a function.

---

## What ShipTest is

A **self-service parcel shipping platform**. A registered customer declares a
recipient, a parcel, a service level, and any extras. The platform screens the
route, classifies the trade lane, quotes an authoritative price, and issues a
tracked shipping order.

Ten countries are served across the Gulf and the wider Middle East. Trade is
segmented into three commercial regimes with different weight ceilings and
tariffs. Pricing is deterministic: there is no negotiation, no discounting, and
no tax.

**Commercial boundary:** the business quotes, screens, classifies, prices and
books. It does not take payment, does not carry the parcel, and does not track
delivery. See [Out of Scope](#out-of-scope).

---

## Domains

| # | Domain | Prefix | What it governs |
|---|---|---|---|
| 01 | [Accounts & Identity](./01-accounts-and-identity.md) | `ACC` | Who may trade, and the postal identity that becomes the sender |
| 02 | [Geography & Trade Lanes](./02-geography-and-trade-lanes.md) | `GEO` | The country set, Gulf membership, and lane classification |
| 03 | [Route Eligibility & Restrictions](./03-route-eligibility-and-restrictions.md) | `ELG` | Prohibited lanes and address standards by geography |
| 04 | [Consignment & Customs](./04-consignment-and-customs.md) | `CON` | Weight, dimensions, and the customs description mandate |
| 05 | [Service Catalogue](./05-service-catalogue.md) | `SVC` | The six products, their tariffs, and how they are withdrawn from sale |
| 06 | [Ancillary Services & Collection](./06-ancillary-services-and-collection.md) | `ANC` | Extras, forced services, and collection method |
| 07 | [Pricing & Quotation](./07-pricing-and-quotation.md) | `PRC` | The charge formula and where pricing authority sits |
| 08 | [Shipment Lifecycle & Portfolio](./08-shipment-lifecycle-and-portfolio.md) | `LIF` | Draft vs finalised, commitment, cancellation, repeat |
| 09 | [AI Assistant](./09-ai-assistant.md) | `AIA` | What the advisory agent may and may not do |
| 10 | [Security & Data Governance](./10-security-and-data-governance.md) | `SEC` | Ownership isolation and anti-manipulation controls |
| — | [Business Rules Register](./11-business-rules-register.md) | — | Every rule in one table, cross-referenced |
| — | [Findings & Open Questions](./12-findings-and-open-questions.md) | — | Contradictions found, and decisions needing an owner |

### Technical annex

| # | Document | What it covers |
|---|---|---|
| 13 | [Backend & API Reference](./13-backend-and-api-reference.md) | All 22 endpoints — request bodies, response shapes, status codes — plus the database schema and a table-by-table write map |
| 14 | [Frontend & UI Reference](./14-frontend-and-ui-reference.md) | Every page and URL, every section, form, table and modal on it, how to locate each control, when it appears, the form's gating engine, and step-by-step task recipes |

Documents 01–12 are deliberately **business-only**: no code, no frameworks, no
implementation detail. Documents 13 and 14 are the exceptions — they are the
technical counterparts, written for developers and testers, and they record where
the implementation diverges from the business rules the other documents state.
Doc 13 ends at the HTTP boundary; doc 14 begins there.

---

## How to read this

**If you are a tester** — start with the [Business Rules Register](./11-business-rules-register.md),
then read the *Boundaries & Edge Cases* section of each domain. Those sections
carry the exact threshold values and the on/off cases either side of them.
Read [Findings](./12-findings-and-open-questions.md) **before** writing cases
from the repository's own `stories/` files; three of its worked totals are
arithmetically wrong.

**If you are a business analyst or product owner** — read this page, then
[Geography & Trade Lanes](./02-geography-and-trade-lanes.md) and
[Pricing](./07-pricing-and-quotation.md), which together carry most of the
commercial model. Then read
[Findings](./12-findings-and-open-questions.md) §2, which lists the choices
that warrant conscious ratification.

**If you are a developer or an API tester** — go straight to
[13 — Backend & API Reference](./13-backend-and-api-reference.md) for endpoints,
payloads, status codes and the database. Its §9 (nested vs flat payloads) and
§16 (backend gaps) are the two sections that save the most time. Each business
domain's *Traceability* section names the source of record for that domain's
rules.

**If you are a UI tester or automating the interface** — go to
[14 — Frontend & UI Reference](./14-frontend-and-ui-reference.md). Read §3
(locator doctrine — there are no test ids, the accessibility tree is the
contract) and §7.2 (the composer unlocks one card at a time, so field order
matters) before writing anything. §12 lists the frontend gaps and §13 gives
ordered recipes for each journey.

---

## Rule identifiers

Every rule carries a stable ID: a three-letter domain prefix and a number,
e.g. `ELG-03` (the Iraq embargo) or `PRC-05` (authoritative re-pricing).
IDs are unique across the whole knowledge base and are used for cross-domain
references. The full list is in the
[Business Rules Register](./11-business-rules-register.md).

Where a rule traces to a user story in the source repository, the story ID
(`US-0xx`) is given alongside it.

---

## The four principles

Almost every rule in this knowledge base is an expression of one of these.

1. **Gulf membership is a reciprocal privilege.** Cheaper tariffs and higher
   weight allowances are earned when *both* ends of a shipment sit inside the
   Gulf — not when merely the destination does.
2. **Rules are disclosed while quoting, not after committing.** The customer
   learns what is permitted during composition. This is why the platform runs a
   live rules service and an assistant wired to the real validators.
3. **Pricing authority belongs to the platform.** Anything shown while composing
   is advice. The figure computed at commitment is binding, and any price
   supplied by the customer is discarded.
4. **Advice never commits.** The AI assistant can quote and rule with the
   platform's own authority, but cannot write, book, or reach beyond the
   customer's own data without an explicit human action.

---

## Glossary

| Term | Meaning |
|---|---|
| **Trade lane** | The commercial regime a shipment falls into: Domestic, IntraGulf, or International. Derived, never chosen. |
| **Gulf state** | One of Saudi Arabia, UAE, Kuwait, Bahrain, Qatar, Oman. A single reference-data flag that drives four separate rules. |
| **Lane ceiling** | The maximum weight permitted for a trade lane (50 / 30 / 25 kg). |
| **Carrying limit** | The maximum weight an individual product can accept. Always ≤ the lane ceiling. |
| **Draft** | A saved quotation. No commitment, may be incomplete, may break rules. |
| **Finalised** | A committed, immutable order carrying a tracking number. |
| **Collection charge** | The fee for getting the parcel into the network — home collection or postal-office drop-off. Priced by the **origin** country. |
| **Ancillary service** | A flat-fee extra: signature, liquid handling, insurance, professional packing. |
| **Indicative quote** | The price shown while composing. Advisory only. |
| **Authoritative price** | The price the platform computes at commitment. Binding. |

---

## Out of scope

The business stops at order creation. None of the following are modelled:

payment and settlement · carrier hand-off, routing, labels or manifests ·
delivery lifecycle and tracking events · dated delivery promises ·
refund or cancellation policy · address books and saved recipients ·
business/multi-user accounts · contract rates, discounts and promotions ·
declared value and insurance claims · dangerous-goods and restricted-item
screening · multi-parcel shipments · volumetric charging · multi-currency ·
change audit history.

Each domain document restates the exclusions relevant to it.

---

*Compiled 28 August 2026 from `qacart-courses-demo/ship-app`. Rules verified
against the enforced behaviour, not only the published stories — where the two
disagree, [Findings](./12-findings-and-open-questions.md) records it.*
