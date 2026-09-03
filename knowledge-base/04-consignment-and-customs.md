# 04 — Consignment & Customs

**Domain prefix:** `CON` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Defines what may be put in the box: the weight the network will accept, the size
it will handle, and the documentation customs requires.

## 2. Scope

**In scope:** declared weight, physical dimensions, the customs description
mandate.

**Out of scope:** what the goods *are* (no commodity classification), their
value, and their legality.

---

## 3. Key Concepts

### 3.1 A shipment is exactly one parcel

There is no multi-piece consignment. One shipment carries one weight and one set
of dimensions. A customer with three boxes creates three shipments and pays
three collection charges.

### 3.2 Two independent weight tests

A declared weight must pass **both**, and they are set by different things:

| Test | Set by | Effect on failure |
|---|---|---|
| **Lane ceiling** | The trade lane (50 / 30 / 25 kg) | The shipment is refused |
| **Carrying limit** | The individual product (50 / 30 / 30 / 20 / 25 / 25 kg) | That product is withdrawn from sale |

The lane ceiling is a hard gate. The carrying limit narrows the catalogue. See
[SVC](./05-service-catalogue.md).

### 3.3 Dimensions gate, they do not charge

Size is an **acceptance test only**. A parcel either fits the network or it does
not; if it fits, its size has no effect whatsoever on the price. There is no
volumetric weight, no girth calculation, and no oversize surcharge.

> **Commercial exposure:** a 200 × 200 × 200 cm parcel weighing 1 kg is charged
> as 1 kg. Real carriers charge such a parcel on volume. See
> [Finding 2.2](./12-findings-and-open-questions.md).

---

## 4. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **CON-01** | Declared weight must be greater than zero. | A parcel must exist. |
| **CON-02** | Declared weight must not exceed the **lane ceiling** — Domestic 50 kg, IntraGulf 30 kg, International 25 kg. | Network capacity differs by regime. |
| **CON-03** | Each of length, width and height must be greater than zero and no more than **200 cm**. Applied per side. | Handling limit of the network. |
| **CON-04** | **Customs description mandate.** Goods entering a Gulf state from outside the Gulf must carry a description of at least **5 characters**. | Import declaration into the Gulf bloc. |
| **CON-05** | On every other lane the description is neither requested nor required. | No border declaration is needed. |
| **CON-06** | Weight is charged linearly and unrounded — there is no minimum billable weight and no rounding to the next kilogram. | See [PRC-01](./07-pricing-and-quotation.md). |
| **CON-07** | Dimensions never affect price. | See §3.3. |

---

## 5. Weight Ceilings by Lane

| Lane | Ceiling | Accepted | Refused |
|---|---|---|---|
| Domestic | **50 kg** | 50.0 kg | 50.1 kg |
| IntraGulf | **30 kg** | 30.0 kg | 30.1 kg |
| International | **25 kg** | 25.0 kg | 25.1 kg |

The ceiling is **inclusive** — a parcel weighing exactly the ceiling is accepted.

**Note the interaction with reclassification:** a 28 kg parcel is legal Domestic
and legal IntraGulf, but illegal International. Changing the destination country
can invalidate a parcel that was previously acceptable. See
[GEO-06](./02-geography-and-trade-lanes.md).

---

## 6. The Customs Description Mandate

### 6.1 Policy

> **Goods moving from outside the Gulf into the Gulf must be described.**
> Minimum 5 characters. Everything else is undocumented.

**Rationale:** the mandate follows the Gulf customs border. Only *inbound*
traffic crosses it as an import, so only inbound traffic needs a declaration.
Gulf-to-Gulf movement is inside the bloc; Gulf-outbound is someone else's import
problem; non-Gulf to non-Gulf never touches the border.

### 6.2 Where it applies

| Origin | Destination | Description |
|---|---|---|
| Egypt, Jordan, Lebanon, Iraq | **Any Gulf state** | **Required, min 5 characters** |
| Any Gulf state | Any Gulf state | Not requested |
| Any Gulf state | Any non-Gulf country | Not requested |
| Non-Gulf | Non-Gulf | Not requested |

### 6.3 Worked cases

| Route | Description entered | Verdict |
|---|---|---|
| Egypt → Saudi Arabia | `Electronics` | Accepted |
| Egypt → Saudi Arabia | *(blank)* | **Refused** — description required |
| Egypt → Saudi Arabia | `abc` | **Refused** — under 5 characters |
| Jordan → Kuwait | `Books` | Accepted — exactly 5 characters |
| Saudi Arabia → UAE | *(blank)* | Accepted — not requested on this lane |
| Saudi Arabia → Egypt | *(blank)* | Accepted — Gulf-outbound is not declared |
| Egypt → Jordan | *(blank)* | Accepted — never crosses the Gulf border |

### 6.4 Where the field is even shown

The description is **hidden entirely** on lanes that do not require it. The
business does not collect optional customs data — it either mandates a
description or does not ask. This means the same customer shipping to two
different countries sees two different forms.

---

## 7. Boundaries & Edge Cases

| Attribute | Refused | Accepted |
|---|---|---|
| Weight | 0 kg, negative | Any value above 0, up to the lane ceiling |
| Weight — Domestic | 50.1 kg | 50.0 kg |
| Weight — IntraGulf | 30.1 kg | 30.0 kg |
| Weight — International | 25.1 kg | 25.0 kg |
| Length / Width / Height | 0 cm, negative, 201 cm | 200 cm |
| Description *(when mandated)* | blank, 4 characters | 5 characters |

**Boundary of note — 17 kg.** Not a consignment rule, but weight also governs
whether home collection remains available. See
[ANC-03](./06-ancillary-services-and-collection.md).

---

## 8. Out of Scope for this Domain

- **Multi-parcel shipments.** One shipment = one box.
- **Commodity classification.** No HS codes, no product categories.
- **Declared value.** Never captured. Insurance is a flat fee unrelated to what
  is in the box — see [ANC](./06-ancillary-services-and-collection.md).
- **Dangerous goods and restricted items.** Not screened. Liquid contents are a
  handling *fee*, not a restriction.
- **Volumetric or dimensional weight.** Not calculated.
- **Packaging condition.** Professional packing is a purchasable service, not a
  standard the parcel must meet.
- **Customs duty and taxes.** Never calculated or collected.

---

## 9. Traceability

| Source | Covers |
|---|---|
| `src/lib/rules/package-card.json` | Lane ceilings and dimension limits — **source of record** |
| `stories/04-package-information-stories.md` | US-030 – US-035 |
| `stories/09-business-rules-stories.md` | US-093, US-095, US-097 |
| Enforced rules | The shipment validator's package checks |

---

## 10. Related Documents

- [02 — Geography & Trade Lanes](./02-geography-and-trade-lanes.md) — where the lane ceiling comes from
- [05 — Service Catalogue](./05-service-catalogue.md) — how weight withdraws products from sale
- [06 — Ancillary Services & Collection](./06-ancillary-services-and-collection.md) — the 17 kg collection threshold
- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — how weight is charged
