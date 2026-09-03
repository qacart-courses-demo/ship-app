# 13 — Backend & API Reference

**Technical annex** · [← Knowledge Base index](./README.md)

> Unlike documents 01–12, which are deliberately business-only, this is a
> **technical reference**. It documents every HTTP endpoint — request body,
> response shape, status codes — and the database behind them, including when
> each table is written.
>
> Verified against the repository as at **28 August 2026**. Where an endpoint
> behaves differently from the published stories, the behaviour documented here
> is what the code actually does.

---

## Contents

- [1. Conventions](#1-conventions)
- [2. Authentication & session](#2-authentication--session)
- [3. Endpoint index](#3-endpoint-index)
- [4. Auth endpoints](#4-auth-endpoints)
- [5. Rules endpoints](#5-rules-endpoints)
- [6. Rates endpoint](#6-rates-endpoint)
- [7. Shipment endpoints](#7-shipment-endpoints)
- [8. AI endpoints](#8-ai-endpoints)
- [9. Payload shapes — nested vs flat](#9-payload-shapes--nested-vs-flat)
- [10. Error catalogue](#10-error-catalogue)
- [11. Database schema](#11-database-schema)
- [12. Table write map — when each table is updated](#12-table-write-map--when-each-table-is-updated)
- [13. Row lifecycle](#13-row-lifecycle)
- [14. Seed data & test accounts](#14-seed-data--test-accounts)
- [15. Environment & operational commands](#15-environment--operational-commands)
- [16. Backend gaps & inconsistencies](#16-backend-gaps--inconsistencies)

---

## 1. Conventions

| Item | Value |
|---|---|
| Base path | `/api` |
| Local base URL | `http://localhost:5173` (dev) |
| Request content type | `application/json` |
| Response content type | `application/json` |
| Framework | SvelteKit route handlers (`+server.ts`) |
| Data access | Prisma → SQLite (`prisma/dev.db`) |
| Currency | USD, 2 decimal places |
| Weight | kilograms · **Dimensions** centimetres |

### 1.1 Two error shapes exist

This matters when writing assertions — **the shape depends on how the error was
raised**.

| Raised by | Shape | Used for |
|---|---|---|
| Route handlers (`json(...)`) | `{ "error": "..." }` | Almost everything |
| The auth guard (`requireUser`) | `{ "message": "Unauthorized" }` | **Every 401 except `GET /api/auth/me`** |

```jsonc
// 400 from a handler
{ "error": "Service not found" }

// 400 with field-level detail
{ "error": "Validation failed",
  "validationErrors": { "weight": "Weight must be greater than 0 kg" } }

// 401 from requireUser — note the different key
{ "message": "Unauthorized" }

// 401 from GET /api/auth/me — the exception
{ "error": "Unauthorized" }
```

### 1.2 Response envelopes are not uniform

Also assertion-relevant. Three different envelopes are in use:

| Endpoint | Envelope |
|---|---|
| `GET /api/shipments/[id]` | `{ "shipment": {...} }` |
| `POST /api/shipments`, `PUT /api/shipments/[id]` | the shipment object **bare**, no wrapper |
| `POST .../draft`, `.../finalize` | `{ "success": true, "message": "...", "shipment": {...} }` |

See [§16](#16-backend-gaps--inconsistencies).

---

## 2. Authentication & Session

| Property | Value |
|---|---|
| Mechanism | JWT in an HTTP-only cookie |
| Cookie name | **`auth_session`** |
| Signing | HS256, key from `JWT_SECRET` (falls back to `fallback-secret-change-in-production`) |
| Payload | `{ userId, email, iat, exp }` |
| Expiry | 30 days (`30d`) |
| Cookie `maxAge` | 2,592,000 s |
| `httpOnly` | `true` |
| `secure` | `true` only when `NODE_ENV=production` |
| `sameSite` | `lax` |
| `path` | `/` |
| Password hashing | bcrypt, 10 salt rounds |

**Resolution flow.** A SvelteKit `handle` hook runs once per request, reads the
cookie, verifies the JWT, loads the user from the database, and puts it on
`event.locals.user` (or `null`). Route handlers call `requireUser(event)`, which
returns the user or throws a 401. The user object never includes the password.

**Page-level protection** is separate: the root layout server load redirects
unauthenticated visitors to `/login` (303) for any path other than `/login` and
`/register`, and redirects authenticated visitors away from those two.

### 2.1 Which endpoints require authentication

| Auth required | Endpoints |
|---|---|
| **No** | `POST /api/auth/register`, `/login`, `/logout` · **all 5 `/api/rules/*`** · **`POST /api/rates`** · `GET /api/agent/health` |
| **Yes** | `GET /api/auth/me` · all `/api/shipments*` · `POST /api/agent/chat` · `POST /api/assistant/ask` · `POST /api/assistant/search` |

> **Note:** the rules and rates endpoints are deliberately public. They expose
> only published tariffs and policy, and keeping them open lets the form price a
> shipment before sign-in. See [SEC §6](./10-security-and-data-governance.md).

---

## 3. Endpoint Index

**22 endpoints** across 5 groups.

| # | Method | Path | Auth | Purpose |
|---|---|---|---|---|
| 1 | `POST` | `/api/auth/register` | — | Create an account, sign in |
| 2 | `POST` | `/api/auth/login` | — | Sign in |
| 3 | `POST` | `/api/auth/logout` | — | Clear the session cookie |
| 4 | `GET` | `/api/auth/me` | ✅ | Current user |
| 5 | `POST` | `/api/rules/sender` | — | Sender card rules |
| 6 | `POST` | `/api/rules/receiver` | — | Receiver card rules + route screening |
| 7 | `POST` | `/api/rules/package` | — | Package rules + lane + weight ceiling |
| 8 | `POST` | `/api/rules/service` | — | Products for a lane, filtered by weight |
| 9 | `POST` | `/api/rules/additional-options` | — | Options rules + the two overrides |
| 10 | `POST` | `/api/rates` | — | Price a basket |
| 11 | `GET` | `/api/shipments` | ✅ | List, filter, sort, page |
| 12 | `POST` | `/api/shipments` | ✅ | Create a draft (flat payload) |
| 13 | `GET` | `/api/shipments/[id]` | ✅ | One shipment |
| 14 | `PUT` | `/api/shipments/[id]` | ✅ | Update a draft |
| 15 | `DELETE` | `/api/shipments/[id]` | ✅ | Delete / cancel |
| 16 | `POST` | `/api/shipments/draft` | ✅ | Save a draft (nested payload) |
| 17 | `POST` | `/api/shipments/finalize` | ✅ | Create **and** finalise in one call |
| 18 | `POST` | `/api/shipments/[id]/finalize` | ✅ | Finalise an existing draft |
| 19 | `POST` | `/api/agent/chat` | ✅ | Shipping assistant |
| 20 | `GET` | `/api/agent/health` | — | AI configuration smoke check |
| 21 | `POST` | `/api/assistant/ask` | ✅ | RAG answer with citations |
| 22 | `POST` | `/api/assistant/search` | ✅ | Retrieval only, no chat model |

---

## 4. Auth Endpoints

### 4.1 `POST /api/auth/register`

Creates an account **and signs the user in** (sets the cookie).

**Request**

```json
{
  "email": "ahmad@example.com",
  "password": "Test@1234",
  "fullName": "Ahmad Khalil",
  "phone": "0791234567",
  "country": "Jordan",
  "city": "Amman",
  "street": "King Abdullah II Street",
  "postalCode": "11110"
}
```

**All eight fields are mandatory** — including `street`, regardless of country.
A missing field returns `400 "All fields are required"` before any other check.

**Validation order** — the first failure wins:

| # | Check | Failure |
|---|---|---|
| 1 | All 8 fields present | `400 All fields are required` |
| 2 | `email` matches `^[^\s@]+@[^\s@]+\.[^\s@]+$` | `400 Invalid email format` |
| 3 | `password.length >= 6` | `400 Password must be at least 6 characters` |
| 4 | Personal details against `sender-card.json` | `400` with that rule's message |
| 5 | Email not already registered | `409 Email is already registered` |

> ⚠️ **Step 4 is character-length based, not digit based.** Registration
> validates `phone` as a **string of 10–15 characters**, and `street` (if
> present) as ≥5 characters. The shipment validator instead counts **digits ≥10
> with no upper bound**. `+966 50 123 4567` (16 chars) is rejected at
> registration but accepted on a shipment. See [§16](#16-backend-gaps--inconsistencies).

**Applied field rules** (from `src/lib/rules/sender-card.json`):

| Field | Min | Max |
|---|---|---|
| `fullName` | 2 | — |
| `phone` | 10 | **15** |
| `city` | 2 | — |
| `street` | 5 *(only if non-empty)* | — |
| `postalCode` | 3 | **10** |

**`201` response** — sets `Set-Cookie: auth_session=…`

```json
{
  "message": "Registered successfully",
  "user": {
    "id": 1, "email": "ahmad@example.com", "fullName": "Ahmad Khalil",
    "phone": "0791234567", "country": "Jordan", "city": "Amman",
    "street": "King Abdullah II Street", "postalCode": "11110",
    "createdAt": "2026-08-28T10:00:00.000Z",
    "updatedAt": "2026-08-28T10:00:00.000Z"
  }
}
```

**Status codes:** `201` · `400` · `409` · `500`

**Notes:** email is lower-cased before storage and lookup. The password is never
returned.

---

### 4.2 `POST /api/auth/login`

**Request**

```json
{ "email": "ksa@qacart.com", "password": "Test@1234" }
```

**`200` response** — sets the cookie; body identical in shape to register, with
`"message": "Logged in successfully"`.

**Status codes**

| Code | Condition | Body |
|---|---|---|
| `200` | Success | `{ message, user }` |
| `400` | Missing email or password | `{ "error": "Email and password are required" }` |
| `401` | **Unknown email OR wrong password** | `{ "error": "Invalid email or password" }` |
| `500` | Unhandled | `{ "error": "Login failed" }` |

Both 401 cases return the **identical** message — deliberate, to prevent account
enumeration ([SEC-07](./10-security-and-data-governance.md)).

---

### 4.3 `POST /api/auth/logout`

No request body. No authentication required — it simply clears the cookie.

```json
{ "message": "Logged out successfully" }
```

**Status codes:** `200` only.

---

### 4.4 `GET /api/auth/me`

**`200`**

```json
{ "user": { "id": 1, "email": "...", "fullName": "...", "phone": "...",
            "country": "...", "city": "...", "street": "...", "postalCode": "...",
            "createdAt": "...", "updatedAt": "..." } }
```

**`401`** — `{ "error": "Unauthorized" }` ← note: `error`, not `message`. This is
the only 401 in the API using that key.

---

## 5. Rules Endpoints

All five are `POST` (they take context in the body), all are **public**, and all
return card configuration with context-sensitive rules already applied. This is
how the form learns what is required without embedding business logic.

### 5.1 `POST /api/rules/sender`

**Request** — `{ "from": { "country": "Saudi Arabia" } }`

**`200`** — the sender card config, with:
- `fields.senderCountry.options` populated from the 10 countries
- `fields.senderStreet.required` set to **true for Gulf origins**, false otherwise

```jsonc
{
  "cardName": "sender",
  "title": "Sender Information",
  "enabled": true,
  "fields": {
    "senderName":  { "type": "text", "label": "Full Name", "required": true,
                     "validation": { "required": true, "minLength": 2,
                                     "errorMessage": "Name must be at least 2 characters" },
                     "placeholder": "Enter the sender's full name" },
    "senderPhone": { "type": "text", "label": "Phone Number", "required": true,
                     "validation": { "required": true, "minLength": 10, "maxLength": 15,
                                     "errorMessage": "Phone number must be between 10-15 digits" } },
    "senderCountry": { "type": "select", "label": "Country", "required": true,
                       "options": [ { "value": "Saudi Arabia", "label": "Saudi Arabia" },
                                    { "value": "United Arab Emirates", "label": "United Arab Emirates" } ] },
    "senderCity":   { "...": "minLength 2" },
    "senderStreet": { "required": true, "validation": { "required": true, "minLength": 5 } },
    "senderPostalCode": { "...": "minLength 3, maxLength 10" }
  }
}
```

**Status codes:** `200` · `500`. An absent or unknown `from.country` is not an
error — `senderStreet.required` simply resolves to `false`.

---

### 5.2 `POST /api/rules/receiver`

**Request**

```json
{ "from": { "country": "Saudi Arabia" }, "to": { "country": "Iraq" } }
```

**`200`** — receiver card config plus **route screening**:

```jsonc
{
  "cardName": "receiver",
  "title": "Receiver Information",
  "enabled": true,
  "fields": { "receiverCountry": { "options": [ /* 10 countries */ ] },
              "receiverStreet": { "required": false } },
  "validationErrors": {
    "receiverCountry": "Shipping from Gulf countries to Iraq is not currently available"
  },
  "context": { "senderCountry": "Saudi Arabia", "receiverCountry": "Iraq" }
}
```

`validationErrors` is **`{}` on a permitted route** and carries the
`receiverCountry` key only when a Gulf origin is paired with Iraq
([ELG-03](./03-route-eligibility-and-restrictions.md)).

`fields.receiverStreet.required` is true only for Gulf destinations.

**Status codes:** `200` · `500`

---

### 5.3 `POST /api/rules/package`

**Request** — both countries are **required** here.

```json
{ "from": { "country": "Egypt" }, "to": { "country": "Saudi Arabia" } }
```

**`200`**

```jsonc
{
  "cardName": "package",
  "title": "Package Information",
  "enabled": true,
  "shipmentType": "International",     // ← the derived trade lane
  "maxWeight": 25,
  "maxDimension": 200,
  "fields": {
    "weight": { "validation": { "min": 0.1, "max": 25,
                "errorMessage": "Weight must be between 0.1 and 25 kg" } },
    "length": { "validation": { "min": 1, "max": 200 } },
    "width":  { "validation": { "min": 1, "max": 200 } },
    "height": { "validation": { "min": 1, "max": 200 } },
    "itemDescription": {
      "required": true,               // ← non-Gulf → Gulf
      "visible":  true,
      "validation": { "required": true, "minLength": 5, "maxLength": 200 }
    }
  },
  "context": { "senderCountry": "Egypt", "receiverCountry": "Saudi Arabia" }
}
```

`itemDescription.required` and `.visible` are both `true` **only** when the
origin is non-Gulf and the destination is Gulf ([CON-04](./04-consignment-and-customs.md)).

**Status codes**

| Code | Condition |
|---|---|
| `200` | Success |
| `400` | `{ "error": "Sender and receiver countries are required" }` |
| `400` | `{ "error": "Invalid shipment type" }` |
| `500` | Unhandled |

---

### 5.4 `POST /api/rules/service`

**Request** — takes the **lane**, not the countries.

```json
{ "shipmentType": "IntraGulf", "package": { "weight": 25 } }
```

**`200`** — products for that lane, already filtered to those that can carry the
weight.

```json
{
  "cardName": "service",
  "title": "Service Information",
  "enabled": true,
  "shipmentType": "IntraGulf",
  "services": [
    { "id": "gulf_standard", "name": "Gulf Standard",
      "description": "Standard Gulf shipping (4-5 business days)",
      "maxWeight": 30, "basePrice": 25, "pricePerKg": 1.5, "deliveryDays": 5 }
  ],
  "context": { "weight": 25 }
}
```

At 25 kg, `gulf_express` (limit 20 kg) has been withdrawn.

**Weight handling:** if `package.weight` is absent or unparseable, **no filter is
applied** and all products for the lane are returned, with `context.weight: null`.

**Status codes**

| Code | Condition |
|---|---|
| `200` | Success — note an empty `services: []` is still a `200` |
| `400` | `{ "error": "shipmentType is required" }` |
| `400` | `{ "error": "Invalid shipment type" }` — not one of the three |
| `404` | `{ "error": "No services found for this shipment type" }` |
| `500` | Unhandled |

---

### 5.5 `POST /api/rules/additional-options`

**Request**

```json
{ "from": { "country": "Saudi Arabia" },
  "to":   { "country": "Jordan" },
  "package": { "weight": 20 } }
```

**`200`** — both overrides applied:

```json
{
  "cardName": "additionalOptions",
  "title": "Additional Options",
  "enabled": true,
  "fields": {
    "signatureRequired": { "type": "checkbox", "label": "Signature Required",
                           "checked": true, "disabled": true },
    "containsLiquid":    { "checked": false, "disabled": false },
    "insurance":         { "label": "Insurance ($15.00)", "checked": false, "disabled": false },
    "packaging":         { "label": "Professional Packaging ($8.00)", "checked": false, "disabled": false },
    "pickupMethod": {
      "type": "radio",
      "options": [ { "value": "home", "label": "Home Pickup" },
                   { "value": "postal_office", "label": "Drop Off at Postal Office" } ],
      "allowedValues": ["postal_office"],
      "defaultValue": "postal_office",
      "disabledValues": ["home"]
    }
  },
  "context": { "senderCountry": "Saudi Arabia", "receiverCountry": "Jordan", "weight": 20 }
}
```

**Override logic**

| Condition | Effect |
|---|---|
| `to.country` is `Jordan` or `Egypt` | `signatureRequired.checked = true`, `.disabled = true` |
| `weight > 17` **and** `from.country !== "Iraq"` | `allowedValues: ["postal_office"]`, `defaultValue: "postal_office"`, `disabledValues: ["home"]` |
| Otherwise | `allowedValues: ["home","postal_office"]`, `defaultValue: "home"`, `disabledValues: []` |

Missing `package.weight` is treated as `0`.

**Status codes:** `200` · `500`

---

## 6. Rates Endpoint

### `POST /api/rates`

Public. Delegates to the same rate engine used at finalisation.

**Request**

```json
{
  "serviceId": "international_economy",
  "weight": 12,
  "senderCountry": "Saudi Arabia",
  "receiverCountry": "Egypt",
  "pickupMethod": "home",
  "signatureRequired": true,
  "containsLiquid": false,
  "insurance": true,
  "packaging": false
}
```

| Field | Required | Notes |
|---|---|---|
| `serviceId` | ✅ | e.g. `domestic_standard`, `gulf_express` |
| `weight` | ✅ | Number. **`0` fails the required check** (falsy) |
| `senderCountry` | ✅ | Drives the collection charge |
| `receiverCountry` | ✅ | Used only to report the lane back |
| `pickupMethod` | ✅ | `home` \| `postal_office` |
| `signatureRequired`, `containsLiquid`, `insurance`, `packaging` | — | Coerced to boolean; default `false` |

**`200`**

```json
{
  "totalPrice": 87,
  "breakdown": {
    "baseCost": 67,
    "signatureCost": 5,
    "insuranceCost": 15,
    "packagingCost": 0,
    "liquidCost": 0
  },
  "context": {
    "serviceName": "International Economy",
    "shipmentType": "International",
    "weight": 12,
    "senderCountry": "Saudi Arabia",
    "receiverCountry": "Egypt",
    "pickupMethod": "home"
  }
}
```

> ⚠️ **`breakdown.baseCost` is not the service base price.** It is
> `basePrice + (weight × pricePerKg) + pickupFee` — carriage *and* collection
> combined. In the example: `35 + (12 × 2) + 8 = 67`. There is **no separate
> pickup-fee line** anywhere in the response, so a client cannot display
> collection as its own item without recomputing it.

**Status codes**

| Code | Condition | Body |
|---|---|---|
| `200` | Success | as above |
| `400` | A required field is missing or falsy | `{ "error": "All required fields must be filled" }` |
| `400` | Weight exceeds the product's limit | `{ "error": "Weight 40kg exceeds service maximum of 25kg" }` |
| `404` | Unknown `serviceId` | `{ "error": "Service not found" }` |
| `500` | Unhandled | `{ "error": "Failed to calculate price" }` |

**No business rules are applied here** — this endpoint prices whatever basket it
is given. It will happily price a Gulf → Iraq shipment, or one over the lane
ceiling, as long as the product's own carrying limit is respected. Route and
lane rules are enforced only at finalisation.

---

## 7. Shipment Endpoints

### 7.1 The `Shipment` response object

Returned by every shipment endpoint. The database is flat; the API is nested.

```json
{
  "id": 12,
  "trackingNumber": "TR482910375",
  "status": "finalized",
  "from": { "name": "Khalid Al-Otaibi", "phone": "0551234567",
            "country": "Saudi Arabia", "city": "Riyadh",
            "street": "King Fahd Road", "postalCode": "12211" },
  "to":   { "name": "Sultan Al-Harbi", "phone": "0559876543",
            "country": "Saudi Arabia", "city": "Jeddah",
            "street": "Prince Sultan Street", "postalCode": "21442" },
  "package": { "weight": 5, "length": 30, "width": 20, "height": 15,
               "description": "" },
  "service": { "type": "domestic_standard", "shipmentType": "Domestic",
               "pickupMethod": "home" },
  "options": { "signature": false, "liquid": false,
               "insurance": false, "packaging": false },
  "rate": { "base": 25.5, "total": 25.5, "signature": 0,
            "insurance": 0, "packaging": 0, "liquid": 0 },
  "createdAt": "2026-08-28T10:00:00.000Z",
  "updatedAt": "2026-08-28T10:00:00.000Z"
}
```

| Field | Values |
|---|---|
| `status` | `"draft"` \| `"finalized"` |
| `service.shipmentType` | `"Domestic"` \| `"IntraGulf"` \| `"International"` |
| `service.pickupMethod` | `"home"` \| `"postal_office"` |
| `rate.base` | Carriage + weight + **collection**, as in `/api/rates` |
| `rate.liquid` | **Always `0`** — hardcoded; the liquid fee is in `total` but never itemised. See [Finding 3](./12-findings-and-open-questions.md) |

---

### 7.2 `GET /api/shipments`

**Query parameters**

| Param | Values | Default |
|---|---|---|
| `status` | `all` \| `draft` \| `finalized` | none (no filter) |
| `shipmentType` | `all` \| `Domestic` \| `IntraGulf` \| `International` | none |
| `sortBy` | `createdAt` \| `totalCost` \| `status` | `createdAt` |
| `sortOrder` | `asc` \| `desc` | `desc` |
| `page` | integer ≥ 1 | `1` |
| `limit` | integer | `10` |

`all` is treated as "no filter". Results are always scoped to the signed-in
user's `userId`.

**Example** — `GET /api/shipments?status=draft&shipmentType=IntraGulf&sortBy=totalCost&sortOrder=asc&page=1&limit=10`

**`200`**

```json
{ "shipments": [ /* Shipment objects */ ],
  "total": 23, "page": 1, "limit": 10, "totalPages": 3 }
```

**Status codes:** `200` · `401` · `500`

---

### 7.3 `POST /api/shipments`

Creates a **draft**. Takes a **flat** payload — unlike `/draft` and `/finalize`,
which take nested payloads. See [§9](#9-payload-shapes--nested-vs-flat).

**Request**

```json
{
  "senderName": "Khalid Al-Otaibi", "senderPhone": "0551234567",
  "senderCountry": "Saudi Arabia", "senderCity": "Riyadh",
  "senderStreet": "King Fahd Road", "senderPostalCode": "12211",
  "receiverName": "Sultan Al-Harbi", "receiverPhone": "0559876543",
  "receiverCountry": "Saudi Arabia", "receiverCity": "Jeddah",
  "receiverStreet": "Prince Sultan Street", "receiverPostalCode": "21442",
  "weight": 5, "length": 30, "width": 20, "height": 15,
  "itemDescription": "",
  "shipmentType": "Domestic", "serviceType": "domestic_standard",
  "pickupMethod": "home",
  "signatureRequired": false, "containsLiquid": false,
  "insurance": false, "packaging": false,
  "baseCost": 25.5, "totalCost": 25.5,
  "insuranceCost": 0, "signatureCost": 0, "packagingCost": 0
}
```

**`201`** — the `Shipment` object **bare** (no wrapper), with `status: "draft"`
and a tracking number already issued.

> ⚠️ **No validation and no re-pricing.** The cost fields are stored exactly as
> supplied. `shipmentType` defaults to `"Domestic"` if omitted.

**Status codes:** `201` · `400` · `401`

---

### 7.4 `GET /api/shipments/[id]`

**`200`** — `{ "shipment": { ... } }`

**Status codes**

| Code | Condition |
|---|---|
| `200` | Found and owned |
| `400` | `id` is not a number |
| `401` | Not signed in |
| `404` | Not found **or owned by someone else** — indistinguishable by design ([SEC-02](./10-security-and-data-governance.md)) |
| `500` | Unhandled |

---

### 7.5 `PUT /api/shipments/[id]`

Updates a draft. **Finalised shipments are immutable.**

**Request** — nested payload plus an optional `rates` block.

```json
{
  "from": { "name": "...", "phone": "...", "country": "...",
            "city": "...", "street": "...", "postalCode": "..." },
  "to":   { "name": "...", "phone": "...", "country": "...",
            "city": "...", "street": "...", "postalCode": "..." },
  "package": { "weight": 8, "length": 30, "width": 20, "height": 15,
               "description": "Electronics" },
  "service": { "type": "domestic_standard", "pickupMethod": "home",
               "shipmentType": "Domestic" },
  "additional": { "signature": false, "liquid": false,
                  "insurance": true, "packaging": false },
  "rates": { "base": 27, "signature": 0, "insurance": 15,
             "packaging": 0, "total": 42 }
}
```

**`200`** — the updated `Shipment` object **bare** (no wrapper).

> ⚠️ **Client-supplied rates are stored verbatim; nothing is recalculated.**
> This is safe only because the draft is re-priced at finalisation
> ([PRC-06](./07-pricing-and-quotation.md)) — but it means a stored draft price
> is not authoritative. See [§16](#16-backend-gaps--inconsistencies).

**Status codes**

| Code | Condition | Body |
|---|---|---|
| `200` | Updated | the shipment |
| `400` | Invalid id | `{ "error": "Invalid shipment ID" }` |
| `400` | **Already finalised** | `{ "error": "Only drafts can be edited" }` |
| `401` | Not signed in | |
| `404` | Not found or not owned | `{ "error": "Shipment not found" }` |

---

### 7.6 `DELETE /api/shipments/[id]`

Deletes a draft or cancels a finalised shipment. **Both are permitted** — the
only difference is the message.

**`200`**

```json
{ "success": true, "message": "Shipment deleted successfully" }
```
```json
{ "success": true, "message": "Shipment cancelled successfully" }
```

**Status codes:** `200` · `400` · `401` · `404` · `500`

---

### 7.7 `POST /api/shipments/draft`

Saves a work-in-progress shipment. **Business rules are suspended**
([LIF-01](./08-shipment-lifecycle-and-portfolio.md)) — only type checking runs.

**Request** — nested, same shape as `PUT` above.

**Draft validation** — the only checks performed:

| Field | Check |
|---|---|
| `weight`, `length`, `width`, `height` | If present, must be a valid number ≥ 0 |

Everything else — missing countries, an embargoed route, an over-ceiling weight
— is accepted.

**`201`**

```json
{ "success": true, "message": "Draft saved successfully",
  "shipment": { /* status: "draft" */ } }
```

**Status codes**

| Code | Condition | Body |
|---|---|---|
| `201` | Saved | as above |
| `400` | A dimension or weight is not a number | `{ "error": "Invalid data format", "validationErrors": { "weight": "Weight must be a valid number" } }` |
| `401` | Not signed in | |
| `500` | Unhandled | `{ "error": "Failed to save draft" }` |

---

### 7.8 `POST /api/shipments/finalize`

Creates **and** finalises in one call. **Every business rule is applied, and the
price is recalculated server-side.**

**Request** — nested, same shape as `PUT`. Any `rates` block is **ignored**.

**Processing order**

1. `requireUser` → 401 if absent
2. Map nested → flat; derive `shipmentType` if not supplied
3. `validateCompleteShipment` — all rules → **400** with `validationErrors`
4. `calculateRateFromFormData` — server-side pricing → **400** on failure
5. **INSERT** the shipment as a draft (tracking number issued)
6. **UPDATE** it to `status: "finalized"`, `isDraft: false`

**`201`**

```json
{
  "success": true,
  "message": "Shipment finalized successfully",
  "shipment": { "status": "finalized", "trackingNumber": "TR482910375", "...": "..." },
  "rateBreakdown": { "baseCost": 67, "signatureCost": 5, "insuranceCost": 15,
                     "packagingCost": 0, "liquidCost": 0 }
}
```

**`400` — validation failed**

```json
{
  "error": "Validation failed",
  "validationErrors": {
    "receiverCountry": "Shipping from Gulf countries to Iraq is not currently available",
    "weight": "Weight cannot exceed 25 kg for International shipments",
    "itemDescription": "Item description is required (minimum 5 characters) when shipping from outside the Gulf into a Gulf country",
    "pickupMethod": "Home pickup is not available for packages over 17 kg. Please choose drop off at a postal office",
    "signatureRequired": "Signature is required when shipping to Jordan"
  }
}
```

**`400` — pricing failed**

```json
{ "error": "Failed to calculate cost",
  "details": "Weight 40kg exceeds service maximum of 25kg" }
```

**Status codes:** `201` · `400` · `401`

---

### 7.9 `POST /api/shipments/[id]/finalize`

Finalises an **existing** draft. No request body — every value is read from the
stored row.

**Processing order**

1. Load the shipment, scoped to the user → 404 if absent
2. Reject if `status !== "draft"` → **400 "Shipment is already finalized"**
3. Rebuild the flat form data from the stored row
4. `validateCompleteShipment` → **400** with `validationErrors`
5. Recalculate the rate → **400** on failure
6. **UPDATE** the row with the recalculated rate
7. **UPDATE** again to `status: "finalized"`

**`200`** — note **200**, not 201, unlike `/api/shipments/finalize`.

```json
{ "success": true, "message": "Shipment finalized successfully",
  "shipment": { "...": "..." },
  "rateBreakdown": { "...": "..." } }
```

**`400` — a draft that cannot be finalised**

```json
{ "error": "Validation failed",
  "validationErrors": { "weight": "Weight cannot exceed 25 kg for International shipments" },
  "message": "This draft cannot be finalized because it contains data errors" }
```

**Status codes:** `200` · `400` · `401` · `404` · `500`

---

## 8. AI Endpoints

All AI endpoints return **`503`** when `OPENROUTER_API_KEY` is unset:

```json
{ "error": "OPENROUTER_API_KEY is not set. Add your own key to .env — get one at https://openrouter.ai/keys" }
```

### 8.1 `POST /api/agent/chat`

**Request**

```json
{
  "message": "How much to send 12kg from Saudi Arabia to Egypt?",
  "history": [
    { "role": "user", "content": "hello" },
    { "role": "assistant", "content": "Hi — how can I help?" }
  ],
  "formContext": { "receiver": { "name": "", "country": "" } }
}
```

| Field | Required | Constraints |
|---|---|---|
| `message` | ✅ | Non-empty string, **max 4000 characters** |
| `history` | — | Array of `{role: "user"\|"assistant", content: string}`; **last 10 kept**, malformed turns dropped |
| `formContext` | — | Client-supplied display data. **Carries no identity and no pricing authority** ([AIA-15](./09-ai-assistant.md)) |

**`200`**

```json
{
  "reply": "**Total:** $87.00\n- Base: $35.00\n- Weight: 12kg × $2.00 = $24.00",
  "toolCalls": [
    { "name": "quote_price",
      "args": { "serviceId": "international_economy", "weight": 12,
                "senderCountry": "Saudi Arabia", "receiverCountry": "Egypt" },
      "result": "{\"totalPrice\":87,...}" }
  ],
  "proposal": null,
  "model": "openai/gpt-5.6-terra",
  "latencyMs": 1843
}
```

`proposal` is non-null only when the agent called `propose_form_values`:

```json
{ "proposal": { "values": { "receiverName": "Sara Al-Zoubi",
                            "receiverCountry": "Jordan" },
                "violations": { "signatureRequired": "Signature is required when shipping to Jordan" } } }
```

**Agent tools** — `userId` is closed over server-side and is never a tool
parameter:

| Tool | Backed by |
|---|---|
| `search_shipments`, `get_shipment` | Shipment repository, scoped to the user |
| `create_draft_shipment` | **Writes to the `Shipment` table** |
| `quote_price` | The live rate engine |
| `check_rules` | The live validator |
| `list_services`, `list_countries` | `src/lib/rules/*.json` |
| `search_policy_docs` | `DocChunk` retrieval |
| `read_form`, `propose_form_values` | The supplied `formContext` |

**Status codes**

| Code | Condition |
|---|---|
| `200` | Answered |
| `400` | `message` missing/empty, or over 4000 characters |
| `401` | Not signed in |
| `503` | No API key |
| `500` | Agent failure |

The ReAct loop is bounded at **12 steps** (`recursionLimit`). If the model
returns no text after tool calls, a fallback message naming the tools used is
returned rather than an empty string.

---

### 8.2 `GET /api/agent/health`

**Public.** Never calls OpenRouter, so it is free to poll.

```json
{
  "ok": false,
  "apiKeyConfigured": true,
  "model": "openai/gpt-5.6-terra",
  "embeddingModel": "openai/text-embedding-3-small",
  "indexedChunks": 0,
  "hints": ["Run `npm run ingest` to build the documentation index"]
}
```

`ok` is `true` only when `apiKeyConfigured && indexedChunks > 0`.

**Status codes:** `200` always — including when misconfigured.

---

### 8.3 `POST /api/assistant/ask`

RAG answer over the indexed documentation.

**Request** — `{ "question": "Why is home pickup sometimes unavailable?", "k": 4 }`

`k` is clamped to **1–10**, default **4**. A non-integer `k` falls back to 4.

**`200`**

```json
{
  "answer": "Home pickup is withdrawn above 17 kg [1], except when the sender is in Iraq [2].",
  "sources": [
    { "n": 1, "source": "stories/06-additional-options-stories.md",
      "heading": "US-058: Home Pickup Weight Restriction", "score": 0.8412 },
    { "n": 2, "source": "stories/09-business-rules-stories.md",
      "heading": "US-098: Home Pickup Weight Restriction", "score": 0.8107 }
  ],
  "model": "openai/gpt-5.6-terra",
  "latencyMs": 1204
}
```

**When the index is empty** — still `200`, with a setup hint and no model call:

```json
{ "answer": "There is no indexed documentation to answer from. Run `npm run ingest` to build the index.",
  "sources": [], "model": "", "latencyMs": 3 }
```

**Status codes:** `200` · `400` (`question` missing) · `401` · `503` · `500`

---

### 8.4 `POST /api/assistant/search`

**Retrieval only — no chat model is called.** Deterministic for a given index,
which makes it the endpoint to assert retrieval quality against.

**Request**

```json
{ "query": "shipping from Gulf countries to Iraq", "k": 3, "minScore": 0.5 }
```

| Field | Required | Notes |
|---|---|---|
| `query` | ✅ | Non-empty string |
| `k` | — | Integer, clamped 1–10, default 4 |
| `minScore` | — | Number, default `0`. Cosine similarity floor |

**`200`**

```json
{
  "query": "shipping from Gulf countries to Iraq",
  "k": 3,
  "minScore": 0.5,
  "indexedChunks": 214,
  "results": [
    { "id": 87, "source": "stories/03-receiver-information-stories.md",
      "heading": "US-025: Block Gulf to Iraq Shipments",
      "content": "…", "score": 0.8934 }
  ]
}
```

**Ranking:** cosine similarity between the query embedding and each stored
chunk vector, computed in JavaScript (SQLite has no vector type). Chunks are
**cached in memory** after the first request — **restart the server after
re-running ingest**, or the new index will not be picked up.

**Status codes:** `200` · `400` · `401` · `503` · `500`

---

## 9. Payload Shapes — Nested vs Flat

**The single most common source of 400s.** Three shipment-writing endpoints take
a **nested** payload; one takes a **flat** one.

| Endpoint | Payload |
|---|---|
| `POST /api/shipments` | **Flat** — `senderName`, `weight`, `baseCost`, … |
| `POST /api/shipments/draft` | **Nested** — `from`/`to`/`package`/`service`/`additional` |
| `POST /api/shipments/finalize` | **Nested** |
| `PUT /api/shipments/[id]` | **Nested** |

### 9.1 Nested → flat field mapping

| Nested path | Flat field | Default if absent |
|---|---|---|
| `from.name` / `.phone` / `.country` / `.city` / `.street` / `.postalCode` | `senderName` … `senderPostalCode` | `""` |
| `to.name` / `.phone` / `.country` / `.city` / `.street` / `.postalCode` | `receiverName` … `receiverPostalCode` | `""` |
| `package.weight` / `.length` / `.width` / `.height` | same names | `0` |
| `package.description` | **`itemDescription`** | `""` |
| `service.type` | **`serviceType`** | `""` |
| `service.pickupMethod` | `pickupMethod` | `"home"` |
| `service.shipmentType` | `shipmentType` | **derived from the two countries** |
| `additional.signature` | **`signatureRequired`** | `false` |
| `additional.liquid` | **`containsLiquid`** | `false` |
| `additional.insurance` | `insurance` | `false` |
| `additional.packaging` | `packaging` | `false` |

**Renames to watch:** `package.description → itemDescription`,
`service.type → serviceType`, `additional.signature → signatureRequired`,
`additional.liquid → containsLiquid`.

**A missing field never errors at the mapping stage** — it becomes `""`, `0` or
`false`, and then fails validation with a message about the *flat* field name.
A payload sent in the wrong shape therefore produces a wall of "required"
errors rather than a shape error.

### 9.2 Rate field naming — three vocabularies

| Context | Field names |
|---|---|
| `POST /api/shipments` request | `baseCost`, `insuranceCost`, `signatureCost`, `packagingCost`, `totalCost` |
| `PUT` / `draft` request (`rates` block) | `base`, `insurance`, `signature`, `packaging`, `total` |
| `Shipment` response (`rate`) | `base`, `total`, `signature`, `insurance`, `packaging`, `liquid` |
| `/api/rates` + `rateBreakdown` response | `baseCost`, `signatureCost`, `insuranceCost`, `packagingCost`, `liquidCost` |

---

## 10. Error Catalogue

### 10.1 By status code

| Code | Meaning | Where |
|---|---|---|
| `200` | Success | Most GETs, PUT, DELETE, `[id]/finalize` |
| `201` | Created | register, `POST /api/shipments`, `/draft`, `/finalize` |
| `400` | Bad request or validation failure | Widely |
| `401` | Not authenticated | Protected endpoints |
| `404` | Not found — **or not owned** | `/api/shipments/[id]*`, unknown `serviceId`, unknown lane |
| `409` | Conflict — email already registered | register only |
| `500` | Unhandled server error | Widely |
| `503` | AI not configured | AI endpoints only |

**There is no `403`.** Authorisation failures deliberately surface as `404`.

### 10.2 Validation error keys returned by `validateCompleteShipment`

Every key that can appear in `validationErrors`:

| Key | Rule |
|---|---|
| `senderName` | Min 2 characters |
| `senderPhone` | Required; ≥10 digits |
| `senderCountry` | Required |
| `senderCity` | Min 2 characters |
| `senderPostalCode` | Min 3 characters |
| `senderStreet` | Required for Gulf origins |
| `receiverName` | Min 2 characters |
| `receiverPhone` | Required; ≥10 digits |
| `receiverCountry` | Required — **also carries the Gulf → Iraq embargo message** |
| `receiverCity` | Min 2 characters |
| `receiverPostalCode` | Min 3 characters |
| `receiverStreet` | Required for Gulf destinations |
| `weight` | >0 and ≤ lane ceiling |
| `length` / `width` / `height` | >0 and ≤200 cm |
| `itemDescription` | Min 5 characters on non-Gulf → Gulf |
| `signatureRequired` | Must be true for Jordan / Egypt |
| `pickupMethod` | Required; `home` rejected above 17 kg unless origin is Iraq |
| `serviceType` | Required |
| `shipmentType` | Required |

Errors are **merged into one flat object** — one message per field. Where two
rules target the same field (e.g. `receiverCountry` required *and* embargoed),
the later check overwrites the earlier.

---

## 11. Database Schema

**Engine:** SQLite, single file at `prisma/dev.db` (`DATABASE_URL="file:./dev.db"`).
No database server, no migrations directory — the schema is applied with
`prisma db push`.

**Three tables.**

```
┌──────────────────┐
│      User        │
│  id (PK)         │
│  email (UNIQUE)  │
└────────┬─────────┘
         │ 1
         │
         │ N        onDelete: Cascade
┌────────▼──────────────────┐        ┌────────────────────┐
│        Shipment           │        │     DocChunk       │
│  id (PK)                  │        │  id (PK)           │
│  trackingNumber (UNIQUE)  │        │  source            │
│  userId (FK → User.id)    │        │  heading           │
└───────────────────────────┘        │  content           │
                                     │  embedding (JSON)  │
      no relation ─────────────────► └────────────────────┘
```

### 11.1 `User`

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | Int | **PK**, autoincrement | |
| `email` | String | **UNIQUE**, indexed | Stored **lower-cased** |
| `password` | String | | bcrypt hash, 10 rounds. **Never returned by any endpoint** |
| `fullName` | String | required | |
| `phone` | String | required | |
| `country` | String | required | Becomes the shipment origin |
| `city` | String | required | |
| `street` | String | required | Mandatory at registration for **all** countries |
| `postalCode` | String | required | |
| `createdAt` | DateTime | default `now()` | |
| `updatedAt` | DateTime | `@updatedAt` | Auto-set on every UPDATE |

**Relations:** `shipments Shipment[]` — deleting a user cascades to all their
shipments.

### 11.2 `Shipment`

**44 columns**, flat by design.

| Group | Columns | Type | Notes |
|---|---|---|---|
| Identity | `id` | Int | **PK**, autoincrement |
| | `trackingNumber` | String | **UNIQUE**, indexed. `TR` + 9 digits |
| | `userId` | Int | **FK → User.id**, indexed, `onDelete: Cascade` |
| Sender | `senderName`, `senderStreet`, `senderCity`, `senderPostalCode`, `senderCountry`, `senderPhone` | String | All required |
| Receiver | `receiverName`, `receiverStreet`, `receiverCity`, `receiverPostalCode`, `receiverCountry`, `receiverPhone` | String | All required — **including `receiverStreet`**, even on non-Gulf lanes where the business rule says it is optional |
| Package | `weight`, `length`, `width`, `height` | Float | kg / cm |
| | `contentDescription` | String | default `""`. Maps to `itemDescription` |
| Service | `shipmentType` | String | default `"Domestic"` |
| | `serviceType` | String | required. e.g. `gulf_standard` |
| | `pickupMethod` | String | default `"home"` |
| Options | `signatureRequired`, `containsLiquid`, `insurance`, `packaging` | Boolean | default `false` |
| Pricing | `price` | Float | required. **Always written equal to `totalCost`** |
| | `baseCost`, `insuranceCost`, `signatureCost`, `packagingCost`, `totalCost` | Float | default `0` |
| Status | `isDraft` | Boolean | default `false` |
| | `status` | String | **schema default `"Pending"`** — but see below, indexed |
| Timestamps | `createdAt` | DateTime | default `now()`, indexed |
| | `updatedAt` | DateTime | `@updatedAt` |
| Delivery | `estimatedDelivery`, `actualDelivery` | DateTime? | **Nullable and never written** |

**Indexes:** `trackingNumber`, `status`, `createdAt`, `userId`.

**Columns that never hold what the schema implies:**

| Column | Schema says | Application writes |
|---|---|---|
| `status` | default `"Pending"` | Only `"draft"` or `"finalized"`. The default is unreachable through the API |
| `isDraft` | default `false` | `true` on create, `false` on finalise — so the default is also unreachable |
| `estimatedDelivery` | Nullable date | **Never written.** [Finding 4](./12-findings-and-open-questions.md) |
| `actualDelivery` | Nullable date | **Never written** — no delivery lifecycle exists |
| `price` | Independent column | Always a duplicate of `totalCost` |

**There is no `liquidCost` column.** The $10 liquid fee is included in
`totalCost` but has nowhere to be itemised — the root cause of
[Finding 3](./12-findings-and-open-questions.md).

### 11.3 `DocChunk`

Holds the RAG index. No relation to the other two tables.

| Column | Type | Notes |
|---|---|---|
| `id` | Int | **PK**, autoincrement |
| `source` | String | Indexed. e.g. `stories/09-business-rules-stories.md` |
| `heading` | String | Nearest markdown heading, used for citations |
| `content` | String | The embedded chunk text, also returned as a source |
| `embedding` | String | **A JSON array of floats.** SQLite has no vector type, so similarity is computed in JavaScript |
| `createdAt` | DateTime | default `now()` |

**Chunking:** 900 characters with 120 overlap, split on markdown section
boundaries first. Chunks under 40 characters are dropped.

**Sources indexed:** `stories/*.md` (README excluded) and `src/lib/rules/*.json`
rendered to prose. The project `README.md` is **deliberately not indexed** — it
documents endpoints and prices that no longer exist and would produce
confidently wrong answers.

---

## 12. Table Write Map — When Each Table Is Updated

### 12.1 `User`

| Trigger | Operation | Notes |
|---|---|---|
| `POST /api/auth/register` | **INSERT** | The only write path exposed by the API |
| `npm run seed` / `npm run setup` | **DELETE ALL → INSERT × 5** | See [§14](#14-seed-data--test-accounts) |
| `userRepository.update()` | UPDATE | **No endpoint calls this.** Dead code — no profile-edit journey exists |
| `userRepository.delete()` | DELETE | **No endpoint calls this.** Would cascade to shipments |

**Never written by:** login, logout, `/me`, or any shipment operation. A user
row is written once at registration and then only read.

`updatedAt` therefore always equals `createdAt` in practice.

### 12.2 `Shipment`

| Trigger | Operation | Row state after |
|---|---|---|
| `POST /api/shipments` | **INSERT** | `status: "draft"`, `isDraft: true`, tracking number issued, client-supplied costs |
| `POST /api/shipments/draft` | **INSERT** | Same; costs from the `rates` block or `0` |
| `POST /api/shipments/finalize` | **INSERT then UPDATE** | Inserted as draft, then flipped to `finalized`. **Two writes, one request** |
| `POST /api/shipments/[id]/finalize` | **UPDATE then UPDATE** | Rate corrected, then flipped to `finalized`. **Two writes** |
| `PUT /api/shipments/[id]` | **UPDATE** | Drafts only. Costs stored verbatim from the request |
| `DELETE /api/shipments/[id]` | **DELETE** | Permanent. Both states allowed |
| Agent tool `create_draft_shipment` | **INSERT** | The only AI-initiated write in the system |
| `User` row deleted | **CASCADE DELETE** | All that user's shipments |
| `npm run seed` | **DELETE ALL → INSERT × 6** | Runs *before* the user wipe |

**`updatedAt` is refreshed on every UPDATE** — so it advances on draft edits and
on both finalisation paths, but never on reads.

**Fields written only at INSERT and never changed afterwards:**
`trackingNumber`, `userId`, `createdAt`.

**Fields written by `update()` but not by `create()`:** none — the two write the
same column set, except that `create()` also sets `trackingNumber`, `status`,
`isDraft` and `userId`.

> **Consequence worth noting:** because `update()` does not touch `status` or
> `isDraft`, and `create()` always sets them to draft, **a shipment can only ever
> move draft → finalized**, never back. The transition is one-way by
> construction, not by an explicit guard.

### 12.3 `DocChunk`

| Trigger | Operation | Notes |
|---|---|---|
| `npm run ingest` | **DELETE ALL → INSERT MANY** | Full rebuild every time. Never incremental |
| `POST /api/assistant/search` | READ | Via the in-memory cache |
| `POST /api/assistant/ask` | READ | Retrieval before the model call |
| Agent tool `search_policy_docs` | READ | |
| `GET /api/agent/health` | READ (`count`) | |

**Never written by any HTTP endpoint.** The table is populated exclusively by
the offline ingest script, which requires `OPENROUTER_API_KEY` (it must call the
embedding model) and exits with code 1 without one.

> ⚠️ **In-memory cache.** Chunks are loaded once per server process and cached.
> After re-running ingest, **restart the server** or the retriever will keep
> serving the old index. `resetRetrieverCache()` exists but no endpoint calls it.

### 12.4 Write summary

| Table | INSERT | UPDATE | DELETE |
|---|---|---|---|
| `User` | register, seed | *(no endpoint)* | seed, cascade |
| `Shipment` | 4 endpoints + 1 agent tool + seed | 3 endpoints | 1 endpoint, cascade, seed |
| `DocChunk` | ingest only | never | ingest only |

---

## 13. Row Lifecycle

### 13.1 A `Shipment` row

```
  POST /api/shipments          ─┐
  POST /api/shipments/draft    ─┤
  agent create_draft_shipment  ─┘
             │
             ▼  INSERT
  ┌──────────────────────────────────────┐
  │ status: "draft"    isDraft: true     │
  │ trackingNumber: "TR…"  ← issued now  │
  │ costs: as supplied by the client     │
  │ estimatedDelivery: NULL              │
  └───────┬───────────────────┬──────────┘
          │ PUT               │ POST /api/shipments/[id]/finalize
          │ UPDATE            │
          │ (drafts only)     │  UPDATE ×2: recalculated rate,
          ▼                   │             then status flip
    still a draft             ▼
                    ┌──────────────────────────────────────┐
                    │ status: "finalized"  isDraft: false  │
                    │ costs: server-recalculated           │
                    │ IMMUTABLE — PUT now returns 400      │
                    └───────┬──────────────────────────────┘
                            │ DELETE
                            ▼
                          removed


  POST /api/shipments/finalize
             │
             ▼  INSERT (draft) → UPDATE (finalized), in one request
       finalised directly
```

### 13.2 Observable state at each stage

| Stage | `status` | `isDraft` | `trackingNumber` | Costs |
|---|---|---|---|---|
| After any create | `draft` | `true` | **already issued** | Client-supplied |
| After `PUT` | `draft` | `true` | unchanged | Client-supplied |
| After finalise | `finalized` | `false` | unchanged | **Server-recalculated** |

**Note:** the tracking number exists from the first INSERT, contradicting
[LIF-06](./08-shipment-lifecycle-and-portfolio.md) as documented. See
[Finding 2](./12-findings-and-open-questions.md).

---

## 14. Seed Data & Test Accounts

`npm run seed` (or `npm run setup`) wipes **all** shipments then **all** users,
and recreates:

### 14.1 Five users — password `Test@1234` for all

| Email | Name | Country | City |
|---|---|---|---|
| `jor@qacart.com` | Ahmad Khalil | Jordan | Amman |
| `ksa@qacart.com` | Khalid Al-Otaibi | Saudi Arabia | Riyadh |
| `uae@qacart.com` | Mohammed Al-Mansouri | United Arab Emirates | Dubai |
| `kwt@qacart.com` | Fahad Al-Ajmi | Kuwait | Kuwait City |
| `egy@qacart.com` | Omar Hassan | Egypt | Cairo |

The five origins are chosen to exercise the rule set: two Gulf, one Gulf with the
highest collection tariff (UAE), and two non-Gulf — one of which (Jordan) also
triggers the compelled-signature rule as a *destination*.

### 14.2 Six shipments

**5 finalised, 1 draft**, spread across Domestic, IntraGulf and International.
Tracking numbers are randomly generated at seed time, so **do not hard-code
them** in tests — query by `userId` or filter instead.

Seeded rows write `status` directly as `"draft"` / `"finalized"`, matching the
application's own values.

---

## 15. Environment & Operational Commands

### 15.1 Environment variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | ✅ | `file:./dev.db` | SQLite file location |
| `JWT_SECRET` | ⚠️ | `fallback-secret-change-in-production` | **Falls back silently** — sessions are forgeable if unset |
| `OPENROUTER_API_KEY` | For AI only | — | Without it, AI endpoints return `503`; everything else works |
| `OPENROUTER_MODEL` | — | `openai/gpt-5.6-terra` | Must be tool-capable |
| `OPENROUTER_EMBEDDING_MODEL` | — | `openai/text-embedding-3-small` | Used by ingest and by every retrieval query |
| `NODE_ENV` | — | — | `production` enables the `secure` cookie flag |

> The `.env.example` warns against `google/gemini-3.5-flash-lite` — it returns
> empty replies after tool calls. Note that `llm.ts` still names it as its
> in-code `DEFAULT_MODEL`, so an unset `OPENROUTER_MODEL` selects the model the
> template advises against.

**Chat temperature is fixed at 0** so the same question yields the same answer as
far as the model allows — the app exists to be tested.

### 15.2 Commands

| Command | Effect |
|---|---|
| `npm run setup` | `prisma generate` → `db push` → `db seed`. **Wipes and reseeds** |
| `npm run seed` | Reseed only. **Wipes users and shipments** |
| `npm run reset` | Delete the SQLite file entirely, then `setup` |
| `npm run ingest` | Rebuild the `DocChunk` index. **Requires an API key**; costs a fraction of a cent |
| `npm run dev` | Dev server (default `http://localhost:5173`) |
| `npm run build` / `npm start` | Production build and run |
| `npm run check` | Type-check |

**There is no test script and no test suite in the repository** — expected, since
the application is the system under test for a testing course.

---

## 16. Backend Gaps & Inconsistencies

Verified behaviours that will surprise a client author or a test author. These
supplement the business-level [Findings](./12-findings-and-open-questions.md).

| # | Issue | Impact |
|---|---|---|
| **B1** | **`PUT /api/shipments/[id]` stores client-supplied rates without recalculating.** | A draft can hold any price. Safe only because finalisation re-prices — but a UI reading the stored value shows an unverified figure. |
| **B2** | **`POST /api/shipments` performs no validation at all** and stores client costs verbatim. | The weakest write path. It bypasses even the draft-level type checks that `/draft` applies. |
| **B3** | **Two 401 body shapes.** `requireUser` yields `{message}`; `GET /api/auth/me` yields `{error}`. | Any generic error handler must read both keys. |
| **B4** | **Three response envelopes** — bare object, `{shipment}`, `{success, message, shipment}`. | Client code cannot use one unwrapping path. |
| **B5** | **`POST /api/shipments/finalize` returns `201`; `POST /api/shipments/[id]/finalize` returns `200`.** | Same logical operation, different code. |
| **B6** | **`breakdown.baseCost` silently includes the collection fee.** No pickup-fee line exists anywhere. | A client cannot itemise collection without recomputing it from `pricing.json`. |
| **B7** | **`rate.liquid` is hardcoded to `0`** and there is no `liquidCost` column. | The breakdown under-reports by $10 whenever liquid handling is selected. → [Finding 3](./12-findings-and-open-questions.md) |
| **B8** | **Registration validates `phone` by string length (10–15) and `postalCode` by length (3–10); the shipment validator counts digits (≥10) with no maximum.** | The same value can pass one and fail the other. A 16-character international number is rejected at registration only. |
| **B9** | **Registration requires `street` for every country**, though the Gulf street rule makes it optional outside the Gulf. | Non-Gulf users cannot register without a street. |
| **B10** | **`receiverStreet` is a non-nullable column** even though the business rule makes it optional off-Gulf. | Stored as `""`, never `NULL`. |
| **B11** | **Tracking numbers are issued at INSERT**, including for drafts. | → [Finding 2](./12-findings-and-open-questions.md) |
| **B12** | **`estimatedDelivery` and `actualDelivery` are never written.** | → [Finding 4](./12-findings-and-open-questions.md) |
| **B13** | **`price` duplicates `totalCost`** on every write. | Redundant column; the two can never diverge. |
| **B14** | **`status` schema default is `"Pending"`**, a value the application never writes or recognises. | A directly-inserted row would be invisible to both the `draft` and `finalized` filters. |
| **B15** | **`POST /api/rates` applies no business rules** — it will price an embargoed route or an over-ceiling parcel. | A quote is not a permission. Only finalisation screens. |
| **B16** | **Tracking numbers are generated as `'TR' + Math.random().toString().slice(2,11)`.** | Not collision-proof; uniqueness rests on the database constraint, and a collision surfaces as an unhandled `500`, not a retry. |
| **B17** | **`JWT_SECRET` falls back to a hardcoded string** with no warning. | An unset secret in production yields forgeable sessions. |
| **B18** | **The retriever caches chunks in memory for the process lifetime.** | Re-running ingest has no effect until restart. |
| **B19** | **`userRepository.update()` and `.delete()` are unreachable** — no endpoint exposes them. | No profile-edit or account-closure journey exists. |
| **B20** | **`GET /api/agent/health` always returns `200`**, even when `ok: false`. | Health must be asserted on the body, not the status code. |

---

## 17. Traceability

| Area | Source of record |
|---|---|
| Endpoints | `src/routes/api/**/+server.ts` |
| Auth & session | `src/lib/server/auth.ts`, `src/hooks.server.ts`, `src/lib/server/guard.ts` |
| Payload mapping | `src/lib/server/shipment-payload.ts` |
| Business rules | `src/lib/server/validators/shipment-validator.ts` |
| Pricing | `src/lib/server/services/rate-calculator.ts` |
| Rule configuration | `src/lib/rules/*.json` |
| Persistence | `src/lib/server/repositories/*.ts` |
| Schema | `prisma/schema.prisma` |
| Seed | `prisma/seed.ts` |
| RAG index | `scripts/ingest.ts`, `src/lib/server/ai/retriever.ts` |
| Agent | `src/lib/server/ai/agent.ts`, `tools.ts`, `llm.ts`, `rag.ts` |

---

## 18. Related Documents

- [11 — Business Rules Register](./11-business-rules-register.md) — what `validateCompleteShipment` enforces
- [07 — Pricing & Quotation](./07-pricing-and-quotation.md) — the formula behind `/api/rates`
- [08 — Shipment Lifecycle](./08-shipment-lifecycle-and-portfolio.md) — the business meaning of the state machine in §13
- [10 — Security & Data Governance](./10-security-and-data-governance.md) — the commitments §2 implements
- [12 — Findings & Open Questions](./12-findings-and-open-questions.md) — the business-level defects behind B7, B11, B12
