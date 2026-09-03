# Knowledge Base Changelog

## 2026-08-28 — new document: Frontend & UI Reference

Added [14 — Frontend & UI Reference](./14-frontend-and-ui-reference.md), the
technical counterpart to doc 13 on the browser side of the HTTP boundary.
Compiled from a full scan of `src/routes` and `src/lib/components`, verified
against a live run at `http://localhost:3000`.

| Area | Recorded |
|---|---|
| Routes | All 11 URLs including the `?edit=` / `?repeat=` / filter / `?success=` variants, plus the redirect and 404/400 matrix |
| Locators | The accessibility-first contract — **no `data-testid` exists in the codebase**; `id` equals the field name |
| Pages | Every section, form field, table column, row menu item, modal and banner, with the condition that renders it |
| Form engine | The three-stage gating cascade, the six rules/rate calls and their triggers, blur vs submit vs server validation messages, submission paths |
| Rules → UI | Each business rule's visible effect, the service catalogue, the collection-fee table and the pricing formula |
| Recipes | Ordered steps for sign-in, create, draft, edit, repeat, finalise, delete, filter and assistant use |

**New findings recorded** (§12): `FE-01` Item Description is never rendered
although CON-04 requires it, so a non-Gulf → Gulf shipment cannot be finalised
through the UI at all · `FE-02` `/assistant` is unlinked · `FE-03` the package
card legend text changes once rules load · `FE-04` client validation skips
dimensions and description · `FE-05` the promo overlay is deliberately random ·
`FE-06` the detail page omits the Liquid Handling cost line · `FE-07` detail-page
delete has no confirmation while list delete does.

README updated: doc 14 added to the technical annex and to the reader's guide.

---

## 2026-08-28 — window: 7 days (2026-08-21 → 2026-08-28)

No pull requests were merged into `qacart-courses-demo/ship-app` in this window.
No knowledge-base files were changed.

| PR | Title | Merged | Change | KB effect |
|---|---|---|---|---|
| — | *(none merged in window)* | — | — | — |

**Closed unmerged (not applied):** none

**Notes:** the repository currently has no pull requests in any state, and `main`
was last pushed `2026-08-07T22:32:01Z` — 21 days before this sync. Any work that
landed on `main` did so as direct commits, which this sync does not read.
