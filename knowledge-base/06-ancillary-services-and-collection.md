# 06 — Ancillary Services & Collection

**Domain prefix:** `ANC` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Defines the optional extras the business sells alongside carriage, the cases
where an extra is **compelled** rather than chosen, and how a parcel gets into
the network in the first place.

## 2. Scope

**In scope:** signature, liquid handling, insurance, professional packing,
collection method and its country tariff, and the two rules that override
customer choice.

**Out of scope:** the product tariff ([SVC](./05-service-catalogue.md)), the
total-price formula ([PRC](./07-pricing-and-quotation.md)).

---

## 3. Key Concepts

### 3.1 Flat fees, not scaled charges

Every ancillary service is a **fixed amount**. None scale with weight, distance,
lane, or value. A $15 insurance fee is $15 on a 0.5 kg domestic parcel and on a
25 kg international one.

### 3.2 Two rules override customer choice

Most extras are freely chosen. Two are not:

| Override | Trigger | Effect |
|---|---|---|
| **Compelled service** | Destination is Jordan or Egypt | Signature is forced on and locked |
| **Withdrawn service** | Weight over 17 kg | Home collection is removed |

In both cases the customer's preference is overruled by policy. In both cases
the platform explains why rather than silently changing the selection.

### 3.3 Collection is priced by origin, not destination

The collection charge is the **only** price component driven by the sender's
country, and it is the largest source of price variation between otherwise
identical shipments. It reflects last-mile network cost at the origin.

---

## 4. The Ancillary Catalogue

| Service | Fee | Availability |
|---|---|---|
| Signature on delivery | **$5.00** | Optional — **compelled for Jordan and Egypt** |
| Liquid contents handling | **$10.00** | Always optional |
| Insurance | **$15.00** | Always optional |
| Professional packing | **$8.00** | Always optional |
| Collection method | see §6 | Optional — **home withdrawn above 17 kg** |

All four checkbox services default to **off**. Collection defaults to **home**.

---

## 5. Business Rules

| ID | Rule | Rationale |
|---|---|---|
| **ANC-01** | Signature, liquid handling, insurance and professional packing are individually selectable, each at a flat fee, each defaulting to off. | — |
| **ANC-02** | **Compelled signature — Jordan and Egypt.** Deliveries to these two destinations must be signed for. The service is forced on, locked against removal, and its $5.00 charged. The customer cannot decline it. | Stated as a regulatory requirement of those destinations. |
| **ANC-03** | **Heavy-parcel collection rule.** Above **17 kg**, home collection is withdrawn and the parcel must be dropped at a postal office. | Manual handling limit for collection crews. |
| **ANC-04** | **The Iraq exception.** A sender in Iraq retains home collection at *any* weight. | Iraq-specific logistics arrangement. |
| **ANC-05** | The collection charge is set by the **origin country** and the chosen method. | Last-mile cost sits at the origin. |
| **ANC-06** | An origin country with no published collection tariff falls back to the default of $20.00 home / $8.00 postal office. | Anticipates market expansion. |
| **ANC-07** | The compelled-signature rule keys on the **destination country only**. The origin is irrelevant. | — |
| **ANC-08** | The heavy-parcel rule keys on the **origin country only** (for the Iraq exception) and the declared weight. The destination is irrelevant. | — |
| **ANC-09** | Where home collection is withdrawn, postal-office drop-off is selected in its place and the reason is explained. | The customer is never left with no valid option. |
| **ANC-10** | Both overrides are re-applied at commitment, so neither can be bypassed. | See [SEC](./10-security-and-data-governance.md). |

---

## 6. Collection Tariff by Origin

| Origin country | Home collection | Postal office | Ratio |
|---|---|---|---|
| Bahrain | $6.00 | $2.00 | 3.0× |
| Kuwait | $7.00 | $2.50 | 2.8× |
| Oman | $7.00 | $2.50 | 2.8× |
| Saudi Arabia | $8.00 | $3.00 | 2.7× |
| Qatar | $8.00 | $3.00 | 2.7× |
| United Arab Emirates | $10.00 | $3.00 | 3.3× |
| Jordan | $12.00 | $4.00 | 3.0× |
| Lebanon | $12.00 | $4.00 | 3.0× |
| Egypt | $15.00 | $5.00 | 3.0× |
| **Iraq** | **$18.00** | **$6.00** | 3.0× |
| *Any unlisted country* | $20.00 | $8.00 | 2.5× |

### 6.1 Commercial reading

- **Collection cost tracks last-mile network maturity.** The Gulf states are
  cheapest ($6–10); the non-Gulf Middle East is 1.5–3× more expensive.
- **Iraq is the costliest origin in the network** at $18 home — three times
  Bahrain. Note the tension with [ANC-04](#5-business-rules): Iraq is granted
  the *only* exemption from the heavy-parcel restriction despite being the most
  expensive place to collect from. See
  [Finding 2.4](./12-findings-and-open-questions.md).
- **Home collection costs consistently ~3× drop-off** across every market. The
  business prices convenience at a stable multiple rather than a flat premium.
- **A default tariff exists for unlisted countries**, which implies the market
  was designed to be extensible even though no expansion journey exists.

---

## 7. The Two Overrides in Detail

### 7.1 Compelled signature — Jordan and Egypt

| Destination | Signature | Customer may change it |
|---|---|---|
| Saudi Arabia, UAE, Kuwait, Bahrain, Qatar, Oman | Optional | Yes |
| **Jordan** | **Forced on** | **No** |
| **Egypt** | **Forced on** | **No** |
| Lebanon, Iraq | Optional | Yes |

The $5.00 is charged automatically and appears in the quote before the customer
reaches the price. Note that **no Gulf destination compels a signature**, despite
Gulf lanes carrying the premium tariff — the mandate is a destination
requirement, not a service-quality feature.

### 7.2 Heavy-parcel collection — the 17 kg threshold

| Origin | Weight | Home collection |
|---|---|---|
| Saudi Arabia | 10 kg | Available |
| Saudi Arabia | **17.0 kg** | **Available** — the threshold is exclusive |
| Saudi Arabia | **17.1 kg** | **Withdrawn** |
| Saudi Arabia | 25 kg | Withdrawn |
| United Arab Emirates | 20 kg | Withdrawn |
| Egypt | 30 kg | Withdrawn |
| **Iraq** | 10 kg | Available |
| **Iraq** | **18 kg** | **Available** — exception |
| **Iraq** | **50 kg** | **Available** — exception |

The threshold sits at 17 kg on every lane, well below every lane ceiling. It is
therefore reached long before a parcel becomes too heavy to ship: a 20 kg
domestic parcel is perfectly sellable, it simply cannot be collected from home.

---

## 8. Boundaries & Edge Cases

| Case | Behaviour |
|---|---|
| Weight exactly 17.0 kg | Home collection **retained** |
| Weight 17.01 kg | Home collection **withdrawn** |
| Weight 17.1 kg, origin Iraq | Home collection **retained** (exception) |
| Weight 50 kg, origin Iraq, Domestic | Home collection retained; $18 charged |
| Destination Jordan, customer unchecks signature | Overruled; $5 charged regardless |
| Destination Jordan **and** weight 20 kg | Both overrides apply together — signature forced, postal office forced |
| Origin Iraq, destination Egypt, 20 kg | Home collection retained **and** signature forced |
| All four extras selected | $5 + $10 + $15 + $8 = **$38** on top of carriage and collection |
| No extras selected | Carriage + collection only |

---

## 9. Out of Scope for this Domain

- **Declared value and insurance claims.** Insurance is a flat $15 with no sum
  insured, no coverage limit, no exclusions, and no claims process. It is a fee,
  not an underwritten policy.
- **Liquid restrictions.** Declaring liquid contents attracts a handling fee. It
  never restricts the route, the product, or the collection method.
- **Collection scheduling.** No date, no time window, no crew assignment. Home
  collection is a priced intent, not a booked appointment.
- **Postal office selection.** No branch list, no locations, no opening hours.
- **Packaging specification.** Professional packing is a purchasable service
  with no stated standard or materials.
- **Additional extras.** No fragile handling, no temperature control, no
  proof-of-delivery photo, no Saturday delivery.

---

## 10. Traceability

| Source | Covers |
|---|---|
| `src/lib/rules/pricing.json` | Ancillary fees and the collection tariff — **source of record** |
| `src/lib/rules/additional-options.json` | The option set and defaults |
| `stories/06-additional-options-stories.md` | US-050 – US-059 |
| `stories/09-business-rules-stories.md` | US-098, US-099 |
| Enforced rules | The options validator and the live rules service |

---

## 11. Related Documents

- [03 — Route Eligibility](./03-route-eligibility-and-restrictions.md) — Iraq's dual role
- [04 — Consignment & Customs](./04-consignment-and-customs.md) — the weight that triggers the collection rule
- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — how these fees enter the total
