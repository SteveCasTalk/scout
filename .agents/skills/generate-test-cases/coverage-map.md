# Coverage map — what a senior tester sweeps

Walk each area for the feature and each persona. Derive cases where the outcome can differ, turn broad or
open-ended areas into exploratory charters, and mark the rest "not applicable because …". The prompts are examples,
not a checklist to copy: keep only what the feature touches.

## 1. Function — does it do what the ACs promise?
- Happy path per AC, shortest route.
- **Decision tables** for rules with several conditions (e.g. user type × order status × source → what the row shows).
- **State transitions**: draw the feature's states (none → active → payment issue → cancelled → expired …) and test
  each allowed transition and at least one forbidden one.
- Every UI element the spec mentions: present when it should be, absent when it shouldn't (buttons, chips, badges).

## 2. Data — what goes in and what comes back
- **Equivalence classes and boundaries**: 0 / 1 / many / maximum items; empty vs whitespace vs very long text;
  first/last item; exactly at a limit and one past it.
- Missing optional values (no image, no price, no date) — what is shown instead.
- Unusual but valid data: emoji, non-Latin text, RTL text, very long names, duplicates.
- Sorting, grouping, counts and totals that must agree across screens.

## 3. Server responses (MOCK)
- Success, empty, partial data, unknown extra fields, slow response, timeout, 5xx, 4xx with a server message,
  unreadable body, each business error code — see SKILL.md Step 3 for with/without contract.
- What the user sees **during** loading and **after** a failure; can they retry; is stale data kept or cleared.

## 4. Interruptions and lifecycle
- Back button and swipe-back from every screen and sheet; close vs back.
- App to background and back (short and long), screen off/on, incoming call, notification tap mid-flow.
- Rotation and split screen (if supported), app killed by the system and reopened, process restart mid-purchase.
- Leaving to the store/browser/system dialog and returning; permission dialogs (allow, deny, deny forever).

## 5. Network
- Offline before opening, going offline mid-flow, coming back online; flaky/slow network; switching Wi-Fi ↔ mobile.
- Double tap / rapid repeated taps on actions that call the server (duplicate requests, duplicate purchases).

## 6. Time
- Dates and times across time zones and day boundaries; "today/yesterday" labels around midnight.
- Expiry, renewal and trial periods: just before, at, and just after the moment; device clock changed manually.
- Long-running screens: values that should refresh (or not) while the screen stays open.

## 7. Money and entitlement
- Prices in each supported currency and locale format; tax/price display; free vs paid.
- Purchase, cancel, restore, upgrade/downgrade, payment failure, refund, already owned, owned on another account.
- Access is granted only after confirmation and removed when it should be — test both directions.
- Store sheet dismissed, payment pending, slow confirmation.

## 8. Accounts, sessions and devices
- Guest vs signed-in; sign-in in the middle of the flow and returning to the same place.
- Switching accounts or logins: no data from the previous one leaks.
- Same account on two devices or two app builds (if this signs the other session out, plan for it).
- Session expiry mid-flow; account restrictions (age gate, region, role) the feature cares about.

## 9. Entry points and navigation
- Every way to reach the feature: tab, deep link, notification, banner, settings row, other features' shortcuts.
- Each entry point lands on the right screen with the right state, and back goes to where the user came from.

## 10. Localization and text
- Every supported app language: text fits, no truncation of key info, plurals ("1 item" / "2 items"), date and
  number formats. Copy matches the spec/design exactly where the spec gives it.

## 11. Install and upgrade
- Fresh install vs upgrade from the previous release (migrated data, cached state, flags).

## 12. Integration and regression
- Neighbouring features that share screens, data or navigation (tabs, profile, settings, notifications, payments,
  login): what this change could break; list smoke checks.
- Analytics: each event in the spec/tracking sheet fires once, with the right parameters, at the right moment.
- Previously fixed bugs in linked issues: one regression case each.

## 13. Perceived performance and resilience
- Time to first content on a cold start and a slow network; no endless spinner; scrolling long lists stays smooth.
- Media (images, video, audio) loading, failing and retrying; nothing crashes when media is missing.
