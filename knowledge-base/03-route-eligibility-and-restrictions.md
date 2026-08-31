# 03 — Route Eligibility & Restrictions

**Domain prefix:** `ELG` · [← Knowledge Base index](./README.md)

---

## 1. Purpose

Defines which routes the business refuses to serve, and the address standards it
imposes on particular geographies. This is the platform's **screening** layer: it
decides whether a shipment may exist at all, before anything is classified,
catalogued, or priced.

## 2. Scope

**In scope:** the prohibited-lane policy, the Gulf street-address requirement,
and the point at which each is applied.

**Out of scope:** lane classification ([GEO](./02-geography-and-trade-lanes.md)),
customs documentation ([CON](./04-consignment-and-customs.md)), goods screening
(not modelled — see §7).

---

## 3. Key Concepts

### 3.1 Two kinds of restriction

| Kind | Nature | Example |
|---|---|---|
| **Prohibition** | The route may not be served at all. Absolute. | Gulf → Iraq |
| **Address standard** | The route may be served, but requires more address detail. | Gulf addresses require a street |

A prohibition kills the shipment. An address standard merely demands more input.

### 3.2 Screening happens twice

Every restriction in this domain is applied **at the point of entry** (so the
customer learns immediately) and **again at commitment** (so it cannot be
bypassed by working around the interface). This dual enforcement is a deliberate
policy, not a redundancy.

---

## 4. Business Rules

| ID | Rule | Applied at |
|---|---|---|
| **ELG-01** | **Gulf street rule — origin.** If the sender's country is a Gulf state, a street address is mandatory. Outside the Gulf it is optional. | Entry + commitment |
| **ELG-02** | **Gulf street rule — destination.** If the receiver's country is a Gulf state, a street address is mandatory. Outside the Gulf it is optional. | Entry + commitment |
| **ELG-03** | **The Iraq embargo.** A shipment from any of the six Gulf states to Iraq is **refused**. It cannot be priced, cannot be sold, and cannot be committed. | Entry + commitment |
| **ELG-04** | The embargo is **directional**. Iraq → any Gulf state is permitted. | — |
| **ELG-05** | The embargo applies only to Gulf origins. Egypt, Jordan and Lebanon may all ship to Iraq. | — |
| **ELG-06** | An embargoed route must be reported with its reason, not as a generic failure. | Entry |
| **ELG-07** | A draft may be *saved* on an embargoed route, but can never be finalised. | See [LIF](./08-shipment-lifecycle-and-portfolio.md) |

---

## 5. The Gulf Street Rule

### 5.1 Policy

> A Gulf address must include a street. A non-Gulf address need not.

**Rationale:** collection and delivery inside the Gulf are address-based, so the
network needs a street to work to. Outside the Gulf the network operates to
city and postal-code level, and demanding a street would reject valid addresses.

The rule is applied **independently at each end** — it is possible for a
shipment to require a street from the sender but not the receiver, or the
reverse.

### 5.2 Matrix

| Country | As origin | As destination |
|---|---|---|
| Saudi Arabia, UAE, Kuwait, Bahrain, Qatar, Oman | **Street required** | **Street required** |
| Egypt, Jordan, Lebanon, Iraq | Optional | Optional |

### 5.3 Worked cases

| Route | Sender street | Receiver street | Verdict |
|---|---|---|---|
| Saudi Arabia → UAE | Given | Given | Accepted |
| Saudi Arabia → UAE | Given | **Blank** | **Refused** — Gulf destination |
| Saudi Arabia → UAE | **Blank** | Given | **Refused** — Gulf origin |
| Egypt → Jordan | Blank | Blank | Accepted — neither end is Gulf |
| Egypt → Qatar | Blank | Given | Accepted — only the Gulf end is constrained |
| Egypt → Qatar | Blank | **Blank** | **Refused** — Gulf destination |

---

## 6. The Iraq Embargo

### 6.1 Policy

> **No shipment may originate in a Gulf state and terminate in Iraq.**

This is the platform's only absolute route prohibition. It is not a surcharge,
not a warning, and not a service limitation — the route is simply not served.

### 6.2 Directionality

The embargo is **one-way**, and this is the detail most easily got wrong.

| From | To | Permitted |
|---|---|---|
| Saudi Arabia | Iraq | **NO** |
| United Arab Emirates | Iraq | **NO** |
| Kuwait | Iraq | **NO** |
| Bahrain | Iraq | **NO** |
| Qatar | Iraq | **NO** |
| Oman | Iraq | **NO** |
| Egypt | Iraq | Yes |
| Jordan | Iraq | Yes |
| Lebanon | Iraq | Yes |
| Iraq | Iraq | Yes *(Domestic)* |
| **Iraq** | **Saudi Arabia** | **Yes** |
| **Iraq** | **any Gulf state** | **Yes** |

### 6.3 Interaction with other rules

Iraq occupies an unusual position in the commercial model. It is the **only**
country that is both embargoed as a destination and privileged as an origin:

| Iraq's role | Treatment |
|---|---|
| As a destination from the Gulf | **Prohibited** ([ELG-03](#4-business-rules)) |
| As a destination from elsewhere | Permitted, ordinary treatment |
| As an origin | Permitted to everywhere |
| As an origin, collection | **Exempt** from the 17 kg heavy-parcel rule ([ANC-04](./06-ancillary-services-and-collection.md)) |
| As an origin, collection cost | The **most expensive** in the network — $18 home / $6 postal |

A business owner reading this should note the tension: the network treats Iraq
as difficult and costly to serve, yet grants it the *only* exemption from the
heavy-parcel collection restriction. See
[Finding 2.4](./12-findings-and-open-questions.md).

---

## 7. Out of Scope for this Domain

- **Goods screening.** No dangerous-goods, restricted-item, or export-control
  checks. Liquid contents attract a handling *fee*, not a restriction — see
  [ANC](./06-ancillary-services-and-collection.md).
- **Denied-party screening.** Recipients are not checked against any list.
- **Value or duty thresholds.** No de minimis rules, no duty calculation.
- **Temporary or seasonal suspensions.** The embargo is the only route rule and
  it is permanent; there is no mechanism for suspending a lane.
- **Service-level restrictions by route.** Beyond lane classification, no route
  restricts individual products.

---

## 8. Traceability

| Source | Covers |
|---|---|
| `stories/02-sender-information-stories.md` | US-014 (origin street rule) |
| `stories/03-receiver-information-stories.md` | US-024 (destination street rule), US-025 (embargo) |
| `stories/09-business-rules-stories.md` | US-091, US-092 |
| Enforced rules | The shipment validator's sender and receiver checks — **source of record** |

**Note on message language:** the source stories specify the embargo message in
Arabic in two places and in English elsewhere. The delivered behaviour is
English. See [Finding 8](./12-findings-and-open-questions.md).

---

## 9. Related Documents

- [02 — Geography & Trade Lanes](./02-geography-and-trade-lanes.md) — the Gulf flag that drives these rules
- [04 — Consignment & Customs](./04-consignment-and-customs.md) — the other Gulf-flag rule
- [06 — Ancillary Services & Collection](./06-ancillary-services-and-collection.md) — the Iraq collection exception
- [08 — Shipment Lifecycle](./08-shipment-lifecycle-and-portfolio.md) — when screening is applied
