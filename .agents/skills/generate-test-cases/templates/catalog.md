# <Feature> — test cases (<Jira keys>)

**Release / sprint:** <…>  **Author:** <name>  **Date:** <YYYY-MM-DD>  **Mode:** spec-only | spec + code

## Summary

- **Feature in one paragraph:** <who uses it, why, the main journey, what "done" looks like for the user>
- **Personas:** <user types the feature treats differently>
- **Scope:** <stories covered; what is explicitly out of scope>
- **Sources consulted:** <ticket keys, Confluence page titles + last-updated dates, contract version and date (or "No API contract yet"), design link/file>
- **Not consulted:** <sources that were unavailable, and what that leaves uncertain>
- **Counts:**

| Story | P0 | P1 | P2 | MOCK | LIVE | STORE | BE | MANUAL | DEV | Negative |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| <PROJ-xxxx> | | | | | | | | | | |

## Risk assessment

| Risk id | Area / flow | What could go wrong | Impact | Likelihood | Priority | Covered by |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | <e.g. purchase → access> | <user pays but gets no access> | money, access | medium (store + backend) | P0 | TC-xxxx-04, CH-2 |

## Case catalog

### <PROJ-xxxx> <story title>

| ID | Priority | Preconditions & data | Steps | Expected result | Mode | Negative | Trace |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-xxxx-01 | P0 | <account/state>; <writes, if any> | 1. … 2. … | <screen + exact quoted text>; no error message at the end | LIVE | no | PROJ-xxxx AC1 |

## Exploratory charters

| ID | Charter | Persona / data | Timebox | Note especially |
| --- | --- | --- | --- | --- |
| CH-1 | Explore <area> with <persona/data/tool> to discover <risk> | <…> | 60 min | <what to record> |

## Coverage matrix

| Acceptance criterion | Cases | Status | Why not fully covered |
| --- | --- | --- | --- |
| PROJ-xxxx AC1 — <short text> | TC-xxxx-01, -02 | covered | |

**Coverage-map areas not applicable:** <area — reason>, …

## Regression impact

| Neighbouring feature | Why it may be affected | Smoke check |
| --- | --- | --- |
| <e.g. Settings → Payment methods> | <shares the payment data> | <open it, methods listed> |

## Environment matrix

| Dimension | Values to cover | Cases / charters |
| --- | --- | --- |
| App language | <every supported language> | |
| Network | <Wi-Fi, slow, offline → online> | |
| Install | <fresh install, upgrade from previous release> | |

## API response variants

<Without a contract: describe each variant by behaviour ("orders request fails") and mark it *pending contract*.>

| Endpoint (contract §) | Variant | Change to the response | Expected result | Negative | Case |
| --- | --- | --- | --- | --- | --- |
| `GET /…` (§1.1) | empty | `items: []` | <empty state copy> | no | TC-xxxx-05 |

## Account / data matrix

| Account / state | Needed by | Who provides it |
| --- | --- | --- |
| User with one failed payment | TC-xxxx-03, -08 | <BE/QA owner> |

## Assumptions

| # | Assumption | Affects | Also an open question? |
| --- | --- | --- | --- |
| A1 | <e.g. prices shown as "$9.99 / month" in examples> | TC-xxxx-03 | Q2 |

## Open questions

| # | Question | Sources in conflict / silent | Blocks | Ask |
| --- | --- | --- | --- | --- |
| 1 | <…> | <Jira AC vs Confluence §…> | TC-xxxx-07 | PO |

## Hand-off

- **MOCK** (forced server responses) → <developer / QA automation>: TC-…
- **LIVE / STORE** (real test environment, accounts, payments) → testers: TC-…
- **BE** (backend/ops triggers, tester checks the app) → <BE/ops owner> + tester: TC-…
- **MANUAL** and **exploratory charters** → testers: TC-…, CH-…
- **DEV** (unit tests) → developer: TC-…
