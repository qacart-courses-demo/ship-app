# Findings & Open Questions

[← Knowledge Base index](./README.md)

Two kinds of item are recorded here:

- **§1 Findings** — places where the source documentation contradicts itself or
  the platform's actual behaviour. These are **requirements defects**. Each is a
  live risk of building, or testing, the wrong thing.
- **§2 Open questions** — decisions that work exactly as specified, but which a
  product owner should consciously ratify because they carry commercial
  consequence.

---

## 1. Findings

### Finding 1 — Trade lane classification is documented three different ways
**Severity: high** · Affects [GEO](./02-geography-and-trade-lanes.md)

`stories/README.md` and the summary table in `09-business-rules-stories.md` both
state:

> *"IntraGulf | Both Gulf **OR Non-Gulf to Gulf**"*

and `03-receiver-information-stories.md` carries a test case asserting
**Egypt → Qatar = IntraGulf**.

The detailed matrices in US-029 and US-094 state the opposite, and the platform
agrees with them: **only both-ends-Gulf qualifies. Non-Gulf → Gulf is
International.**

**Consequence.** Egypt → Saudi Arabia is capped at **25 kg**, not 30 kg, and is
priced at international tariffs ($35–50 base) rather than regional ($25–45).
Anyone following the summary tables would build the wrong weight ceiling *and*
the wrong tariff for an entire class of traffic.

**Recommendation.** Correct the two summary tables and the Egypt → Qatar test
case. This is the first thing to fix — it is wrong in the two documents a
newcomer reads first.

---

### Finding 2 — Tracking numbers are issued to drafts
**Severity: medium** · Affects [LIF-06](./08-shipment-lifecycle-and-portfolio.md)

US-083 states tracking numbers are *"generated on finalize"* and *"not assigned
to drafts"*. US-070 states the portfolio shows the text *"Draft"* in place of a
number.

In practice **every shipment is issued its `TR#########` the moment it is first
saved**, drafts included.

**Consequence.** An uncommitted quotation carries what appears to be a live
tracking reference. A customer could reasonably believe a draft has been booked.

**Recommendation.** Decide which is intended — issue at commitment, or issue at
creation and stop presenting it as a tracking number until finalised — and align
the documentation to it.

---

### Finding 3 — The liquid-handling fee is invisible in the breakdown
**Severity: medium** · Affects [PRC-07](./07-pricing-and-quotation.md)

The $10.00 liquid-handling fee is correctly included in the **total**, but there
is no liquid line in the stored cost breakdown — it always reads $0.00.

**Consequence.** A customer who selects liquid handling sees an itemised
breakdown whose lines sum to $10.00 less than its own stated total. This
directly undercuts the entitlement to a line-by-line breakdown (PRC-07) and the
itemisation promised in US-060 and US-076. It is the kind of discrepancy that
generates support contacts and undermines the platform's transparency claim.

**Recommendation.** Carry the liquid fee through to the stored breakdown as its
own line.

---

### Finding 4 — A delivery estimate is promised but never recorded
**Severity: medium** · Affects [LIF](./08-shipment-lifecycle-and-portfolio.md)

US-078 requires an estimated delivery date to be calculated at finalisation, and
US-076 lists it as content of the order detail view. Transit days exist per
product, and the order has somewhere to hold the date — but nothing ever
populates it.

**Consequence.** The customer is never given a delivery expectation on their
committed order. Transit days are advertised while shopping and then disappear
at the point they would matter most.

**Recommendation.** Either record the estimate at finalisation as specified, or
withdraw the requirement and stop listing it as order content.

---

### Finding 5 — The published pricing examples are arithmetically unreliable
**Severity: medium (high for testers)** · Affects [PRC](./07-pricing-and-quotation.md)

Of the seven worked totals in `07-pricing-and-rates-stories.md`, **three do not
reconcile** against the formula stated in the same document:

| Scenario | Documented | Formula gives |
|---|---|---|
| International Economy · 20 kg · Egypt · postal · all options | $113.00 | **$118.00** |
| "Forced signature (Jordan)" · Gulf Standard · 10 kg | $52.00 | **$57.00** |
| International Standard · 25 kg · Lebanon · postal · all options | $163.00 | **$167.00** |

The Jordan row is also **commercially impossible**: with Jordan at one end the
lane cannot be IntraGulf, so *Gulf Standard* is not on sale at all.

The remaining four rows are correct.

**Consequence.** Test cases built from this table will raise false defects, and
the wasted investigation lands on a real pricing engine that is behaving
correctly.

**Recommendation.** Do not use that table. Verified worked examples are in
[Pricing §7](./07-pricing-and-quotation.md#7-worked-examples). Correct or
withdraw the source table.

---

### Finding 6 — Stated data standards exceed what is applied
**Severity: low–medium** · Affects [ACC](./01-accounts-and-identity.md)

| Standard | Documented in | Actually applied |
|---|---|---|
| Names: letters, spaces, hyphens and apostrophes only; `John123` and `User@Name` explicitly rejected | US-011, US-021, US-100, US-116 | **Only a 2-character minimum.** `John123` is accepted |
| Postal code: **3–10** characters | US-016, US-027, US-102, US-116 | **Only the 3-character minimum.** No upper bound |

**Consequence.** Four separate stories document acceptance criteria with no
corresponding control. A tester writing from the stories will report defects; a
tester writing from behaviour will miss them.

**Recommendation.** Decide whether these standards are real. If they are, apply
them; if not, remove them from the stories rather than leaving documented
criteria unenforced.

---

### Finding 7 — Duplicate story identifiers
**Severity: low**

`US-070` labels two unrelated requirements: *Rate Validation on Finalize*
(file 07) and *View All Shipments* (file 08).

**Consequence.** Traceability by story ID is ambiguous — a test case citing
US-070 cannot be resolved to a single requirement.

**Recommendation.** Renumber one of them.

---

### Finding 8 — Rule messages are specified in two languages
**Severity: low** · Affects [ELG](./03-route-eligibility-and-restrictions.md)

US-092 and US-093 specify Arabic message text for the Iraq embargo and the
customs description mandate. US-025 and the delivered behaviour use English.
Country reference data carries Arabic names throughout.

**Consequence.** The intended customer-facing language for rule violations is
unresolved. Any test asserting on exact message text is guessing.

**Recommendation.** Settle the language policy. If the platform is bilingual,
say so and specify both; if not, remove the Arabic strings from the stories.

---

## 2. Open Questions for the Product Owner

These are **working as specified**. Each is a commercial choice worth ratifying
consciously rather than inheriting by default.

### 2.1 Should non-Gulf → Gulf really be International?

Egypt → Saudi Arabia pays $35–50 base and is capped at 25 kg. Saudi Arabia →
UAE pays $25–45 and is allowed 30 kg. That is a material tariff and capacity
difference on arguably comparable regional traffic.

The model is defensible — it treats the Gulf concession as reciprocal bloc
membership rather than a destination benefit — but it should be a deliberate
position, not an accident. It is also, per [Finding 1](#finding-1--trade-lane-classification-is-documented-three-different-ways),
the rule the documentation most often contradicts, which suggests the intent was
never firmly settled.

### 2.2 Should volume really be free?

Dimensions gate acceptance (each side ≤ 200 cm) but have **no effect on price**.
A 200 × 200 × 200 cm parcel weighing 1 kg is charged as 1 kg.

Every real carrier charges volumetric weight. If this model were used
commercially, this is a live revenue exposure — the largest single one in the
tariff. Confirm whether it is a simplification or an intended position.

### 2.3 Should cancellation really be free and unlimited?

A finalised shipment can be cancelled at any time, by anyone who owns it, with
no window, no fee, and no approval. Combined with the absence of payment, this
means **"finalised" carries no financial obligation whatsoever**.

Confirm whether commitment is intended to be commercially binding. If it is, a
cancellation policy is missing.

### 2.4 Why does Iraq — the most expensive origin — get the collection exemption?

The 17 kg heavy-parcel rule withdraws home collection across the whole network
**except Iraq**, which keeps it at any weight up to 50 kg.

Yet Iraq is also the costliest origin to collect from ($18 home, three times
Bahrain's $6), and the only destination subject to an embargo. The network
otherwise treats Iraq as difficult and expensive to serve.

If the exemption reflects a genuine local logistics arrangement, record the
rationale. As it stands the rule reads as an anomaly.

### 2.5 Why is a signature compelled for Jordan and Egypt but no Gulf state?

The mandate applies to two non-Gulf destinations and to none of the six Gulf
states — despite Gulf lanes carrying the premium tariff.

If the driver is regulatory, record which regulation. If it is a service-quality
decision, the omission of the premium lanes needs explaining.

### 2.6 Should drafts store a customer-supplied price at all?

A saved draft retains whatever indicative figure the customer's device computed.
It is corrected at finalisation, so it is harmless as a *billing* matter — but
it means a stored draft price is not an authoritative quotation and must never
be presented to a customer as a firm price.

Confirm that no journey does so, and consider storing no price on drafts at all.

### 2.7 Is a 30-day session appropriate for a shipping account?

Sessions last 30 days and are not silently extended. The account holds a full
postal identity and the customer's shipment history. Confirm the duration is
proportionate, particularly given there is no multi-factor authentication and no
account-recovery journey.

### 2.8 Is the absence of data retention and erasure acceptable?

No retention period, no export, no account deletion. The platform holds full
postal identities for customers across ten Middle Eastern markets. Worth
checking against privacy expectations in those markets.

---

## 3. Summary

| # | Finding | Severity | Domain |
|---|---|---|---|
| 1 | Trade lane classification documented three ways | **High** | GEO |
| 2 | Tracking numbers issued to drafts | Medium | LIF |
| 3 | Liquid fee missing from the breakdown | Medium | PRC |
| 4 | Delivery estimate promised, never recorded | Medium | LIF |
| 5 | Published pricing examples unreliable | Medium | PRC |
| 6 | Stated data standards not applied | Low–Med | ACC |
| 7 | Duplicate story identifier | Low | — |
| 8 | Rule messages in two languages | Low | ELG |

**Fix Finding 1 first.** It changes both the price and the weight ceiling on an
entire class of traffic, and it is wrong in the two documents a newcomer reads
first.

---

## 4. Traceability

All findings were established by comparing the published `stories/*.md`
specifications against the rules the platform enforces — the shipment validator,
the rate engine, the rules configuration, and the lifecycle journeys — as at
**28 August 2026**.
