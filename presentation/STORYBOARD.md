# "Lazy Steve and the Fox" — Scout presentation storyboard (draft v1)

**Talk:** Thursday · target ~27 min (22 talk + 5 Q&A) · audience: mobile devs + testers
**Tagline:** *Be lazy. Not careless.*
**Through-line:** Steve doesn't become less lazy. He makes his laziness *safe* by letting a fox test the app for him.

Cast
- **Steve**: young, lazy mobile dev. Curly hair, half-rim glasses, big black headphones, olive tee. Catchphrase: "Works on my phone."
- **Scout the Fox**: curious, methodical, carries a magnifying glass and a clipboard. Never lies about a result. (README already names a curious fox as the future mascot.)
- **Tess the Tester**: Steve's QA teammate. Holds an Android in one hand and an iPhone in the other. Not amused at first.
- **The Bugs**: small cute-but-annoying critters, one per real failure mode (Samsung Pass popup, notification prompt, consent sheet, stale button, iOS alert).

---

## Act 1 — "Works on my phone" (≈3 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 1 | Title | Steve asleep on keyboard, headphones on; a bug crawls out of his phone, the title types itself | "Lazy Steve and the Fox: how Scout tests Android & iOS for you" |
| 2 | Meet Steve | Steve character card pops in like a game character select. Stats: Coding 9, Self-testing 1, Excuses 10 | Ships fast, tests "later" |
| 3 | Friday 6pm | Steve taps "Merge" → the Jira board fills with bug tickets falling like Tetris blocks | Real failure modes: password-save popup, notification prompt, consent screen, iOS-only layout |
| 4 | Enter Tess | Tess slides in holding two phones, a counter ticks "Bugs reopened: 47" | Manual retest on 2 platforms × N devices does not scale |
| 5 | Rock bottom | Steve in a pile of tickets: "There has to be a lazier way." | The problem statement |

## Act 2 — The Fox arrives (≈4 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 6 | The idea | A fox pops out of the phone screen with a magnifier | "What if something explored the app *for* me, like a user, and told me the truth?" |
| 7 | How the fox sees | Phone screen dissolves into its accessibility tree; labels highlight one by one | Scout reads native accessibility observations via Appium (UiAutomator2 on Android, XCUITest on iOS), not pixels |
| 8 | Observe → Choose → Act | Looping 3-step animation, fox walking the circle | Jev picks an indexed operation + target; Scout re-observes before every action |
| 9 | One case, two phones | Same check card splits into Android + iPhone lanes, both go green | Same checks, dashboard and evidence: a saved case on Android, a driver session on iOS (saved typed paths are Android-only). `compare_platform_runs` once a case is saved on both platforms |

## Act 3 — The fox never lies (≈4 min)

Right after the concept: how a case is verified and how pass / fail is decided, on one real case, plus the separate design check.

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 10 | The walker isn't the judge | Two panels: the walking fox says "DONE!" (stamped "a claim, not a verdict"); the referee fox with the clipboard | Jev only chooses actions. Checkpoints are checked after every step against the observed screen; in driver mode Scout judges each `mobile_check` on a fresh screen |
| 11 | From ticket to checkpoints | The acceptance criterion card; three checkpoint stickers snap on | Real iOS case: `password_step` (judgment, `during_run`), `profile_signed_in` (`text_present` "Follower", `final`), `no_login_prompt` (`text_absent` "Login or Register", `final`), all required. Observable only; missing starting conditions → Blocked |
| 12 | Who picks the method? | The CA-5254 AC1 ticket card; its two checkpoint stickers; a "pick the method" panel; a mustard "who writes it" strip | The ticket gives the expectation; the author picks the method. Real AC1 checks: `control_state` "Generate Video" checked, `text_present` "Generate with prompt". Rules: exact copy → `text_present`/`text_absent` (AC9), on/off/picked → `control_state` (AC11), varying value → `text_matches`, description only → `classification` until seen. Imports start as `classification` (`build_checkpoints`), a device run swaps in exact checks, a design can draft them |
| 13 | Watch one run get judged | A step timeline; checkpoint ticks appear where they were proved; Passed stamp; then the stuck run | Run `20261130-110453-708697`: password_step satisfied 0.97 at step 2, DONE at 5, final checks at 6 → Passed (31 s). Run `20261130-110251-571787`: Continue ↔ Back loop stopped, finals not reached → Inconclusive, not Failed |
| 14 | How a verdict is decided | Two judges: literal checks (no model) and Jev judgment that must cite its proof step; a weak judgment is stamped not_observable; required checkpoints roll up to the verdict | Literal checks are exact; Jev must cite a step at ≥ 0.85 confidence or the checkpoint is `not_observable`; any required violated → Failed, all satisfied → Passed, otherwise Inconclusive |
| 15 | Five honest verdicts | Rubber stamps slam down one at a time | **Passed** = required checkpoints satisfied · **Failed** · **Blocked** = starting conditions missing · **Inconclusive** = "DONE" without proof · **Execution error** = device/model problem |
| 16 | Does it look like the design? | The Claude Design prototype and the app screenshot side by side; five criteria tick in (one match, four deviations); a Deviation stamp lands next to the run's own Inconclusive stamp | Real comparison `65c055df7ac1` in run `20261201-094455-024842` (Android, Twomi UAT 1.20.0, creator promo card vs `Exclusive.dc.html` "V2 Creator promo card"). Criteria `same_screen`, `layout`, `copy`, `controls`, `visual_style`, each `match` / `deviation` / `not_comparable` with the element named. Judged by the host model; user content is ignored; recorded beside the run and never changes its status |

## Act 4 — Two ways to use the fox (≈7 min, the core)

Split screen: **Steve's path (Dev)** on the left, **Tess's path (Tester)** on the right. They meet in the middle at the dashboard.

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 17 | Dev path: test from your editor | Steve in Claude Code / Codex typing one sentence; phone on the desk starts moving on its own | Scout is an MCP server (75 tools). `run_mobile_test_from_prompt` with package + serial + a bounded `max_steps` |
| 18 | Dev path: driver mode | The coding agent "holds the leash", fox does the walking: snapshot → `@ref` → tap → new snapshot | `mobile_session_start` / `snapshot` / `tap` / `wait` / `session_end`. Refs fail closed: `STALE_REF`, `AMBIGUOUS_TARGET`. No model inside Scout |
| 19 | Dev path: self-test before PR | Steve's PR gets a green evidence badge instead of a bug avalanche | Evidence: `result.json`, `trace.json`, screenshots, MP4 clips |
| 20 | Tester path: cases with checkpoints | Tess writes a case card; checkpoints snap onto it like stickers | Checkpoints as Tess's promises; how they're judged is Act 3. Max 12, ≥1 required |
| 21 | Tester path: suites & regressions | Cards stack into a suite, run overnight, Tess sleeps (role reversal joke) | Saved cases/suites, revisions, `run_test_suite`, async progress |
| 22 | Tester path: sandbox & matrix | The fox runs the same case through 3 doors: success / empty / error | Network sandbox (mitmproxy fixtures), scenario matrix with per-variant checkpoints |
| 23 | They meet: dashboard | Steve and Tess high-five over the dashboard | Runs, per-step Jev decisions (probabilities, confidence, latency), evidence, human review; second opinions sit beside Scout's verdict and never overwrite it |
| 24 | One prompt, the whole story | Steve’s one-line prompt; four phases (Understand, Write, Prove, Report) reveal one per click; every stage is a button that opens its details (what it does, Scout tools, where you decide, marked with a raised hand); a mustard “you get” strip | The CA-5254 + Winter Memories breakdown: setup, story, design, cases (import dry run), design checks, driver-mode exploration, suite on Android then iOS, design comparison, platform comparison, triage, report. Human gates: device, import, drafted checks, spending taps, Jira posts. AC9 (Android only) and AC1 (both phones) are real results from 30 Nov–1 Dec |

## Act 5 — Under the hood (≈2 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 25 | The fox won't buy stuff | Fox refuses to tap "Buy coins" / "I agree" and crosses its arms | Guards: purchases, transfers, subscriptions, account deletion, consent, app boundary, iOS alerts |
| 26 | The pipeline | A conveyor belt of nodes: setup → step loop → teardown, guards light up as the fox passes | Every run is a pipeline of inspectable, pluggable nodes (`scout nodes`) |
| 27 | The bugs, defeated | Each Act 1 bug gets its counter: popups auto-silenced and restored, prompts handled, repeats detected | Autofill/credential providers disabled and restored, notification permission handled, repeat-action detection |

## Act 6 — Live demo (≈4 min) + close (≈1 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 28 | Demo | Live: saved case on Android + driver session on iOS → dashboard. Pre-recorded MP4 fallback | Run from the real repo |
| 29 | Before / after | Steve's Friday 6pm, redone: merge → green evidence → he leaves on time | |
| 30 | Start in 3 steps | Fox holding a 3-item checklist | `docs/onboarding.md` → Appium setup → add `scout-mcp` to your agent |
| 31 | Ending | Steve asleep again, but the fox is on watch with the clipboard | **Be lazy. Not careless.** |

---

## Asset list (Codex image generation)

Workflow: generate the Steve character sheet first, approve it, then pass it as a reference image (`-i`) to every later scene so Steve stays consistent.

1. `steve-sheet.png`: Steve character turnaround (front, 3/4, side) + 6 expressions (sleepy, smug, panicked, defeated, amazed, happy)
2. `fox-sheet.png`: Scout the Fox turnaround + poses (magnifier, clipboard, arms crossed, stamping, high-five)
3. `tess-sheet.png`: Tess the Tester (fictional, two phones)
4. `bugs-sheet.png`: 5 bug critters, each labeled by failure mode, transparent background
5. Scenes: title (sleeping), ticket avalanche, rock bottom, fox emerges from phone, Steve + Tess high-five, ending
6. Props: verdict stamps ×5, case cards, Android + iPhone frames, conveyor belt

## Decisions (2026-11-30)
- **Format:** animated HTML deck, built for two modes from the same source:
  - **Live mode:** presenter advances with arrow keys / clicker; each slide's animations play as "beats" on click.
  - **Film mode:** `?autoplay` plays every slide on a timeline synced to a per-slide narration script + voice track (TTS), then recorded to MP4.
- **Language:** English.
- **Demo:** live on real Android + iOS, with a pre-recorded MP4 fallback embedded in slide 28.
- **Art style:** **comic / manga** (bold ink lines, screentone, light color wash). Reference sheet: `assets/style-test/steve-comic.png`. Every later asset is generated with this sheet attached.

- **Narration:** you generate the audio with your own voice box from `NARRATION.md` / `narration/*.txt`. Save each audio file next to its text file with the same name.
- **Live demo app:** Custom Avatar (Twomi UAT), workspace "Twomi UAT", suites `CA-5298 LIVE` (23 cases) and `CA-4797 Idol fanclub` (79), all Android.
- **Demo devices (physical):** emulators dropped. `Twomi_Idol_Check` hung on boot twice because its snapshot is incompatible.
  - Android: Samsung SM-S906E `RFCTB15BTEW`, Android 16, Twomi `com.torilab.twomi.uat` 1.20.0-UAT. The USB connection dropped once, so check the cable.
  - iOS: iPhone 14 Pro Max `00008120-001A74E23E92201E`, iOS 27.2.1, Twomi UAT `com.twomi.app.uat` 1.20.0, a local build of the accessibility branch (PR #1218), team `75B4Z52ATV`. Its tunnel drops when the phone locks, so set Auto-Lock to Never for the demo.

### Rehearsal log
- 2026-11-30 · Android · `TC-5298-09` rev 14 · run `20261130-004526-041854` → **Blocked** (`selector_missing`). `hilarious_dog` was verified signed in. The "Video by Hilarious Dog, Blue" tile wasn't found: visible tiles read "Video by Hilarious Dog, 0 views" (8 videos, 3 visible). This is test data or a label change, not an app failure. Fix the case or pick another before the demo. Good real material for slide 15 ("Blocked, not Failed").
- 2026-11-30 · iOS · first attempt not started: the device tunnel dropped. `xcrun devicectl device info details` reconnected it.
- 2026-11-30 · iOS · run `20261130-004825-044446` → **Execution error** (`runner_error`, "XCUITest session could not start"). Root cause, from a direct Appium session request (supplemental diagnostic, not Scout coverage): the XCUITest driver isn't installed in `tooling/appium/.appium`. Only `uiautomator2@8.7.0` is there. Fix: install `xcuitest@12.13.3` per `docs/ios-appium.md`, then restart the running Appium server (pid 23233 on port 4723). A WebDriverAgent runner (`com.facebook.WebDriverAgentRunner.xctrunner`) is already on the phone.
- 2026-11-30 · iOS setup fixes:
  - Installed `xcuitest@12.13.3`. The driver doctor reports 0 required fixes; `applesimutils` is optional and only needed for simulators.
  - Restarted Appium.
  - Retry run `20261130-005202-834750` → **Execution error**: `xcodebuild` code 65. Cause: `SCOUT_IOS_TEAM_ID` was empty in `.env`, and Xcode said WebDriverAgent "requires a development team".
  - Set `SCOUT_IOS_TEAM_ID=YC7G67SKRA` (the team on both signing certificates). A build-only WebDriverAgent compile for the iPhone with that team **succeeded**.
  - **Pending:** reload the Scout MCP server so it picks up the new value, then retry.
- 2026-11-30 · iOS · after the Scout MCP reload, run `20261130-005602-611397`: the XCUITest session **started** (signing fixed). It then ended **Blocked** (`execution_blocked`): the foreground was `com.apple.ios.StoreKitUIService`, TestFlight's first-launch "What to Test" sheet for Twomi 1.21.0. Scout correctly refused to act outside the target app. Fix: tap **Continue** once by hand. Before Thursday, open each fresh TestFlight build once yourself. This makes a good live example for slide 25 ("stays inside your app").
- 2026-11-30 · iOS · run `20261130-005719-567769` → **Inconclusive** (`path_not_reached`). Twomi on the iPhone is **signed out** (Verify Your Email screen). Jev tapped the terms sentence (a static label), nothing changed, and the repeat guard stopped the run.
- 2026-11-30 · iOS · run `20261130-005758-914129` (sign-in attempt, `allow_consent=true`, `.env` account) → **Execution error**: "Refusing to send a password or verification code to the MCP host model".
  - Root cause, a **Scout capability gap**: the iOS email field is exposed as label `TextField`, because `ios_device`/`appium_device` don't read XCUITest `placeholderValue` ("Enter your email").
  - `Agent.credential_for` therefore can't map it to the email credential. It only matches label keywords or the exact screen text "Enter your email address".
  - The step text "verification code" then matched `PRIVATE_CODE_FIELD`. No account value was sent anywhere.
  - Workaround for the demo: sign in to Twomi on the iPhone once by hand. Login persists across relaunches.
- 2026-11-30 · iOS demo plan: add accessibility identifiers to Twomi's iOS sign-in screens on a branch from the latest 1.21.0, which is `origin/feature/CA-5236-in-app-survey` @ 8252748b. There's no `release/1.21.0`, and that branch is 62 commits behind `release/1.20.0`. Targets:
  - `Modules/VerifyEmail/VerifyEmailViewController.swift`: `emailTextField` and `agreeButton`.
  - `Modules/SignInWithPw/SignInWithPwViewController.swift`: `passwordTextField` and `signInButton`.
  - Both use `JVFloatLabeledTextField`, whose placeholder iOS accessibility doesn't expose. The app already uses snake_case `accessibilityIdentifier`s elsewhere (e.g. `button_icon_back`).
  - Local build blockers on this Mac: it has never built the app. `Pods/` and `Generated/Strings+Generated.swift` are missing, `swiftgen` isn't installed, and `com.customavatar.app.uat` is likely provisioned under team `34WZ4VHM89`, while this Mac only has signing identities for `YC7G67SKRA`. The Firebase build phase rejects any other bundle ID.
- 2026-11-30 · iOS · unblocked. Installed the 1.20.0 UAT build with accessibility labels, and fixed Scout's iOS keyboard and placeholder handling (f20c880). Model-driven sign-in passed.
- 2026-11-30 · iOS · demo prompt run `20261130-163109-351141` → **Inconclusive** (`path_not_reached`): the video player's `•••` button has no accessibility name ("Button"), so the fox stopped instead of guessing. It's left unnamed on purpose: naming UIButtons would change AIAAnalyticsKit's `button_tapped` IDs. Used on slide 15.
- 2026-11-30 · iOS · demo in driver mode, run `20261130-163339-039628` → **Passed**: `•••` → Edit caption → type "Demo edit" → checks "Edit caption" shown and "Save" enabled. The edit was discarded. Used on slides 9 and 17.
- 2026-11-30 · Scout · iOS taps sped up (4e7eafb): 3.5 s → 2.9 s per driver tap.
- 2026-11-30 · iOS · signed in as `hilarious_dog` (account from the prompt) in driver session `20261130-164520-669989` → **Passed**. The phone now uses the same account as the Android demo.
- iPhone tunnel tip: when Scout says the iPhone is "not connected and authorized", run `xcrun devicectl device info details --device 9519AD77-1AE9-5BD5-886C-6B6B949B330B` to reopen the connection.

- **iOS demo device:** your physical iPhone 14 Pro Max ("PhucNK", paired, Developer Mode), with Twomi UAT `com.twomi.app.uat` 1.20.0 built locally from the accessibility branch.

## Deck status (2026-11-30)
- `index.html` contains all 31 slides. Every slide's beat count matches its `narration/*.txt`, and each was checked at 1280×720 with every beat revealed.
- Real data used:
  - slide 7: Twomi Android accessibility labels
  - slide 8: Jev decision from run `20261119-151055-012781`
  - slide 19: passed run `20261120-092551-972081`
  - slides 20–21: saved cases and suites
  - slide 23: dashboard screenshot and counts
  - slide 14: real checkpoint results from runs `20261130-104952-833485` (0.92, step 12) and `20261120-092252-901224` (0.62 → not_observable)
  - slide 15: today's Blocked, Inconclusive and Execution error runs
  - slide 12: CA-5254 AC1, AC9 and AC11 checkpoints from the Twomi UAT workspace
  - slide 16: design comparison `65c055df7ac1` from run `20261201-094455-024842` (prototype vs app screenshot)
  - slide 26: `scout nodes` (46 nodes, 17 guards)
  - slides 10, 11 and 13: the iOS sign-in case, run `20261130-110453-708697` (Passed) and `20261130-110251-571787` (Inconclusive, loop stopped)
- Narration changes: slide 18 (screen recording is opt-in), slide 27 (real phones, not an emulator; saved case on Android, driver session on iOS), slide 9 (the same checks, run the way each platform supports today) and slide 7 (a new fourth beat: name your controls).
- Real iOS data: slide 17 (driver session refs and checks), slide 15 (the unnamed `•••` Inconclusive) and slide 27 (Twomi 1.20.0).
- Still to add: `assets/demo/fallback.mp4` (the recorded demo run). Slide 1's title art was regenerated with a natural sleeping pose. Optional: regenerate `assets/scenes/friday-again.png`, whose wall clock reads about 12:00 rather than 6:00.

## Still open
- **Record the fallback MP4** (`assets/demo/fallback.mp4`): Android saved case `TC-5298-09` plus the iOS driver session (`•••` → Edit caption → type → Save enabled), with both results in the dashboard.
- **iOS demo is driven, not prompted:** the `•••` icon has no accessibility name, so a prompt run stops there. Naming it needs a separate analytics ID in AIAAnalyticsKit (iOS-core), so the UIButton label can change without changing `button_tapped`.
- **Optional:** save an iOS copy of the case so `compare_platform_runs` can back slide 9's last beat with a real report. It needs a saved case on each platform with a shared scenario key.
- **Before Thursday:** set Auto-Lock to Never and keep the iPhone on USB. The CoreDevice tunnel drops when the phone locks.
