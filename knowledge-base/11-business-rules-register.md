# Business Rules Register

**Consolidated index of every rule in the knowledge base** · [← Index](./README.md)

97 rules across 10 domains. Each links to the domain document that explains it,
its rationale, and its boundary cases.

---

## How to use this register

- **Testers** — this is your coverage checklist. The *Enforced at* column tells
  you where to attack a rule from; rules marked **Entry + commit** must be
  verified in both places, because the business explicitly requires that a rule
  passed during composition is applied again at commitment.
- **Analysts** — the *Priority* column flags the rules with direct commercial
  consequence: revenue, refusal of trade, or a data commitment.

**Priority key:** 🔴 commercially critical · 🟡 material · ⚪ standard

---

## Quick reference — the ten rules that define the business

| ID | Rule |
|---|---|
| 🔴 **GEO-04** | IntraGulf requires Gulf membership at **both** ends |
| 🔴 **ELG-03** | Gulf → Iraq is prohibited outright |
| 🔴 **CON-02** | Weight ceilings: Domestic 50 kg · IntraGulf 30 kg · International 25 kg |
| 🔴 **CON-04** | Non-Gulf → Gulf must carry a customs description (5+ chars) |
| 🔴 **SVC-02** | Products that cannot carry the weight are withdrawn from sale |
| 🔴 **ANC-02** | Signature is compelled for Jordan and Egypt |
| 🔴 **ANC-03** | Home collection is withdrawn above 17 kg |
| 🔴 **ANC-04** | …except from Iraq, which keeps it at any weight |
| 🔴 **PRC-05** | The platform re-prices at commitment; the customer's figure is discarded |
| 🔴 **SEC-01** | A customer may only reach their own shipments |

---

## 01 · Accounts & Identity — `ACC`
[Domain document →](./01-accounts-and-identity.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| ACC-01 | An account is required to quote, save or ship | All journeys | 🟡 |
| ACC-02 | Registration captures a complete postal identity | Registration | 🟡 |
| ACC-03 | Email is the unique account key | Registration | ⚪ |
| ACC-04 | Registration immediately grants an active session | Registration | ⚪ |
| ACC-05 | A session lasts 30 days | All journeys | ⚪ |
| ACC-06 | Signing out ends the session immediately | Sign-out | ⚪ |
| ACC-07 | A failed sign-in must not reveal whether the email exists | Sign-in | 🟡 |
| ACC-08 | The customer may view their own profile; the password is never disclosed | Profile | ⚪ |
| ACC-09 | Sender details come from the profile and are read-only on a shipment | Composition | 🔴 |

---

## 02 · Geography & Trade Lanes — `GEO`
[Domain document →](./02-geography-and-trade-lanes.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| GEO-01 | Only the ten served countries may be used | Entry | ⚪ |
| GEO-02 | The trade lane is derived automatically and cannot be overridden | Automatic | 🔴 |
| GEO-03 | **Domestic** — same country. Ceiling 50 kg | Automatic | 🔴 |
| GEO-04 | **IntraGulf** — both ends Gulf, and different. Ceiling 30 kg | Automatic | 🔴 |
| GEO-05 | **International** — every other combination. Ceiling 25 kg | Automatic | 🔴 |
| GEO-06 | Changing either country reclassifies the shipment and its ceiling | Automatic | 🟡 |

---

## 03 · Route Eligibility & Restrictions — `ELG`
[Domain document →](./03-route-eligibility-and-restrictions.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| ELG-01 | Street mandatory when the **origin** is a Gulf state | Entry + commit | 🟡 |
| ELG-02 | Street mandatory when the **destination** is a Gulf state | Entry + commit | 🟡 |
| ELG-03 | **Gulf → Iraq is refused** | Entry + commit | 🔴 |
| ELG-04 | The embargo is directional — Iraq → Gulf is permitted | Entry + commit | 🔴 |
| ELG-05 | Egypt, Jordan and Lebanon may all ship to Iraq | Entry + commit | 🟡 |
| ELG-06 | An embargoed route is refused with its reason stated | Entry | ⚪ |
| ELG-07 | An embargoed route may be saved as a draft but never finalised | Commit | 🟡 |

---

## 04 · Consignment & Customs — `CON`
[Domain document →](./04-consignment-and-customs.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| CON-01 | Weight must be greater than zero | Entry + commit | ⚪ |
| CON-02 | Weight must not exceed the lane ceiling (50/30/25 kg) | Entry + commit | 🔴 |
| CON-03 | Each dimension must be > 0 cm and ≤ 200 cm | Entry + commit | 🟡 |
| CON-04 | **Non-Gulf → Gulf requires a description of 5+ characters** | Entry + commit | 🔴 |
| CON-05 | On every other lane the description is neither requested nor required | Entry | 🟡 |
| CON-06 | Weight is charged linearly and unrounded | Pricing | 🟡 |
| CON-07 | Dimensions never affect price | Pricing | 🟡 |

---

## 05 · Service Catalogue — `SVC`
[Domain document →](./05-service-catalogue.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| SVC-01 | Only products of the classified lane are offered | Catalogue | 🔴 |
| SVC-02 | Products that cannot carry the weight are withdrawn from sale | Catalogue | 🔴 |
| SVC-03 | Where all products are withdrawn, the shipment is unsellable and the customer is told why | Catalogue | 🟡 |
| SVC-04 | A product must be chosen before a price or a commitment | Entry + commit | ⚪ |
| SVC-05 | Exactly one product per shipment | Entry | ⚪ |
| SVC-06 | The catalogue is re-evaluated when weight or either country changes | Catalogue | 🟡 |
| SVC-07 | At commitment the product's carrying limit is re-verified | Commit | 🔴 |

---

## 06 · Ancillary Services & Collection — `ANC`
[Domain document →](./06-ancillary-services-and-collection.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| ANC-01 | Four flat-fee extras, each optional, each defaulting to off | Entry | ⚪ |
| ANC-02 | **Signature compelled for Jordan and Egypt** — forced on, locked, $5 charged | Entry + commit | 🔴 |
| ANC-03 | **Home collection withdrawn above 17 kg** | Entry + commit | 🔴 |
| ANC-04 | **Iraq exception** — an Iraq origin keeps home collection at any weight | Entry + commit | 🔴 |
| ANC-05 | Collection is charged by origin country and method | Pricing | 🔴 |
| ANC-06 | Unlisted origin countries fall back to $20 home / $8 postal | Pricing | ⚪ |
| ANC-07 | The signature mandate keys on **destination only** | Entry + commit | 🟡 |
| ANC-08 | The heavy-parcel rule keys on **origin and weight only** | Entry + commit | 🟡 |
| ANC-09 | Where home collection is withdrawn, postal office replaces it and the reason is given | Entry | ⚪ |
| ANC-10 | Both overrides are re-applied at commitment | Commit | 🔴 |

---

## 07 · Pricing & Quotation — `PRC`
[Domain document →](./07-pricing-and-quotation.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| PRC-01 | Weight is charged linearly — no minimum, no rounding, no bands | Pricing | 🟡 |
| PRC-02 | Ancillary charges are flat and never scale | Pricing | 🟡 |
| PRC-03 | Collection is charged by origin country and method | Pricing | 🔴 |
| PRC-04 | The price shown while composing is **indicative only** | Composition | 🟡 |
| PRC-05 | **The platform re-prices at commitment; the figure is binding and the customer's is discarded** | Commit | 🔴 |
| PRC-06 | A draft may carry a stale price; it is corrected at finalisation | Commit | 🟡 |
| PRC-07 | The customer is entitled to a line-by-line breakdown | Display | 🟡 |
| PRC-08 | USD, 2 decimal places | Pricing | ⚪ |
| PRC-09 | Pricing requires product, weight, both countries and collection method | Pricing | ⚪ |
| PRC-10 | Pricing fails rather than estimating when the basket is invalid | Pricing | 🟡 |
| PRC-11 | A repeated shipment is priced at current tariffs | Composition | 🟡 |

---

## 08 · Shipment Lifecycle & Portfolio — `LIF`
[Domain document →](./08-shipment-lifecycle-and-portfolio.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| LIF-01 | A draft may be saved at any completeness; rules are suspended | Save | 🔴 |
| LIF-02 | A draft is freely editable, except the sender | Update | 🟡 |
| LIF-03 | **Finalisation applies every business rule** | Commit | 🔴 |
| LIF-04 | A draft that breaches a rule cannot be finalised; faults are reported | Commit | 🔴 |
| LIF-05 | Finalisation recomputes and stores the authoritative price | Commit | 🔴 |
| LIF-06 | Finalisation issues a unique tracking number `TR` + 9 digits | Commit | 🟡 |
| LIF-07 | A finalised shipment is immutable | Update | 🔴 |
| LIF-08 | A finalised shipment cannot be finalised again | Commit | 🟡 |
| LIF-09 | Direct commitment and commitment-from-draft apply identical rules and pricing | Commit | 🔴 |
| LIF-10 | Either state may be removed by its owner, with confirmation | Delete | ⚪ |
| LIF-11 | Cancellation is unconditional, unlimited and free | Delete | 🟡 |
| LIF-12 | Repeat creates a new independent draft at current tariffs | Composition | ⚪ |
| LIF-13 | Every lifecycle action is restricted to the shipment's owner | All | 🔴 |

---

## 09 · AI Assistant — `AIA`
[Domain document →](./09-ai-assistant.md)

| ID | Rule | Enforced at | Pri |
|---|---|---|---|
| AIA-01 | Offered only where a shipment is being composed | Presentation | ⚪ |
| AIA-02 | **Prices come only from the real pricing engine** | Assistant | 🔴 |
| AIA-03 | **Eligibility answers come only from the real validator** | Assistant | 🔴 |
| AIA-04 | Policy explanations cite their sources | Assistant | 🟡 |
| AIA-05 | Where documentation is silent, the assistant says so | Assistant | 🟡 |
| AIA-06 | The assistant proposes form entries but never writes them | Assistant | 🔴 |
| AIA-07 | A proposal is rule-checked before being offered; breaches are shown | Assistant | 🟡 |
| AIA-08 | Sender details are not proposable | Assistant | 🔴 |
| AIA-09 | Identity comes from the session, never the conversation | Assistant | 🔴 |
| AIA-10 | Instructions to disregard restrictions have no effect | Assistant | 🔴 |
| AIA-11 | No invented shipments, tracking numbers, prices or rules | Assistant | 🔴 |
| AIA-12 | Sources consulted are disclosed for every answer | Assistant | ⚪ |
| AIA-13 | The assistant is entirely optional; the platform works without it | Platform | 🟡 |
| AIA-14 | Typed values are visible only when the assistant reads the form | Assistant | ⚪ |
| AIA-15 | Typed values carry no identity and no pricing authority | Assistant | 🔴 |

---

## 10 · Security & Data Governance — `SEC`
[Domain document →](./10-security-and-data-governance.md)

| ID | Commitment | Enforced at | Pri |
|---|---|---|---|
| SEC-01 | **A customer may reach only their own shipments** | All | 🔴 |
| SEC-02 | Another customer's shipment is reported as not found | All | 🔴 |
| SEC-03 | Identity always comes from the session | All | 🔴 |
| SEC-04 | Prices are recomputed at commitment | Commit | 🔴 |
| SEC-05 | Every business rule is re-applied at commitment | Commit | 🔴 |
| SEC-06 | Passwords are unrecoverable and never disclosed | Registration / sign-in | 🟡 |
| SEC-07 | A failed sign-in does not reveal whether the email exists | Sign-in | 🟡 |
| SEC-08 | Sessions expire after 30 days and are not silently extended | All | ⚪ |
| SEC-09 | Session credentials are not script-readable and not sent cross-site | All | 🟡 |
| SEC-10 | Failure messages are generic | All | ⚪ |
| SEC-11 | The assistant inherits every commitment here | Assistant | 🔴 |
| SEC-12 | One email address, one account | Registration | ⚪ |

---

## Rules with a known implementation gap

Verify these against the platform before relying on them. Detail in
[Findings & Open Questions](./12-findings-and-open-questions.md).

| ID | Gap | Finding |
|---|---|---|
| LIF-06 | Tracking numbers are issued to **drafts**, not only at finalisation | [2](./12-findings-and-open-questions.md) |
| PRC-07 | The liquid-handling fee is missing from the itemised breakdown | [3](./12-findings-and-open-questions.md) |
| — | A delivery estimate is specified but never recorded | [4](./12-findings-and-open-questions.md) |
| ACC-02 | Name character rules and the postal-code upper bound are stated but not applied | [6](./12-findings-and-open-questions.md) |

---

## Distribution

| Domain | Rules | Critical 🔴 |
|---|---|---|
| Accounts & Identity | 9 | 1 |
| Geography & Trade Lanes | 6 | 4 |
| Route Eligibility | 7 | 2 |
| Consignment & Customs | 7 | 2 |
| Service Catalogue | 7 | 3 |
| Ancillary & Collection | 10 | 5 |
| Pricing & Quotation | 11 | 2 |
| Lifecycle & Portfolio | 13 | 7 |
| AI Assistant | 15 | 8 |
| Security & Governance | 12 | 6 |
| **Total** | **97** | **40** |
