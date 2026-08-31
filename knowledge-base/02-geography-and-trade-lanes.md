# 02 — Geography & Trade Lanes

**Domain prefix:** `GEO` · [← Knowledge Base index](./README.md)

> **This is the most commercially significant domain in the platform.** Lane
> classification sets the weight ceiling, selects the product catalogue, and
> determines the tariff. It is also the rule the source documentation most often
> states incorrectly — see [Finding 1](./12-findings-and-open-questions.md).

---

## 1. Purpose

Defines the served market, the single classification flag that drives most
country-specific behaviour, and the rules by which every shipment is assigned to
a commercial trade regime.

## 2. Scope

**In scope:** the country set, Gulf membership, trade lane classification, lane
weight ceilings.

**Out of scope:** prohibited routes (see [ELG](./03-route-eligibility-and-restrictions.md)),
tariffs (see [SVC](./05-service-catalogue.md) and [PRC](./07-pricing-and-quotation.md)).

---

## 3. Reference Data — The Served Market

Ten countries. Each carries exactly one commercial attribute: **is it a Gulf
state?**

| Country | Code | Gulf state |
|---|---|---|
| Saudi Arabia | SA | **Yes** |
| United Arab Emirates | AE | **Yes** |
| Kuwait | KW | **Yes** |
| Bahrain | BH | **Yes** |
| Qatar | QA | **Yes** |
| Oman | OM | **Yes** |
| Egypt | EG | No |
| Jordan | JO | No |
| Lebanon | LB | No |
| Iraq | IQ | No |

Six Gulf states, four non-Gulf. Country names carry Arabic translations in
reference data, but the commercial model is single-market and single-currency.

### 3.1 What the Gulf flag drives

One flag, four separate rules across three domains:

| Rule | Domain |
|---|---|
| Street address is mandatory for Gulf addresses | [ELG-01, ELG-02](./03-route-eligibility-and-restrictions.md) |
| The Gulf → Iraq embargo | [ELG-03](./03-route-eligibility-and-restrictions.md) |
| Customs description mandated on Gulf-inbound traffic | [CON-04](./04-consignment-and-customs.md) |
| Trade lane classification | `GEO-02` below |

---

## 4. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **GEO-01** | Only the ten listed countries may be used as an origin or a destination. | Fixed served market. |
| **GEO-02** | Every shipment is assigned a trade lane **automatically** from the origin and destination countries. The customer never selects it and cannot override it. | Classification determines the tariff, so allowing customer choice would allow tariff selection. |
| **GEO-03** | **Domestic** — origin country equals destination country. Lane ceiling **50 kg**. | Single-market movement; the cheapest and highest-capacity regime. |
| **GEO-04** | **IntraGulf** — origin and destination are *both* Gulf states, and they differ. Lane ceiling **30 kg**. | The regional concession. |
| **GEO-05** | **International** — every other combination. Lane ceiling **25 kg**. | The default, most restrictive regime. |
| **GEO-06** | Reclassification happens whenever either country changes, and the lane ceiling and product catalogue change with it. | A parcel legal on one lane may become illegal on another. |

---

## 5. Trade Lane Classification

```
              ┌─────────────────────────────────────┐
              │  Is origin country = destination?   │
              └────────────┬────────────────────────┘
                     yes   │   no
              ┌────────────┘   └────────────┐
              ▼                             ▼
        ┌───────────┐        ┌──────────────────────────────┐
        │ DOMESTIC  │        │ Are BOTH countries Gulf states?│
        │  50 kg    │        └───────┬──────────────────────┘
        └───────────┘           yes  │  no
                        ┌────────────┘  └──────────────┐
                        ▼                              ▼
                 ┌─────────────┐              ┌────────────────┐
                 │  INTRAGULF  │              │ INTERNATIONAL  │
                 │    30 kg    │              │     25 kg      │
                 └─────────────┘              └────────────────┘
```

### 5.1 The rule that is most often misread

> **IntraGulf requires Gulf membership at BOTH ends.**
>
> A shipment from Egypt into Saudi Arabia is **International** — not IntraGulf.
> It is capped at 25 kg and priced at international tariffs, even though its
> destination is a Gulf state.

**Commercial reading:** the Gulf concession is *reciprocal membership*, not
*destination*. It behaves like a customs-union privilege: it is earned by both
parties being inside the bloc, and inbound traffic from outside the bloc gets no
part of it.

### 5.2 Classification matrix

| Origin | Destination | Lane | Ceiling | Reason |
|---|---|---|---|---|
| Saudi Arabia | Saudi Arabia | Domestic | 50 kg | Same country |
| Kuwait | Kuwait | Domestic | 50 kg | Same country |
| Iraq | Iraq | Domestic | 50 kg | Same country — non-Gulf countries also have a domestic lane |
| Saudi Arabia | UAE | IntraGulf | 30 kg | Both Gulf |
| Bahrain | Oman | IntraGulf | 30 kg | Both Gulf |
| Saudi Arabia | Egypt | International | 25 kg | Gulf → non-Gulf |
| **Egypt** | **Saudi Arabia** | **International** | **25 kg** | **Non-Gulf → Gulf is NOT IntraGulf** |
| Lebanon | Qatar | International | 25 kg | Non-Gulf → Gulf |
| Egypt | Jordan | International | 25 kg | Both non-Gulf |
| Lebanon | Iraq | International | 25 kg | Both non-Gulf |

---

## 6. Commercial Effect of Classification

The same 28 kg parcel, treated three ways:

| Route | Lane | Ceiling | Verdict |
|---|---|---|---|
| Saudi Arabia → Saudi Arabia | Domestic | 50 kg | Accepted. Domestic Standard available. |
| Saudi Arabia → UAE | IntraGulf | 30 kg | Accepted. Gulf Standard only (Gulf Express caps at 20 kg). |
| Egypt → Saudi Arabia | International | 25 kg | **Refused — over the lane ceiling.** |

The lane also selects which products may be sold; the catalogues never overlap.
See [SVC](./05-service-catalogue.md).

---

## 7. Boundaries & Edge Cases

| Case | Lane | Note |
|---|---|---|
| Gulf → same Gulf country | Domestic | Same-country test is applied **first**, so it beats the both-Gulf test. Saudi → Saudi is Domestic, never IntraGulf. |
| Non-Gulf → same non-Gulf country | Domestic | Domestic is not a Gulf-only privilege. |
| Iraq → Gulf state | International | Permitted. Only the reverse direction is embargoed. |
| Gulf → Iraq | *(n/a)* | Refused outright before classification matters — see [ELG-03](./03-route-eligibility-and-restrictions.md). |
| Weight exactly at the ceiling | Accepted | 50.0 / 30.0 / 25.0 kg all pass. The ceiling is inclusive. |

---

## 8. Out of Scope for this Domain

- **Cities and regions.** Geography is modelled at country granularity only.
  No zoning, no remote-area surcharges, no city-pair pricing.
- **Distance.** Not measured and not priced. Bahrain → Qatar and Oman →
  Kuwait cost the same.
- **Transit through third countries.** Not modelled.
- **Market expansion.** The country list is fixed reference data; there is no
  journey for adding a country. Note that pricing carries a *default* collection
  tariff for unlisted countries, implying expansion was anticipated — see
  [PRC](./07-pricing-and-quotation.md).

---

## 9. Traceability

| Source | Covers |
|---|---|
| `src/lib/rules/countries.json` | The served market and the Gulf flag — **source of record** |
| `src/lib/rules/package-card.json` | Lane weight ceilings |
| `stories/03-receiver-information-stories.md` | US-029 classification matrix (correct) |
| `stories/09-business-rules-stories.md` | US-090, US-094 – US-095 |

⚠️ `stories/README.md` and the summary table in `09-business-rules-stories.md`
both state that non-Gulf → Gulf is IntraGulf. **They are wrong.** See
[Finding 1](./12-findings-and-open-questions.md).

---

## 10. Related Documents

- [03 — Route Eligibility & Restrictions](./03-route-eligibility-and-restrictions.md) — what the Gulf flag prohibits
- [04 — Consignment & Customs](./04-consignment-and-customs.md) — lane ceilings applied to weight
- [05 — Service Catalogue](./05-service-catalogue.md) — lane-specific products
- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — lane-specific tariffs
