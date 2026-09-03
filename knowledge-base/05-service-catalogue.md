# 05 — Service Catalogue

**Domain prefix:** `SVC` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Defines the products the business sells, their tariffs and transit commitments,
and the rules by which products are offered or withdrawn.

## 2. Scope

**In scope:** the six products, their base and per-kilogram rates, transit days,
carrying limits, and catalogue filtering.

**Out of scope:** the pricing formula itself ([PRC](./07-pricing-and-quotation.md)),
extras ([ANC](./06-ancillary-services-and-collection.md)).

---

## 3. Key Concepts

### 3.1 Three catalogues, never mixed

Each trade lane has its **own** catalogue of exactly two products. The
catalogues never overlap and never cross-sell. A customer on an International
lane cannot buy Gulf Standard at any price, and is never shown it.

### 3.2 The slow/fast pair

Every lane offers the same commercial shape: a **cheap, slow** product and a
**dear, fast** one. The customer's only service decision is where to sit on that
one axis.

### 3.3 Express is always the lower-capacity product

A deliberate and consistent structure: within every lane, the faster product has
the **lower** carrying limit. Speed is only sold on light freight.

| Lane | Slow product limit | Fast product limit |
|---|---|---|
| Domestic | 50 kg | 30 kg |
| IntraGulf | 30 kg | 20 kg |
| International | 25 kg | 25 kg *(equal — the exception)* |

---

## 4. The Catalogue

| Lane | Product | Base price | Per kg | Transit | Carrying limit |
|---|---|---|---|---|---|
| **Domestic** | Domestic Standard | $15.00 | $0.50 | 3 days | 50 kg |
| **Domestic** | Domestic Express | $30.00 | $1.00 | 1 day | 30 kg |
| **IntraGulf** | Gulf Standard | $25.00 | $1.50 | 5 days | 30 kg |
| **IntraGulf** | Gulf Express | $45.00 | $2.50 | 2 days | 20 kg |
| **International** | International Economy | $35.00 | $2.00 | 10 days | 25 kg |
| **International** | International Standard | $50.00 | $3.00 | 7 days | 25 kg |

### 4.1 What the customer is shown per product

Name · description · transit days · base price · per-kilogram rate · carrying
limit. The business discloses its full tariff structure per product rather than
only a computed total.

### 4.2 Tariff structure read commercially

- **Base price** roughly doubles between lanes: $15 domestic → $25 regional →
  $35 international. This is the fixed cost of entering each regime.
- **Per-kg rate** escalates faster than base: $0.50 → $1.50 → $2.00. Weight is
  disproportionately expensive on longer lanes.
- **Express premium** is 2× base domestically, 1.8× regionally. Internationally
  there is no express product at all — only Economy and Standard, differing by
  3 days and $15 base.
- **International Standard is the only product with no faster option.** At 7
  days it is the fastest international service available.

---

## 5. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **SVC-01** | Only products belonging to the classified trade lane are offered. Catalogues never cross. | Lane classification determines the tariff regime. |
| **SVC-02** | A product whose carrying limit is below the declared weight is **withdrawn from sale** — removed from the catalogue, not shown and rejected. | The customer should never be able to select something that cannot carry their parcel. |
| **SVC-03** | Where every product is withdrawn, the shipment is unsellable. The customer is told so and advised to reduce the weight. | An honest dead end beats a silent empty list. |
| **SVC-04** | A product must be selected before a price can be quoted or a shipment committed. | Price is derived from the product. |
| **SVC-05** | Exactly one product per shipment. | One parcel, one service. |
| **SVC-06** | The catalogue is re-evaluated whenever the weight or either country changes. | Both inputs can invalidate a previously valid selection. |
| **SVC-07** | At commitment, the platform re-verifies that the chosen product can carry the declared weight and refuses the shipment if it cannot. | Prevents a stale or manipulated selection from being committed. |

---

## 6. Catalogue Filtering

### 6.1 Domestic — ceiling 50 kg

| Declared weight | On sale |
|---|---|
| 0.1 – 30.0 kg | Standard + Express |
| 30.1 – 50.0 kg | **Standard only** |
| Over 50 kg | **Nothing** — over the lane ceiling |

### 6.2 IntraGulf — ceiling 30 kg

| Declared weight | On sale |
|---|---|
| 0.1 – 20.0 kg | Standard + Express |
| 20.1 – 30.0 kg | **Standard only** |
| Over 30 kg | **Nothing** — over the lane ceiling |

### 6.3 International — ceiling 25 kg

| Declared weight | On sale |
|---|---|
| 0.1 – 25.0 kg | Economy + Standard |
| Over 25 kg | **Nothing** — over the lane ceiling |

International is the only lane where the catalogue never narrows: both products
share the 25 kg limit, so they are available together right up to the ceiling
and then both vanish at once.

---

## 7. Boundaries & Edge Cases

| Lane | Weight | On sale | The boundary being tested |
|---|---|---|---|
| Domestic | 30.0 kg | Standard + Express | Express carrying limit, inclusive |
| Domestic | 30.1 kg | Standard only | Express withdrawn |
| Domestic | 50.0 kg | Standard only | Standard carrying limit = lane ceiling |
| Domestic | 50.1 kg | Nothing | Lane ceiling breached |
| IntraGulf | 20.0 kg | Standard + Express | Gulf Express limit, inclusive |
| IntraGulf | 20.1 kg | Standard only | Gulf Express withdrawn |
| IntraGulf | 30.0 kg | Standard only | Gulf Standard limit = lane ceiling |
| IntraGulf | 30.1 kg | Nothing | Lane ceiling breached |
| International | 25.0 kg | Economy + Standard | Both limits = lane ceiling |
| International | 25.1 kg | Nothing | Lane ceiling breached |

**Note:** on every lane, the slower product's carrying limit is exactly equal to
the lane ceiling. The lane ceiling and the "nothing on sale" point therefore
always coincide — a parcel is never simultaneously within the lane ceiling and
unsellable.

---

## 8. Out of Scope for this Domain

- **Overnight and same-day.** Not offered. The fastest product anywhere is
  Domestic Express at 1 day.
- **Guaranteed delivery.** Transit days are advertised per product, but no dated
  promise is recorded against a committed order — see
  [Finding 4](./12-findings-and-open-questions.md).
- **Service-level agreements or late-delivery remedies.** Not modelled.
- **Contract or volume rates.** Every customer sees the same tariff.
- **Route-specific products.** Beyond the three lanes, no country pair has its
  own service.
- **Product availability windows.** No cut-off times, working-day calendars, or
  holiday closures. Transit days are advertised as "business days" but no
  calendar exists behind them.

---

## 9. Traceability

| Source | Covers |
|---|---|
| `src/lib/rules/service-card.json` | The full catalogue and all tariffs — **source of record** |
| `stories/05-service-selection-stories.md` | US-040 – US-046 |
| `stories/09-business-rules-stories.md` | US-096 |
| Enforced rules | The rate engine's product lookup and carrying-limit check |

---

## 10. Related Documents

- [02 — Geography & Trade Lanes](./02-geography-and-trade-lanes.md) — which catalogue applies
- [04 — Consignment & Customs](./04-consignment-and-customs.md) — the weight that filters it
- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — how base and per-kg become a price
