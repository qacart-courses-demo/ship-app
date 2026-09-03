# 14 — Frontend & UI Reference

**Technical annex** · [← Knowledge Base index](./README.md)

> Unlike documents 01–12, which are deliberately business-only, this is a
> **technical reference**. It documents every page and URL the customer can
> reach, every section, form, table, modal and control on it, how to locate each
> one, when it appears, and the logic that governs it.
>
> Verified against the repository and against a live run at
> `http://localhost:3000` as at **28 August 2026**. Where the interface behaves
> differently from the published rules, the behaviour documented here is what the
> application actually does; the divergences are collected in §12.
>
> Companion to [13 — Backend & API Reference](./13-backend-and-api-reference.md):
> that document ends at the HTTP boundary, this one begins there.

---

## Contents

- [1. Conventions](#1-conventions)
- [2. Route map](#2-route-map)
- [3. Locator doctrine](#3-locator-doctrine)
- [4. Persistent chrome](#4-persistent-chrome)
- [5. Authentication pages](#5-authentication-pages)
- [6. The shipment composer](#6-the-shipment-composer)
- [7. Form engine — gating, rules calls, validation, submission](#7-form-engine--gating-rules-calls-validation-submission)
- [8. Shipment list](#8-shipment-list)
- [9. Shipment detail](#9-shipment-detail)
- [10. AI surfaces](#10-ai-surfaces)
- [11. Rules as seen on screen](#11-rules-as-seen-on-screen)
- [12. Frontend gaps & inconsistencies](#12-frontend-gaps--inconsistencies)
- [13. Task recipes](#13-task-recipes)

---

## 1. Conventions

| Item | Value |
|---|---|
| Base URL (local) | `http://localhost:3000` — `npm run dev`, Vite |
| Framework | SvelteKit, Svelte 5 runes; server-rendered loads |
| Source root | `src/routes` (pages), `src/lib/components` (components), `src/lib/state` (form engine) |
| Locator strategy | Accessibility-first. **No `data-testid` exists anywhere in the codebase** |
| Rule IDs | As in [11 — Business Rules Register](./11-business-rules-register.md) |
| Defect IDs | `FE-nn`, defined in §12 |

Where a page's behaviour traces to a rule, the rule ID is given. Where it traces
to code, the file and line are given.

---

## 2. Route map

| URL | Page title | Auth | Notes |
|---|---|---|---|
| `/login` | Log In | public | A signed-in user is redirected to `/` |
| `/register` | Sign Up | public | A signed-in user is redirected to `/` |
| `/` | Create a New Shipment | required | The shipment composer |
| `/?edit={id}` | Edit Shipment | required | Drafts only; loads that shipment into the form |
| `/?repeat={id}` | Repeat Shipment | required | Clones a finalised shipment into a new draft |
| `/shipments` | My Shipments | required | List, stats, filters |
| `/shipments?status=all\|draft\|finalized` | My Shipments | required | Status filter, applied server-side |
| `/shipments?type=all\|Domestic\|IntraGulf\|International` | My Shipments | required | Type filter, applied server-side |
| `/shipments?success=true` | My Shipments | required | Renders the success banner |
| `/shipments/{id}` | `{trackingNumber}` or `Draft Shipment #{id}` | required | Read-only detail |
| `/assistant` | Shipping Rules Assistant | required | **Not linked from the navigation** — direct URL only (FE-02) |

Filters combine: `/shipments?status=draft&type=International`.

### Redirects and failures

`src/routes/+layout.server.ts:15-23`, `src/routes/shipments/[id]/+page.server.ts:12-20`

| Situation | Result |
|---|---|
| No session, any non-public route | `303` → `/login` |
| Signed in, visiting `/login` or `/register` | `303` → `/` |
| `/shipments/{id}` owned by another customer | `404` (SEC-02) |
| `/shipments/{id}` with a non-numeric id | `400` |

---

## 3. Locator doctrine

There is no `data-testid` in this codebase. The accessibility tree *is* the
locator contract, and `src/lib/components/DynamicCard.svelte:11-20` states it
explicitly.

| Target | Locator | Why it works |
|---|---|---|
| Any form input | `getByLabel('Full Name')` | Every control has a real `<label for>` |
| Any input, by DOM | `#senderName`, `#weight`, `#status-filter` | **`id` equals the field name** |
| A form card | `getByRole('group', { name: 'Receiver Information' })` | The card is a `<fieldset>` whose `<legend>` is its first child |
| A read-only panel | `getByRole('region', { name: 'Cost Details' })` | `<section aria-labelledby>` |
| A field error | `getByRole('alert')` or `#{name}-error` | `role="alert"`, wired by `aria-describedby` |
| A banner error | `getByRole('alert')` | Submit and general errors |
| Success and loading text | `getByRole('status')` | Banners, "Thinking...", "Applied to the form" |
| Service choice | `getByRole('radio', { name: /Gulf Express/ })` | A real radio group, `name="serviceType"` |
| Collection choice | `#pickup-home`, `#pickup-postal_office` | `name="pickupMethod"` |
| Row action menu | `getByRole('button', { name: 'Actions for TR123456789' })` | Draft variant in §8 |
| Any dialog | `getByRole('dialog'` / `'alertdialog', { name })` | Promo, delete, chat |
| The live price | the `<output>` labelled by `#total-price-label` | `aria-live="polite"` — wait on it, never sleep |
| Required marker | `aria-required="true"` on the control | The visible `*` is `aria-hidden`; the accessible text is "(required)" |
| Invalid marker | `aria-invalid="true"` | Set the moment an error attaches |

**Scoping.** Ids repeat across pages — `sender-heading` exists on both `/` and
`/shipments/{id}`; `email` on both `/login` and `/register`. Scope by page first,
then by card.

---

## 4. Persistent chrome

`src/routes/+layout.svelte`. Present on every authenticated page; absent on
`/login`, `/register`, and whenever there is no session.

| Element | Locator | Notes |
|---|---|---|
| Brand link → `/` | `getByRole('link', { name: 'QAcart — ShipTest home' })` | |
| Customer name and email | Sidebar text, from `data.user` | Avatar shows the first initial |
| Navigation | `getByRole('navigation', { name: 'Main' })` | Links: `Create Shipment` → `/`, `My Shipments` → `/shipments` |
| Active item | carries `aria-current="page"` | |
| Log Out | `getByRole('button', { name: 'Log Out' })` | `POST /api/auth/logout`, then `/login`; label becomes `Loading...` |
| Chat launcher | `getByRole('button', { name: 'Open assistant' })` | **Only on `/`** — `+layout.svelte:22` (AIA-01) |

---

## 5. Authentication pages

### 5.1 `/login`

`src/routes/login/+page.svelte`. Title `Log In - My Shipments`.

| Element | Locator | Notes |
|---|---|---|
| Heading | `getByRole('heading', { name: 'Log In', level: 1 })` | |
| Error banner | `getByRole('alert')` | Only after a failed attempt |
| Email | `getByLabel('Email')` / `#email` | `type=email`, `required`, placeholder "Enter your email" |
| Password | `getByLabel('Password')` / `#password` | `type=password`, `required`, placeholder "Enter your password" |
| Submit | `getByRole('button', { name: 'Log In' })` | Becomes `Loading...` and disables while in flight |
| Register link | `getByRole('link', { name: 'Sign up here' })` | → `/register` |

`POST /api/auth/login`, then a full data invalidation and `goto('/')`. An empty
field yields "This field is required"; both inputs also carry the native
`required` attribute, so the browser may block submission first. A failed sign-in
shows the server's message, which never reveals whether the email exists (ACC-07).

### 5.2 `/register`

`src/routes/register/+page.svelte`. Title `Sign Up - My Shipments`.
Heading "Create a New Account". Error banner `getByRole('alert')`.

**Fieldset "Account Information"**

| Field | Locator | Attributes |
|---|---|---|
| Email | `getByLabel('Email')` / `#email` | `type=email`, required, full width |
| Password | `getByLabel('Password')` / `#password` | `type=password`, required |
| Confirm Password | `getByLabel('Confirm Password')` / `#confirmPassword` | required, placeholder "Re-enter your password" |

**Fieldset "Personal Information"** — sub-caption "This information will be used
as your default sender details" (ACC-02, ACC-09).

| Field | Locator | Attributes |
|---|---|---|
| Full Name | `getByLabel('Full Name')` / `#fullName` | required |
| Phone Number | `getByLabel('Phone Number')` / `#phone` | `type=tel`, required |
| Country | `getByLabel('Country')` / `#country` | `<select>`, required, full width, placeholder option "Select a country" |
| City | `getByLabel('City')` / `#city` | required |
| Postal Code | `getByLabel('Postal Code')` / `#postalCode` | required |
| Street | `getByLabel('Street')` / `#street` | required, full width |

| Element | Locator |
|---|---|
| Submit | `getByRole('button', { name: 'Sign Up' })` — becomes `Loading...` |
| Login link | `getByRole('link', { name: 'Log in here' })` → `/login` |

Before the request, the page checks `password === confirmPassword` and otherwise
shows "Passwords do not match". `confirmPassword` is stripped from the payload.
Success signs the customer straight in and lands on `/` (ACC-04).

---

## 6. The shipment composer

`src/routes/+page.svelte` + `src/lib/components/ShipmentForm.svelte`.

Heading, sub-text and document title vary by query string:

| URL | Eyebrow | H1 | Sub-text | Document title |
|---|---|---|---|---|
| `/` | New shipment | Create a New **Shipment** | Fill in the shipment details below | `Create a New Shipment - My Shipments` |
| `/?edit={id}` | Editing | Edit **Shipment** | Update the shipment details below | `Edit Shipment - My Shipments` |
| `/?repeat={id}` | Repeating | Repeat **Shipment** | Review and edit the shipment details below | `Repeat Shipment - My Shipments` |

The last word of the H1 sits in a gradient `<span>`; match the whole accessible
name, not the markup. The form is rebuilt from scratch when `edit`/`repeat`
changes, so no state leaks between modes.

Layout: a five-column grid. Left (3/5) holds Sender, Receiver, Package. Right
(2/5) holds Service Selection, Additional Options, Rate.

### 6.1 Form-level banners

| Element | Locator | When |
|---|---|---|
| Submit error | `getByRole('alert')` at the top of the form | A submit failed |
| General error | `getByRole('alert')` | e.g. "Shipment not found" while loading `?edit=` |
| Service error | `getByRole('alert')` under Service Selection | "Please select a service" after a failed Finalize |

### 6.2 Sender Information — read-only

`src/lib/components/cards/SenderCard.svelte`

| Element | Locator |
|---|---|
| The card | `getByRole('region', { name: 'Sender Information' })` / `#sender-heading` |
| Value line | Text `"{senderName} - {senderCountry}"` |
| Note | "Sender details are filled from your account automatically and cannot be edited" |

There are **no sender inputs on this page** (ACC-09). Values come from the signed-in
profile, or from the loaded shipment under `?edit=` / `?repeat=`. To change them,
change the account.

### 6.3 Receiver Information

`DynamicCard`, fed by `POST /api/rules/receiver`.
Card: `getByRole('group', { name: 'Receiver Information' })`.

| Field | Locator | Required | Validation |
|---|---|---|---|
| Full Name | `getByLabel('Full Name')` / `#receiverName` | yes | min 2 — "Name must be at least 2 characters" |
| Phone Number | `getByLabel('Phone Number')` / `#receiverPhone` | yes | 10–15 **digits**, separators ignored |
| Country | `getByLabel('Country')` / `#receiverCountry` | yes | `<select>`, full width, ten options |
| City | `getByLabel('City')` / `#receiverCity` | yes | min 2 — "City is required" |
| Street Address | `getByLabel('Street Address')` / `#receiverStreet` | **conditional** | Required only when the destination is a Gulf state (ELG-02); min 5 |
| Postal Code | `getByLabel('Postal Code')` / `#receiverPostalCode` | yes | 3–10 characters |

Field errors carry ids `#receiverPhone-error` and so on, each `role="alert"`.

### 6.4 Package Information

`DynamicCard`, fed by `POST /api/rules/package`. The legend also carries the
derived lane tag — `Domestic`, `IntraGulf` or `International` — rendered raw,
untranslated. Legend text itself is unstable: see **FE-03**.

| Field | Locator | Required | Validation |
|---|---|---|---|
| Weight (kg) | `getByLabel(/Weight \(kg\)/)` / `#weight` | yes | `type=number`, `step=0.1`, min 0.1, max = lane ceiling; label shows `(Max: 50\|30\|25)` |
| Length (cm) | `#length` | yes | 1–200, label shows `(Max: 200)` |
| Width (cm) | `#width` | yes | 1–200 |
| Height (cm) | `#height` | yes | 1–200 |
| Item Description | `#itemDescription` | conditional (CON-04) | min 5, max 200 — **never rendered, FE-01** |

The `(Max: N)` suffix is part of the label's accessible name, so an exact
`getByLabel('Weight (kg)')` will not match — use a regex or the id.

### 6.5 Service Selection

`src/lib/components/cards/ServiceSelectionCard.svelte`, fed by `POST /api/rules/service`.

| Element | Locator | When |
|---|---|---|
| The card | `getByRole('group', { name: 'Service Selection' })` | always |
| Locked text | "Complete the previous section to unlock this card" | package incomplete |
| Loading text | "Loading services..." | rules in flight |
| No-service notice | `getByRole('status')` — "No service can carry this package. Reduce the weight to see options." | every product withdrawn (SVC-03) |
| A product | `getByRole('radio', { name: /Domestic Express/ })` | `name="serviceType"`, `value` = product id |

Each option shows its name, delivery days ("1 day" / "N days"), description, and
the tariff line `Base: $15 + $0.5/kg`.

### 6.6 Additional Options

`src/lib/components/cards/AdditionalOptionsCard.svelte`, fed by
`POST /api/rules/additional-options`.
Card: `getByRole('group', { name: 'Additional Options' })`.

| Control | Locator | Notes |
|---|---|---|
| Signature Required | `getByLabel('Signature Required')` / `#signatureRequired` | Forced on and disabled for Jordan/Egypt (ANC-02) |
| Contains Liquid | `#containsLiquid` | |
| Insurance ($15.00) | `#insurance` | The fee is part of the label |
| Professional Packaging ($8.00) | `#packaging` | The fee is part of the label |
| Collection group | inner `<fieldset>`, legend "Pickup Method" | |
| Home Pickup | `#pickup-home` | Disabled above 17 kg unless the origin is Iraq (ANC-03/04) |
| Drop Off at Postal Office | `#pickup-postal_office` | |
| Forced-option hint | `#signatureRequired-forced` — "Required for this destination" | Only while that option is locked |
| Unavailable-collection hint | `#pickup-home-why` — "Unavailable for this package" | Only while that radio is disabled |

Both hints are wired through `aria-describedby`, so they form part of the
control's accessible description (ANC-09).

### 6.7 Rate

`src/lib/components/cards/RateCard.svelte`, fed by `POST /api/rates`.

| Element | Locator | Notes |
|---|---|---|
| The card | `getByRole('region', { name: 'Rate' })` / `#rate-heading` | |
| Total Price label | `#total-price-label` | |
| Total Price value | the `<output aria-labelledby="total-price-label" aria-live="polite">` | `$12.34`, or `-` when unpriced |
| Breakdown | a `<dl>`: "Base Shipping Cost" always, then only non-zero lines | PRC-07 |
| Possible lines | "Signature Required", "Insurance", "Professional Packaging", "Liquid Handling" | Each appears only when its cost > 0 |
| Placeholder | "Select a service to see pricing" (unlocked) / "Complete the previous section to unlock this card" (locked) | when the price is null |

### 6.8 Submit controls

| Button | Locator | Action |
|---|---|---|
| Save as Draft | `getByRole('button', { name: 'Save as Draft' })` | `type=button`; **no validation** (LIF-01); label becomes `Saving...` |
| Finalize Shipment | `getByRole('button', { name: 'Finalize Shipment' })` | `type=submit`; full client validation first; label becomes `Finalizing...` |

Both disable while a submit is in flight. Success on either →
`goto('/shipments?success=true')`.

---

## 7. Form engine — gating, rules calls, validation, submission

`src/lib/state/shipment-form.svelte.ts`. Governs `/`, `/?edit=` and `/?repeat=`.

### 7.1 The field set

`EMPTY_FORM`, lines 13-37. Every DOM `id` and `name` matches these keys exactly.

| Group | Keys | Default |
|---|---|---|
| Sender | `senderName`, `senderPhone`, `senderCountry`, `senderCity`, `senderStreet`, `senderPostalCode` | prefilled from the profile |
| Receiver | `receiverName`, `receiverPhone`, `receiverCountry`, `receiverCity`, `receiverStreet`, `receiverPostalCode` | `''` |
| Package | `weight`, `length`, `width`, `height`, `itemDescription` | `''` — strings, not numbers |
| Service | `serviceType` | `''` |
| Options | `signatureRequired`, `containsLiquid`, `insurance`, `packaging` | `false` |
| Collection | `pickupMethod` | `'home'` |

### 7.2 Gating

Lines 82-97. One card unlocks at a time:

    sender (auto) -> receiver -> package -> service + options + rate

| Flag | True when |
|---|---|
| `senderCompleted` | every field the sender rules mark required has a non-blank value |
| `receiverCompleted` | `senderCompleted` **and** all required receiver fields filled **and** `receiverRules.validationErrors` is empty |
| `packageCompleted` | `receiverCompleted` **and** all required package fields filled **and** `weight`, `length`, `width`, `height` each parse `> 0` |

Two consequences worth remembering:

- A **route violation blocks progress**, not merely display. Gulf → Iraq holds
  `receiverCompleted` false permanently, so the Package card never unlocks (ELG-03).
- Completion is derived, so clearing an earlier field re-locks everything after it
  on the same tick. There is no "already passed that step" memory.

**Set Country before anything else in the receiver card.** The country decides
whether Street Address is required (ELG-02), the weight ceiling (CON-02), which
products exist (SVC-01/02) and which options are forced (ANC-02/03). Filling it
last means every other field was validated against the wrong ruleset.

### 7.3 The rules calls — what fires when

Each is a `$effect` re-running only when the values it reads change (lines 124-180).

| Endpoint | Fires when | Drives |
|---|---|---|
| `POST /api/rules/sender` | `senderCountry` is set | Sender required-field set; street required when the origin is Gulf |
| `POST /api/rules/receiver` | `senderCountry` is set (destination may still be blank) | Country options; street required when the destination is Gulf; `validationErrors` for Gulf → Iraq |
| `POST /api/rules/package` | `receiverCompleted` **and** both countries set | `shipmentType`, `maxWeight`, description visibility |
| `POST /api/rules/service` | `packageCompleted` **and** `shipmentType` **and** `weight` | The product list, filtered by weight |
| `POST /api/rules/additional-options` | `packageCompleted` | Forced signature, disabled collection values |
| `POST /api/rates` | a product is selected | `calculatedPrice`, `rateBreakdown` |

The rate call re-fires on any change to weight, either country, collection method
or the four option flags. Deselecting the product resets the price to `null`.

### 7.4 Side effects the payloads trigger

| Payload field | Effect |
|---|---|
| `receiverRules.validationErrors.receiverCountry` | Written into `errors`, shown under Country, and outranks local validation on blur (line 416) |
| `signatureRequired.checked` | Forces the checkbox on (lines 307-309) |
| `pickupMethod.disabledValues` | If the current choice is now disabled, the form switches to `defaultValue` unprompted (lines 310-313) |
| product list no longer contains the selection | The product is deselected and `serviceType` cleared — happens when the weight rises past a carrying limit (lines 284-290) |
| `serviceType` on a loaded shipment | Re-selected automatically once the matching list arrives (lines 278-281) |

### 7.5 Validation on blur

`validateField`, lines 354-396. Sender, receiver and package fields only —
**additional options are never blur-validated** (lines 399-403).

| Condition | Message |
|---|---|
| Required and empty | the rule's `errorMessage`, else "This field is required" |
| Below `minLength`, phone | `Phone number must be at least {n} digits` |
| Below `minLength`, other | `Minimum {n} characters` |
| Above `maxLength`, phone | `Phone number cannot exceed {n} digits` |
| Above `maxLength`, other | `Maximum {n} characters` |
| Fails `pattern` | the rule's `errorMessage`, else "Invalid format" |
| Number unparseable | "Please enter a valid number" |
| Number below `min` | `Value must be at least {n}` |
| Number above `max` | `Value cannot exceed {n}` |

Phone length counts **digits only** — `+962 79 123 4567` is 12 digits, not 16
characters (line 366). Typing in a field clears its error immediately.

### 7.6 Validation on Finalize

`#validateAll`, lines 430-458.

| Check | Message |
|---|---|
| Any required sender or receiver field empty | that rule's `errorMessage`, else "Required" |
| Receiver rule violations | merged in wholesale (Gulf → Iraq) |
| Weight missing or ≤ 0 | "Weight is required" |
| Weight above the lane ceiling | `Weight cannot exceed {n} kg` |
| No product selected | "Please select a service" |

**Not checked here:** dimensions, and item description — see **FE-04**.

### 7.7 Server-side messages

`src/lib/server/validators/shipment-validator.ts`. Wording differs from the client.

| Field | Server message |
|---|---|
| name | "{Sender\|Receiver} name must be at least 2 characters" |
| phone | "Phone number must contain at least 10 digits" |
| city | "{Sender\|Receiver} city must be at least 2 characters" |
| postal code | "{Sender\|Receiver} postal code must be at least 3 characters" |
| street | "Street address is required for Gulf countries" |
| `receiverCountry` | "Shipping from Gulf countries to Iraq is not currently available" |
| `weight` | "Weight must be greater than 0 kg" · "Weight cannot exceed {n} kg for {type} shipments" |
| dimensions | "{Dim} must be greater than 0 cm" · "{Dim} cannot exceed 200 cm" |
| `itemDescription` | "Item description is required (minimum 5 characters) when shipping from outside the Gulf into a Gulf country" |
| `signatureRequired` | "Signature is required when shipping to {Jordan\|Egypt}" |
| `pickupMethod` | "Home pickup is not available for packages over 17 kg. Please choose drop off at a postal office" |
| `serviceType` | "Service type is required" |

Draft validation rejects only non-numeric or negative weight and dimensions
(LIF-01).

### 7.8 Submission

| Button | Validates | Method and URL |
|---|---|---|
| Save as Draft (create/repeat) | nothing | `POST /api/shipments/draft` |
| Finalize Shipment (create/repeat) | `#validateAll` | `POST /api/shipments/finalize` |
| Either, in edit mode | Finalize validates; draft does not | `PUT /api/shipments/{id}` |

Edit mode is `?edit=` only. `?repeat=` loads the shipment but leaves the form in
create mode, so a repeat always produces a **new** shipment (LIF-12).

Payload is nested (see doc 13 §9), with renames across the boundary:
`itemDescription` → `package.description`, `signatureRequired` →
`additional.signature`, `containsLiquid` → `additional.liquid`. The `rates` block
is sent and then discarded server-side (PRC-05).

| Response | UI |
|---|---|
| ok | `goto('/shipments?success=true')` → "Shipment saved successfully!" |
| error with `validationErrors` | Those replace `errors` and attach to fields; banner shows `message` or "Please correct the errors in the form" |
| any other error | Banner shows `details`, then `error`, then "Failed to create/update shipment" |
| network throw | Banner shows the thrown message, else "Something went wrong" |

---

## 8. Shipment list

`src/routes/shipments/+page.svelte`. Title `My Shipments`.

| Element | Locator | Notes |
|---|---|---|
| Promo modal | `getByRole('dialog', { name: 'Special Offer!' })` | Random ~50%, 1500 ms after load — FE-05 |
| Promo close | `getByRole('button', { name: 'Close' })` inside that dialog | |
| Heading | `getByRole('heading', { name: 'My Shipments', level: 1 })` | Eyebrow "Dashboard" |
| Create link | `getByRole('link', { name: '+ Create Shipment' })` | → `/` |
| Success banner | `getByRole('status')` — "Shipment saved successfully!" | Only with `?success=true` |
| Error banner | `getByRole('alert')` | Delete or finalise failure |
| Busy wrapper | `[aria-busy="true"]` around the table | While a delete/finalise is in flight |

### 8.1 Stats

`StatsCards.svelte` — a `<dl>`, so each number is tied to its label.

| Label | Meaning |
|---|---|
| Total Shipments | rows currently loaded |
| Draft | `status === 'draft'` |
| Finalized | everything else |

These count the **filtered** list, not the whole account.

### 8.2 Filters

`ShipmentFilters.svelte`. Both write to the query string, keeping focus and
scroll, and both delete `success` from the URL (LIF — filters are shareable state).

| Control | Locator | Options (value → label) |
|---|---|---|
| Status | `getByLabel('Status')` / `#status-filter` | `all` → All Statuses · `draft` → Draft · `finalized` → Finalized |
| Type | `getByLabel('Type')` / `#type-filter` | `all` → All Types · `Domestic` · `IntraGulf` → **Intra-Gulf** · `International` |

### 8.3 Table

`ShipmentsTable.svelte`. Caption (screen-reader only): "Your shipments".

| # | Header | Cell |
|---|---|---|
| 1 | *(sr-only "Actions")* | The kebab menu button |
| 2 | Tracking Number | `<th scope="row">` — the tracking number, or `-` for a draft |
| 3 | Sender | `from.name` |
| 4 | Receiver | `to.name` |
| 5 | Destination | `"{to.city}, {to.country}"` |
| 6 | Type | Translated — `Domestic` / **`Intra-Gulf`** / `International` |
| 7 | Status | Tag "Draft" or "Finalized" |

The Type column is translated here, while the composer's package tag is raw
(`IntraGulf`). Do not share a locator between the two.

### 8.4 Row action menu

| Element | Locator |
|---|---|
| Trigger, finalised row | `getByRole('button', { name: 'Actions for TR123456789' })` |
| Trigger, draft row | `getByRole('button', { name: 'Actions for draft shipment 12' })` |
| The menu | `getByRole('menu', { name: 'Actions for ...' })` — same accessible name as its trigger |
| View | `menuitem` link → `/shipments/{id}` |
| Edit | `menuitem` link → `/?edit={id}` — **drafts only** (LIF-07) |
| Finalize Shipment | `menuitem` button → `POST /api/shipments/{id}/finalize` — **drafts only** |
| Repeat | `menuitem` link → `/?repeat={id}` — **finalised only** |
| Delete | `menuitem` button → opens the delete dialog — always |

The trigger carries `aria-haspopup="menu"` and `aria-expanded`. The menu is
`position: fixed` because the scrolling table wrapper would clip it, and it closes
on a click outside, `Escape`, window resize, or any scroll.

### 8.5 Delete dialog

| Element | Locator |
|---|---|
| The dialog | `getByRole('alertdialog', { name: 'Delete Shipment' })` |
| Sub-line | "Shipment #{id}" |
| Description | `#delete-description` — "Are you sure you want to delete this shipment? This action cannot be undone." |
| Cancel | `getByRole('button', { name: 'Cancel' })` |
| Confirm | `getByRole('button', { name: 'Delete' })` — receives focus on open |

`Escape` cancels. Confirming sends `DELETE /api/shipments/{id}` and reloads the
list in place (LIF-10).

### 8.6 Empty state

Replaces the table entirely.

| Element | Text |
|---|---|
| Heading | "No shipments found" |
| Sub-text | "Create your first shipment!" |
| Link | "+ Create Shipment" → `/` |

---

## 9. Shipment detail

`src/routes/shipments/[id]/+page.svelte`. Read-only.

| Element | Locator | When |
|---|---|---|
| Back link | `getByRole('link', { name: '← Back to Shipments' })` | always |
| Heading | the tracking number, or `Draft Shipment #{id}` | always |
| Created line | "Created on {M/D/YYYY}" (`en-US`) | always |
| Status chip | "Draft" or "Finalized" | always |
| Edit | `getByRole('link', { name: 'Edit' })` → `/?edit={id}` | draft only |
| Finalize Shipment | `getByRole('button', { name: 'Finalize Shipment' })` | draft only; becomes `Finalizing...` |
| Repeat | `getByRole('link', { name: 'Repeat' })` → `/?repeat={id}` | finalised only |
| Delete | `getByRole('button', { name: 'Delete' })` | always — **no confirmation dialog here**, unlike the list |
| Error banner | `getByRole('alert')` | finalise or delete failure |

### Regions

| Region | Locator | Contents |
|---|---|---|
| Sender Information | `#sender-heading` | Name, Phone, Address |
| Receiver Information | `#receiver-heading` | Name, Phone, Address |
| Package Details | `#package-heading` | Shipment Type (translated), Weight `N kg`, `Dimensions (L × W × H)`, and Item Description only when present |
| Service & Options | `#service-heading` | Service Type as the **raw id** (e.g. `international_standard`), Pickup Method as "Home Pickup" / "Drop Off at Postal Office", options as a list or "No additional options selected" |
| Cost Details | `#cost-heading` | "Base Shipping Cost", then non-zero lines, then "Total Cost" |

Cost lines listed here: Signature Required, Insurance, Professional Packaging.
**Liquid Handling is missing** though it is charged and does appear in the
composer's Rate card — so the itemised lines can total less than "Total Cost" for
a liquid shipment (FE-06).

---

## 10. AI surfaces

### 10.1 Chat drawer — `/` only

`src/lib/components/agent/ChatDrawer.svelte`. Rendered by the layout when the
path is exactly `/`, so it exists on create, edit and repeat and nowhere else
(AIA-01).

| Element | Locator | Notes |
|---|---|---|
| Open | `getByRole('button', { name: 'Open assistant' })` | Floating, bottom-right |
| The panel | `getByRole('dialog', { name: 'Shipping Assistant' })` | |
| Close | `getByRole('button', { name: 'Close assistant' })` | |
| Transcript | `getByRole('log', { name: 'Conversation' })` | `aria-live="polite"`, auto-scrolls |
| Empty state | "Ask me about your shipments, pricing, or shipping rules." | |
| Message box | `getByLabel('Ask about your shipments or shipping rules...')` / `#agent-message` | `<textarea>`; **Enter sends, Shift+Enter newlines** |
| Send | `getByRole('button', { name: 'Send' })` | Disabled while loading or blank |
| Tool chips | `getByRole('list', { name: 'Tools used' })` | One chip per call; `title` holds the JSON arguments (AIA-12) |
| Latency | "{n} ms" beneath an assistant message | |
| Thinking | `getByRole('status')` — "Thinking..." | |
| Proposal | "Suggested values" plus a `<dl>` of field/value pairs | Only when the agent proposes entries |
| Violations | `getByRole('alert')` inside the proposal | When it breaks a rule (AIA-07) |
| Apply | `getByRole('button', { name: 'Apply to form' })` | The consent step — the agent never writes unaided (AIA-06) |
| Applied | `getByRole('status')` — "Applied to the form" | Replaces the button; cannot be pressed twice |

The panel reads the live form through `form-bridge.svelte.ts` and sends it as
`formContext` (AIA-14).

### 10.2 `/assistant` — Shipping Rules Assistant

Documentation Q&A with citations. Not linked from the navigation (FE-02).

| Element | Locator | Notes |
|---|---|---|
| Heading | `getByRole('heading', { name: 'Shipping Rules Assistant' })` | |
| Question | `getByLabel('Your question')` / `#question` | label is screen-reader only |
| Ask | `getByRole('button', { name: 'Ask' })` | Disabled while loading or blank |
| Example buttons | `getByRole('button', { name: 'When is a signature mandatory?' })` | Four fixed prompts, each submits immediately |
| Thinking | `getByRole('status')` — "Thinking..." | |
| Error | `getByRole('alert')` | |
| Answer | `getByRole('region', { name: 'Answer' })` | rendered markdown |
| Sources | `getByRole('region', { name: 'Sources' })` / `#sources-heading` | `[n]`, heading, source file, score to 3 dp (AIA-04) |

The four prompts, verbatim: "Can I ship from Saudi Arabia to Iraq?" · "What is the
maximum weight for an IntraGulf shipment?" · "When is a signature mandatory?" ·
"Why is home pickup sometimes unavailable?"

---

## 11. Rules as seen on screen

### 11.1 Geography and lanes

Country dropdown order on `/register` and in the receiver card is the six Gulf
states first, then Egypt, Jordan, Lebanon, Iraq.

| Origin vs destination | Lane | Ceiling |
|---|---|---|
| Same country | `Domestic` | 50 kg |
| Both Gulf, different | `IntraGulf` | 30 kg |
| Everything else | `International` | 25 kg |

Jordan → Saudi Arabia is **International**, not IntraGulf — membership must hold
at both ends (GEO-04).

### 11.2 Route and address

| Rule | Visible effect |
|---|---|
| ELG-01 | Sender street becomes required for a Gulf origin — invisible on the page, but it still gates `senderCompleted` |
| ELG-02 | Receiver Street Address gains its `*` and `aria-required` the moment a Gulf destination is chosen |
| ELG-03 | Gulf → Iraq: the embargo message appears under Country and the Package card stays locked |
| ELG-04 | Directional — Iraq → any Gulf state shows no error |
| ELG-07 | An embargoed route still saves via Save as Draft; only Finalize refuses |

### 11.3 Consignment

| Rule | Visible effect |
|---|---|
| CON-01 | Weight `min=0.1`; the gate also demands `> 0` on all four numbers |
| CON-02 | The Weight label's `(Max: N)` follows the lane — 50 / 30 / 25 |
| CON-03 | Each dimension `min=1`, `max=200` |
| CON-04 | Non-Gulf → Gulf needs a 5+ character description — **the field is never drawn, FE-01** |
| CON-07 | Dimensions never move the price |

### 11.4 Service catalogue

| Lane | id | Name | Max kg | Base $ | $/kg | Days |
|---|---|---|---|---|---|---|
| Domestic | `domestic_standard` | Domestic Standard | 50 | 15 | 0.5 | 3 |
| Domestic | `domestic_express` | Domestic Express | 30 | 30 | 1 | 1 |
| IntraGulf | `gulf_standard` | Gulf Standard | 30 | 25 | 1.5 | 5 |
| IntraGulf | `gulf_express` | Gulf Express | 20 | 45 | 2.5 | 2 |
| International | `international_economy` | International Economy | 25 | 35 | 2 | 10 |
| International | `international_standard` | International Standard | 25 | 50 | 3 | 7 |

SVC-02 removes any product whose carrying limit is below the entered weight — 35 kg
Domestic leaves only Domestic Standard. SVC-03's "no service" notice is reachable
on every lane, but only by exceeding the lane ceiling: within the ceiling the
strongest product always survives. The card gate does not check the ceiling, so an
over-weight value still unlocks the card and empties the list.

If the weight rises past the current selection's limit, the selection is dropped
silently and the price resets to `-`.

### 11.5 Ancillary and collection

| Rule | Condition | Visible effect |
|---|---|---|
| ANC-02 | Destination Jordan or Egypt | Signature checked, disabled, hint "Required for this destination"; $5 charged regardless of intent |
| ANC-03 | Weight > 17 kg | Home Pickup disabled, hint "Unavailable for this package", selection auto-switches to postal office |
| ANC-04 | Origin Iraq | The 17 kg rule does not apply; Home Pickup stays available at any weight |
| ANC-07 | — | The signature mandate keys on destination only |
| ANC-08 | — | The heavy-parcel rule keys on origin and weight only |

The threshold is strict: 17.0 kg keeps home collection, 17.1 kg loses it.
Checkbox labels carry their fee — "Insurance ($15.00)",
"Professional Packaging ($8.00)" — while Signature and Contains Liquid do not.

### 11.6 Pricing

    baseCost   = product.basePrice + (weight × product.pricePerKg) + collectionFee(origin, method)
    totalPrice = baseCost + signature + liquid + insurance + packaging

| Extra | Fee |
|---|---|
| Signature | $5.00 |
| Liquid handling | $10.00 |
| Insurance | $15.00 |
| Professional packaging | $8.00 |

Collection fees, charged by **origin** (PRC-03 / ANC-05):

| Origin | Home | Postal office |
|---|---|---|
| Bahrain | 6.00 | 2.00 |
| Kuwait | 7.00 | 2.50 |
| Oman | 7.00 | 2.50 |
| Qatar | 8.00 | 3.00 |
| Saudi Arabia | 8.00 | 3.00 |
| United Arab Emirates | 10.00 | 3.00 |
| Jordan | 12.00 | 4.00 |
| Lebanon | 12.00 | 4.00 |
| Egypt | 15.00 | 5.00 |
| Iraq | 18.00 | 6.00 |
| *(unlisted)* | 20.00 | 8.00 |

**The collection fee is folded into "Base Shipping Cost"**, not itemised, so that
line cannot be reconciled against the product tariff alone.

Worked example — Jordan → Saudi Arabia, 12.4 kg, International Standard, home
collection, no extras: `50 + (12.4 × 3) + 12.00 = $99.20`.

### 11.7 Lifecycle and security

| Rule | Visible effect |
|---|---|
| LIF-01 | Save as Draft bypasses every validation |
| LIF-06 | A tracking number `TR` + 9 digits heads the detail page and fills the list column |
| LIF-07 | A finalised shipment offers no Edit control anywhere — Repeat instead |
| LIF-10 | Delete from the list confirms; **delete from the detail page does not** |
| SEC-01/02 | Another customer's shipment renders a 404 page, not an error banner |

---

## 12. Frontend gaps & inconsistencies

Counterpart to doc 13 §16. Report these whenever they touch an answer.

| # | Gap | Evidence |
|---|---|---|
| **FE-01** | **Item Description is never rendered**, though CON-04 requires it for non-Gulf → Gulf. `POST /api/rules/package` with Jordan → Saudi Arabia returns `itemDescription: {required: true, visible: true}`, and `DynamicCard.svelte:44` renders every field whose `visible !== false` — yet the live DOM exposed only weight, length, width and height. **Consequence: such a shipment cannot be finalised through the UI at all.** Root cause not yet confirmed. | Verified live at `localhost:3000`, 28 Aug 2026 |
| **FE-02** | `/assistant` exists but nothing links to it — `+layout.svelte:24-27` lists only `/` and `/shipments`. Reachable by URL only. | `src/routes/+layout.svelte:24` |
| **FE-03** | The Package card legend reads "Package Details" while loading and "Package Information" once the rules land — the payload title overrides the fallback. A locator pinned to either string is flaky. | `DynamicCard.svelte:41`, `src/lib/rules/package-card.json` |
| **FE-04** | Client-side Finalize validation checks weight but **not** dimensions and **not** item description. Those failures surface only as a server error banner after submission. | `shipment-form.svelte.ts:430-458` |
| **FE-05** | The promo overlay on `/shipments` fires on ~50% of visits, 1500 ms after load, deliberately unpredictable. Any list automation must handle it. | `PromoModal.svelte:8-18` |
| **FE-06** | The detail page's Cost Details omits the Liquid Handling line although the fee is charged and the composer shows it, so the itemised lines can total less than Total Cost. | `src/routes/shipments/[id]/+page.svelte:25-31` |
| **FE-07** | Deleting from the detail page has no confirmation, while deleting the same shipment from the list requires one. LIF-10 says confirmation; only one of the two paths honours it. | `src/routes/shipments/[id]/+page.svelte` vs `DeleteModal.svelte` |

---

## 13. Task recipes

Ordered steps for driving the interface. The composer is gated, so order matters.

### 13.1 Sign in

1. Open `/login`.
2. Fill Email (`#email`) and Password (`#password`).
3. Press **Log In**. Lands on `/`.

### 13.2 Create and finalise a shipment

1. Open `/`. The sender block is already filled from the profile — confirm the
   origin country, it drives everything downstream.
2. **Receiver card — Country first** (`#receiverCountry`). This settles the lane,
   the weight ceiling, whether street is required, and which options get forced.
3. Fill Full Name, Phone Number (10–15 digits), City, Postal Code, and Street
   Address if it now shows a `*`.
4. Confirm the Package card unlocked. If it did not, look for an error under
   Country — a Gulf → Iraq route never unlocks it.
5. Read the `(Max: N)` on Weight, then fill Weight, Length, Width, Height — all
   strictly greater than zero.
6. Confirm the lane tag in the Package legend matches expectation.
7. Pick a product in **Service Selection** (`getByRole('radio', …)`).
8. Set any extras. If Signature is locked on, the destination is Jordan or Egypt.
   If Home Pickup is disabled, the parcel is over 17 kg from a non-Iraq origin.
9. Wait for the Rate card's `<output>` to show a `$` figure — it is `aria-live`,
   so wait on the text, do not sleep.
10. Press **Finalize Shipment**. Success lands on `/shipments?success=true`.

### 13.3 Save a draft

Same as above, but stop at any point and press **Save as Draft**. No validation
runs (LIF-01) — an empty or rule-breaking form still saves.

### 13.4 Edit a draft

1. `/shipments` → open the row's action menu → **Edit**, or go straight to
   `/?edit={id}`.
2. The form loads that shipment's values, sender included.
3. Change what is needed and press **Save as Draft** or **Finalize Shipment**.
   Both issue `PUT /api/shipments/{id}`.

Finalised shipments have no Edit path anywhere (LIF-07).

### 13.5 Repeat a finalised shipment

1. `/shipments` → action menu → **Repeat**, or `/?repeat={id}`.
2. A fresh form is prefilled from the original. Submitting creates a **new**
   shipment priced at current tariffs (LIF-12, PRC-11).

### 13.6 Finalise an existing draft

Either the row action menu's **Finalize Shipment**, or the same button on
`/shipments/{id}`. Both call `POST /api/shipments/{id}/finalize` and apply every
rule (LIF-03). Failures land in the page's `role=alert` banner.

### 13.7 Delete

- From the list: action menu → **Delete** → confirm in the `alertdialog`.
- From the detail page: **Delete** — no confirmation (FE-07), then `/shipments`.

### 13.8 Filter the list

Set `#status-filter` and/or `#type-filter`, or navigate straight to
`/shipments?status=draft&type=International`. The stats above the table follow the
filter, not the account.

Dismiss the promo overlay first if it appeared (FE-05).

### 13.9 Use the in-form assistant

1. On `/`, press **Open assistant**.
2. Type into `#agent-message`; Enter sends, Shift+Enter adds a newline.
3. If a proposal appears, read "Suggested values" and any violation alert, then
   press **Apply to form** — nothing is written until then (AIA-06).
