# 07 — Pricing & Quotation

**Domain prefix:** `PRC` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Defines how a shipment's price is composed, where pricing authority sits, and
the difference between what a customer is shown and what they are charged.

## 2. Scope

**In scope:** the charge formula, rounding and currency, the indicative vs
authoritative distinction, breakdown disclosure, and the anti-manipulation
position.

**Out of scope:** the tariffs themselves ([SVC](./05-service-catalogue.md),
[ANC](./06-ancillary-services-and-collection.md)), payment (not modelled).

---

## 3. The Formula

```
    service base price                    ← from the chosen product
  + declared weight × per-kg rate         ← from the chosen product
  + collection charge                     ← origin country × chosen method
  + $5.00    if signature
  + $10.00   if liquid contents
  + $15.00   if insurance
  + $8.00    if professional packing
  ─────────────────────────────────────
  = TOTAL PAYABLE (USD, 2 decimal places)
```

That is the whole model. There is nothing else — no distance component, no
volume component, no fuel surcharge, no tax, no discount, no minimum charge.

### 3.1 What is *not* in the formula

| Not charged | Consequence |
|---|---|
| **Distance** | Bahrain → Qatar and Oman → Kuwait cost the same |
| **Volume / dimensions** | A 200×200×200 cm, 1 kg parcel is charged as 1 kg |
| **Destination country** | Only the *origin* affects price, via collection |
| **Declared value** | Never captured |
| **Tax or duty** | Never calculated |
| **Minimum billable weight** | 0.4 kg is charged as 0.4 kg |

---

## 4. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **PRC-01** | Weight is charged **linearly and unrounded**. No minimum billable weight, no rounding up to the next kilogram, no weight bands. | Simplicity and transparency. |
| **PRC-02** | Ancillary charges are **flat**. They do not scale with weight, lane, distance, or value. | See [ANC](./06-ancillary-services-and-collection.md). |
| **PRC-03** | The collection charge is set by the **origin country and method**, with a default tariff for unlisted countries. | See [ANC-05, ANC-06](./06-ancillary-services-and-collection.md). |
| **PRC-04** | The price shown while composing a shipment is **indicative only**. | It is computed from a still-changing basket. |
| **PRC-05** | **The platform re-prices from scratch at commitment, and that figure is binding.** Any price supplied by the customer is discarded. | Anti-manipulation. This is the single most important control in the domain. |
| **PRC-06** | A draft may carry a stale price. It is recomputed and corrected when the draft is finalised. | Drafts are quotations, not obligations — see [LIF](./08-shipment-lifecycle-and-portfolio.md). |
| **PRC-07** | The customer is entitled to a **line-by-line breakdown**, not merely a total. | Transparency is the platform's stated differentiator. |
| **PRC-08** | All prices are USD, rounded to 2 decimal places. | Single-currency market. |
| **PRC-09** | A price cannot be produced without a chosen product, a weight, both countries, and a collection method. | All are formula inputs. |
| **PRC-10** | Pricing fails — rather than guessing — if the product is unknown or the weight exceeds its carrying limit. | An invalid basket has no price. |
| **PRC-11** | Repeating a previous shipment re-prices at **current** tariffs, not the original price. | Tariffs may have moved. |

---

## 5. Pricing Authority

> **Anything shown while composing is advice. The figure computed at
> commitment is the price.**

This principle is carried consistently through the whole platform — the
composing form, the quotation service, the commitment step, and even the
[AI assistant](./09-ai-assistant.md), which is prohibited from calculating a
price itself and must obtain one from the same engine.

### 5.1 Why it exists

The customer's device computes an indicative price so the interface can respond
instantly. That figure travels back to the platform when the shipment is
committed. **It is thrown away.** The platform recomputes from the declared
facts — product, weight, countries, method, extras — and stores its own result.

The commercial effect: **a customer cannot influence what they are charged by
altering what they submit.** They can only alter the facts, and the facts are
themselves validated.

### 5.2 The two quotation moments

| Moment | Status | Purpose |
|---|---|---|
| While composing | **Indicative** | Let the customer see the cost of each choice as they make it |
| At commitment | **Authoritative and binding** | The price of record, stored against the order |

A stored draft price is neither — it is a snapshot of an indicative quote and
should never be presented to a customer as a firm price. See
[Finding 2.6](./12-findings-and-open-questions.md).

---

## 6. Breakdown Disclosure

The customer is entitled to see each component separately:

| Line | Source |
|---|---|
| Service base | Chosen product |
| Weight charge | Declared weight × product per-kg rate |
| Collection charge | Origin country × method |
| Signature | $5.00 if applicable |
| Liquid handling | $10.00 if applicable |
| Insurance | $15.00 if applicable |
| Professional packing | $8.00 if applicable |
| **Total** | Sum of the above |

> ⚠️ **Known defect.** The $10 liquid-handling fee is correctly included in the
> total but is **not shown as a line** in the stored breakdown — it always reads
> $0.00. A customer who selects liquid handling sees a breakdown whose lines are
> $10 short of its own total. This directly undercuts [PRC-07](#4-business-rules).
> See [Finding 3](./12-findings-and-open-questions.md).

---

## 7. Worked Examples

All figures below are **verified against the pricing engine**.

| # | Shipment | Calculation | Total |
|---|---|---|---|
| 1 | Saudi Arabia → Saudi Arabia · 10 kg · Domestic Standard · home · no extras | 15 + (10 × 0.50) + 8 | **$28.00** |
| 2 | UAE → UAE · 10 kg · Domestic Express · postal office · no extras | 30 + (10 × 1.00) + 3 | **$43.00** |
| 3 | Kuwait → Saudi Arabia · 15 kg · Gulf Standard · home · signature + insurance | 25 + (15 × 1.50) + 7 + 5 + 15 | **$74.50** |
| 4 | Saudi Arabia → Egypt · 12 kg · International Economy · home · insurance *(signature compelled — Egypt)* | 35 + (12 × 2.00) + 8 + 15 + 5 | **$87.00** |
| 5 | Saudi Arabia → Saudi Arabia · 20 kg · Domestic Standard · postal office *(home withdrawn, >17 kg)* | 15 + (20 × 0.50) + 3 | **$28.00** |
| 6 | Iraq → Jordan · 25 kg · International Standard · **home** *(Iraq exception)* · signature compelled (Jordan) | 50 + (25 × 3.00) + 18 + 5 | **$148.00** |
| 7 | Bahrain → Oman · 30 kg · Gulf Standard · postal office · all four extras | 25 + (30 × 1.50) + 2 + 5 + 10 + 15 + 8 | **$110.00** |

**Examples 1 and 5 are worth comparing:** doubling the weight from 10 kg to
20 kg costs nothing extra, because the $5 of additional weight charge is exactly
offset by the $5 saved when home collection is withdrawn. Collection method can
dominate weight in this tariff structure.

**Example 6** exercises three rules at once: the Iraq collection exception, the
Jordan signature mandate, and the International 25 kg ceiling.

> ⚠️ **Do not build test cases from the pricing table in
> `stories/07-pricing-and-rates-stories.md`.** Three of its seven totals are
> arithmetically wrong, and one describes a commercially impossible shipment.
> See [Finding 5](./12-findings-and-open-questions.md). Use the table above.

---

## 8. Boundaries & Edge Cases

| Case | Behaviour |
|---|---|
| Weight below 1 kg | Charged pro-rata. 0.4 kg on Domestic Standard = 15 + 0.20 = $15.20 |
| Weight exactly at the product limit | Priced normally |
| Weight above the product limit | **No price.** Pricing fails rather than estimating |
| Unknown product | **No price.** Reported as not found |
| Origin country not in the tariff | Default collection charge applied ($20 / $8) |
| Zero extras | Carriage + collection only |
| All four extras | +$38.00 |
| Customer submits a different price at commitment | Discarded; platform's figure is stored |

---

## 9. Out of Scope for this Domain

- **Payment and settlement.** No card capture, no invoicing, no collection of
  funds. Committing a shipment creates an order, never a transaction. Revenue is
  calculated but never taken.
- **Refunds and cancellation charges.** Cancellation is unconditional and free —
  see [LIF](./08-shipment-lifecycle-and-portfolio.md).
- **Discounts, promotions, coupons, contract rates.** Every customer sees the
  same tariff.
- **Multi-currency.** USD only.
- **Tax, duty, VAT.** Never calculated or displayed.
- **Fuel or seasonal surcharges.** Not modelled.
- **Price history.** No record of what a tariff was at any past date.

---

## 10. Traceability

| Source | Covers |
|---|---|
| `src/lib/rules/pricing.json` | Ancillary fees and collection tariff — **source of record** |
| `src/lib/rules/service-card.json` | Base and per-kg rates — **source of record** |
| `stories/07-pricing-and-rates-stories.md` | US-060 – US-070 *(worked totals partly unreliable)* |
| `stories/10-security-stories.md` | US-117 (server-side pricing authority) |
| Enforced rules | The rate engine — **source of record for the formula** |

---

## 11. Related Documents

- [05 — Service Catalogue](./05-service-catalogue.md) — base and per-kg tariffs
- [06 — Ancillary Services & Collection](./06-ancillary-services-and-collection.md) — flat fees and collection tariff
- [08 — Shipment Lifecycle](./08-shipment-lifecycle-and-portfolio.md) — when the binding price is struck
- [10 — Security & Data Governance](./10-security-and-data-governance.md) — the anti-manipulation position
