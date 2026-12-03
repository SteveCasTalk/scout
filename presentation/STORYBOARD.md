# "Lazy Teve and the Fox" — Scout presentation storyboard (draft v1)

**Talk:** Thursday · target ~28 min (23 talk + 5 Q&A) · 24 slides · audience: mobile devs + testers
**Tagline:** *Be lazy. Not careless.*
**Through-line:** Teve doesn't become less lazy. He makes his laziness *safe* by letting a fox test the app for him.

Cast
- **Teve**: young, lazy mobile dev. Curly hair, half-rim glasses, big black headphones, olive tee. Catchphrase: "Works on my phone."
- **Scout the Fox**: curious, methodical, carries a magnifying glass and a clipboard. Never lies about a result. (README already names a curious fox as the future mascot.)
- **The Bugs**: small cute-but-annoying critters, one per real failure mode (Samsung Pass popup, notification prompt, consent sheet, stale button, iOS alert).

---

## Act 1 — "Works on my phone" (≈3 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 1 | Title | Teve asleep on keyboard, headphones on; a bug crawls out of his phone, the title types itself | "Lazy Teve and the Fox: how Scout tests Android & iOS for you" |
| 2 | Meet Teve | Teve character card pops in like a game character select. Stats: Coding 9, Self-testing 1, Excuses 10 | Ships fast, tests "later" |
| 3 | Friday 6pm | Teve taps "Merge" → the Jira board fills with bug tickets falling like Tetris blocks | Real failure modes: password-save popup, notification prompt, consent screen, iOS-only layout |
| 4 | Rock bottom | Teve in a pile of tickets: "every fix × 2 platforms × N devices = by hand", then "There has to be a lazier way." | Manual retesting does not scale |
| 5 | The AI shortcut | Teve asks his AI to test the login; it says "Looks good ✅"; five pain cards land, one per beat; caption | Pain points only, before Scout appears: grades its own work, can tap the wrong thing, might spend money, can guess, starts over tomorrow. "Looks good isn't proof." Illustrative, not measured |

## Act 2 — Meet the fox (≈4 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 6 | The idea | A fox pops out of the phone screen with a magnifier | "What if something explored the app *for* me, like a user, and told me the truth?" |
| 7 | AI is the brain, Scout is the body | Architecture diagram: brain ⇄ Scout ⇄ phone; the next move passes through the hands, the screen returns through the eyes; parts land one per beat; caption | Brain = the host agent (driver mode, the default): understands the goal, picks the next move. Body = Scout: reads the screen, taps/types/swipes, refuses unsafe taps, keeps evidence; a saved path replays with no model choosing taps |
| 8 | How the fox sees | Phone screen dissolves into its accessibility tree; labels highlight one by one | Scout reads native accessibility observations, not pixels (the drivers are on slide 7). Unnamed controls ("Button" ×8) make the fox stop: name your controls |
| 9 | One screen, six moves | Six comic panels top to bottom (read, choose, check, act, did I get there?, is the app right?), Blocked / Inconclusive / Failed stamps on the exits, the fox running the dashed track back to the top; a real driver step beside it (the agent's `mobile_tap` by ref, then Scout's three guard checks) and a "who chooses?" card | Every step: fresh read, one action, guards (right app, one target, no money → else Blocked), act and settle, the expected next text (else Inconclusive: a broken path), then the `during_run` checks still open (a failed required check → Failed; a missed click doesn't). Your coding agent chooses the moves in driver mode and asks Scout for each check; a saved path replays its steps |
| 10 | The fox has manners | Fox refuses to tap "Buy coins" / "I agree" and crosses its arms | Guards: purchases, transfers, subscriptions, account deletion; consent screens accepted on test builds unless `allow_consent=false`; app boundary (TestFlight "What to Test" sheet → Blocked) |

## Act 3 — How a test becomes a verdict (≈4 min)

One real case from ticket to verdict, then the rules (where Jev is introduced), then the separate design check. Act tag: "Act 3 · The fox never lies".

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 11 | From ticket to checkpoints | The iOS sign-in acceptance criterion; three checkpoint stickers snap on; a "pick the method" panel; a mustard "who writes it" strip (title spans both columns) | Real iOS case: `password_step` (`classification`, `during_run`), `profile_signed_in` (`text_present` "Follower", `final`), `no_login_prompt` (`text_absent` "Login or Register", `final`), all required; observable only. The ticket says what, the author picks how: exact copy → `text_present`/`text_absent` (CA-5254 AC1 "Generate with prompt", AC9), on/off/picked → `control_state` (AC1 "Generate Video" checked, AC11), varying value → `text_matches`, description only → `classification` until seen. Imports start as `classification` (`build_checkpoints`), a device run swaps in exact checks, a design can draft them |
| 12 | Watch one run get judged | A step timeline with one row per checkpoint (asked · still open → satisfied; finals wait for the last screen); Passed stamp; then the stuck run | Run `20261130-110453-708697`: password_step satisfied 0.97 at step 2, DONE at 5 (a claim), final checks at 6 → Passed (31 s). Run `20261130-110251-571787`: Continue ↔ Back loop stopped, finals not reached → Inconclusive, not Failed |
| 13 | Who says "Passed"? | Left: two rule cards (the walker isn't the judge; exact vs judgment checks). Right: a flowchart, four questions top to bottom to five verdicts; punchline caption | The walker's "DONE" is a claim; the checkpoints are the referee (satisfied / violated / not_observable / not_reached). Exact checks use no model; a judgment goes to Jev (TypeSafe's decision model, introduced here: screen text in, one answer from a fixed list out) and must cite its proof step at ≥ 0.85 (0.92 step 12 → satisfied; 0.62 → `not_observable`). **Passed** = all required satisfied · **Failed** = any required violated (illustrative example, not a run) · **Blocked** = setup missing or a guard stopped the run · **Inconclusive** = anything else · **Execution error** = device/model problem. "I don't know is an answer. A fake pass is not." |
| 14 | Does it look like the design? | The Claude Design prototype and the app screenshot side by side; five criteria tick in (one match, four deviations); a Deviation stamp lands next to the run's own Inconclusive stamp | Real comparison `65c055df7ac1` in run `20261201-094455-024842` (Android, Twomi UAT 1.20.0, creator promo card vs `Exclusive.dc.html` "V2 Creator promo card"). Criteria `same_screen`, `layout`, `copy`, `controls`, `visual_style`, each `match` / `deviation` / `not_comparable` with the element named. Judged by the host model; user content is ignored; recorded beside the run and never changes its status |

## Act 4 — How Teve uses it (≈6 min, the core)

Driver mode first, then saved cases and suites, then the dashboard.

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 15 | Driver mode, the default | Left: Claude Code / Codex + scout-mcp chips, Teve's editor scene, his one sentence. Right: a driver transcript that grows per beat; "Never guesses" stamp | Scout is an MCP server (84 tools). Driver mode is the default: the agent drives, Scout keeps device, guards and evidence and runs no model. `mobile_session_start` → `mobile_snapshot` refs → `mobile_tap` by `@ref` → `STALE_REF` / `AMBIGUOUS_TARGET` fail closed → `mobile_check` (`control_state` "Save" enabled) judged by Scout → Passed (iOS session `20261130-163339-039628`). |
| 16 | Same assistant, with and without Scout | Two columns: the five pains recalled from slide 5, and one Scout answer per beat; punchline caption | By design, not a benchmark; "alone" = an assistant with plain ADB/Appium control and no extra harness. Who says Passed (Scout, literal checks use no model) · the right button (`STALE_REF` / `AMBIGUOUS_TARGET`) · money (`CONSEQUENTIAL_CONTROL`, `APP_BOUNDARY`) · can't tell (`not_observable` → Inconclusive) · tomorrow (evidence files, saved path replays the same steps). A check nobody wrote isn't checked |
| 17 | Cases, suites and both phones | Left: a case card with checkpoint stickers. Right: the suite run streaming in; one check on two phones; the compare strip | Case `TC-5298-10` (two final, required checkpoints; rules from Act 3, max 12, ≥1 required). `run_test_suite` on `CA-5298 LIVE` (23 cases; also `CA-4797 Idol fanclub`, 79), real latest statuses. `TC-5298-09` "Save" enabled: Android saved case Passed, iOS driver session Passed (saved typed paths are Android-only); same dashboard and evidence. `compare_platform_runs` once a case is saved on both platforms |
| 18 | Servers have bad days | The fox runs the same case through 3 doors: success / empty / error | Network sandbox (mitmproxy fixtures), scenario matrix with per-variant checkpoints |
| 19 | The dashboard | The dashboard screenshot and the fox raising a paw for a high five | Runs, every step (what was tapped, what Scout checked, timing), evidence, human review; second opinions sit beside Scout's verdict and never overwrite it |
| 20 | One prompt, the whole story | Teve’s one-line prompt; four phases (Understand, Write, Prove, Report) reveal one per click; every stage is a button that opens its details (what it does, Scout tools, where you decide, marked with a raised hand); a mustard “you get” strip | The CA-5254 + Winter Memories breakdown: setup, story, design, cases (import dry run), design checks, driver-mode exploration, suite on Android then iOS, design comparison, platform comparison, triage, report. Human gates: device, import, drafted checks, spending taps, Jira posts. AC9 (Android only) and AC1 (both phones) are real results from 30 Nov–1 Dec |

## Act 5 — Proof: live demo (≈4 min) + Friday again (≈1 min) · Close (≈1 min)

| # | Slide | Visual / animation | What it says (precise) |
|---|---|---|---|
| 21 | Demo | CA-5254 in driver mode on Android, then iPhone → design comparison → dashboard. Pre-recorded clip (2:55) | Run from the real repo |
| 22 | Friday 6 PM, again | Teve's Friday 6pm, redone: finishes → fox walks both phones → green, and the PR card with its evidence → "very good at attaching proof" → merge → he leaves on time | PR evidence from run `20261120-092551-972081`: `TC-5254-56` Passed, 3/3 checkpoints, 8 steps, 30.8 s, 7 screenshots, `result.json` / `trace.json` / `jev-output.json`, recording when switched on |
| 23 | Start in 3 steps | Fox holding a 3-item checklist | `docs/onboarding.md` → Appium setup → add `scout-mcp` to your agent |
| 24 | Ending | Teve asleep again, but the fox is on watch with the clipboard | **Be lazy. Not careless.** |

---

## Asset list (Codex image generation)

Workflow: generate the Teve character sheet first, approve it, then pass it as a reference image (`-i`) to every later scene so Teve stays consistent.

1. `teve-sheet.png`: Teve character turnaround (front, 3/4, side) + 6 expressions (sleepy, smug, panicked, defeated, amazed, happy)
2. `fox-sheet.png`: Scout the Fox turnaround + poses (magnifier, clipboard, arms crossed, stamping, high-five)
4. `bugs-sheet.png`: 5 bug critters, each labeled by failure mode, transparent background
5. Scenes: title (sleeping), ticket avalanche, rock bottom, fox emerges from phone, ending
6. Props: verdict stamps ×5, case cards, Android + iPhone frames, conveyor belt

## Decisions (2026-11-30)
- **Format:** animated HTML deck, built for two modes from the same source:
  - **Live mode:** presenter advances with arrow keys / clicker; each slide's animations play as "beats" on click.
  - **Film mode:** `?autoplay` plays every slide on a timeline synced to a per-slide narration script + voice track (TTS), then recorded to MP4.
- **Language:** English.
- **Demo:** live on real Android + iOS, with a pre-recorded MP4 fallback embedded in slide 21.
- **Art style:** **comic / manga** (bold ink lines, screentone, light color wash). Reference sheet: `assets/style-test/steve-comic.png`. Every later asset is generated with this sheet attached.

- **Narration:** you generate the audio with your own voice box from `NARRATION.md` / `narration/*.txt`. Save each audio file next to its text file with the same name.
- **Live demo app:** Custom Avatar (Twomi UAT), workspace "Twomi UAT", suites `CA-5298 LIVE` (23 cases) and `CA-4797 Idol fanclub` (79), all Android.
- **Demo devices (physical):** emulators dropped. `Twomi_Idol_Check` hung on boot twice because its snapshot is incompatible.
  - Android: Samsung SM-S906E `RFCTB15BTEW`, Android 16, Twomi `com.torilab.twomi.uat` 1.20.0-UAT. The USB connection dropped once, so check the cable.
  - iOS: iPhone 14 Pro Max `00008120-001A74E23E92201E`, iOS 27.2.1, Twomi UAT `com.twomi.app.uat` 1.20.0, a local build of the accessibility branch (PR #1218), team `75B4Z52ATV`. Its tunnel drops when the phone locks, so set Auto-Lock to Never for the demo.

### Rehearsal log
- 2026-11-30 · Android · `TC-5298-09` rev 14 · run `20261130-004526-041854` → **Blocked** (`selector_missing`). `hilarious_dog` was verified signed in. The "Video by Hilarious Dog, Blue" tile wasn't found: visible tiles read "Video by Hilarious Dog, 0 views" (8 videos, 3 visible). This is test data or a label change, not an app failure. Fix the case or pick another before the demo. Good real material for slide 11 ("Blocked, not Failed").
- 2026-11-30 · iOS · first attempt not started: the device tunnel dropped. `xcrun devicectl device info details` reconnected it.
- 2026-11-30 · iOS · run `20261130-004825-044446` → **Execution error** (`runner_error`, "XCUITest session could not start"). Root cause, from a direct Appium session request (supplemental diagnostic, not Scout coverage): the XCUITest driver isn't installed in `tooling/appium/.appium`. Only `uiautomator2@8.7.0` is there. Fix: install `xcuitest@12.13.3` per `docs/ios-appium.md`, then restart the running Appium server (pid 23233 on port 4723). A WebDriverAgent runner (`com.facebook.WebDriverAgentRunner.xctrunner`) is already on the phone.
- 2026-11-30 · iOS setup fixes:
  - Installed `xcuitest@12.13.3`. The driver doctor reports 0 required fixes; `applesimutils` is optional and only needed for simulators.
  - Restarted Appium.
  - Retry run `20261130-005202-834750` → **Execution error**: `xcodebuild` code 65. Cause: `SCOUT_IOS_TEAM_ID` was empty in `.env`, and Xcode said WebDriverAgent "requires a development team".
  - Set `SCOUT_IOS_TEAM_ID=YC7G67SKRA` (the team on both signing certificates). A build-only WebDriverAgent compile for the iPhone with that team **succeeded**.
  - **Pending:** reload the Scout MCP server so it picks up the new value, then retry.
- 2026-11-30 · iOS · after the Scout MCP reload, run `20261130-005602-611397`: the XCUITest session **started** (signing fixed). It then ended **Blocked** (`execution_blocked`): the foreground was `com.apple.ios.StoreKitUIService`, TestFlight's first-launch "What to Test" sheet for Twomi 1.21.0. Scout correctly refused to act outside the target app. Fix: tap **Continue** once by hand. Before Thursday, open each fresh TestFlight build once yourself. This makes a good live example for slide 8 ("stays inside your app").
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
- 2026-11-30 · iOS · demo prompt run `20261130-163109-351141` → **Inconclusive** (`path_not_reached`): the video player's `•••` button has no accessibility name ("Button"), so the fox stopped instead of guessing. It's left unnamed on purpose: naming UIButtons would change AIAAnalyticsKit's `button_tapped` IDs. Used on slide 11.
- 2026-11-30 · iOS · demo in driver mode, run `20261130-163339-039628` → **Passed**: `•••` → Edit caption → type "Demo edit" → checks "Edit caption" shown and "Save" enabled. The edit was discarded. Used on slides 16 and 18.
- 2026-11-30 · Scout · iOS taps sped up (4e7eafb): 3.5 s → 2.9 s per driver tap.
- 2026-11-30 · iOS · signed in as `hilarious_dog` (account from the prompt) in driver session `20261130-164520-669989` → **Passed**. The phone now uses the same account as the Android demo.
- iPhone tunnel tip: when Scout says the iPhone is "not connected and authorized", run `xcrun devicectl device info details --device 9519AD77-1AE9-5BD5-886C-6B6B949B330B` to reopen the connection.

- **iOS demo device:** your physical iPhone 14 Pro Max ("PhucNK", paired, Developer Mode), with Twomi UAT `com.twomi.app.uat` 1.20.0 built locally from the accessibility branch.

## Deck status (2026-12-01)
- `index.html` contains all 24 slides (restructured from 29 so each idea is introduced once; “From prompt to phone” (added 2026-12-01) was merged into slide 7 on 2026-12-02; slide 5 “The AI shortcut”, slide 7 “AI is the brain, Scout is the body” and slide 16 “Same assistant, with and without Scout” added 2026-12-02). Every slide's beat count matches its `narration/*.txt`, and each was checked at 1280×720 and 1024×768 with every beat revealed.
- Merges: slide 11 = old 11 + 12 · slide 13 = old 10 + 14 + 15 · slide 15 = old 17 + 18 · slide 17 = old 20 + 21 + 9 · slide 22 = old 19 + 27. "The fox has manners" moved from Act 5 to slide 10.
- Real data used:
  - slide 8: Twomi Android accessibility labels
  - slide 9: driver step from iOS driver session `20261203-004817-328877`, step 2
  - slide 10: the TestFlight "What to Test" sheet that stopped run `20261130-005602-611397` as Blocked
  - slides 11 and 12: the iOS sign-in case, run `20261130-110453-708697` (Passed) and `20261130-110251-571787` (Inconclusive, loop stopped); slide 11 also uses CA-5254 AC1, AC9 and AC11 checkpoints from the Twomi UAT workspace
  - slide 13: real checkpoint results from runs `20261130-104952-833485` (0.92, step 12) and `20261120-092252-901224` (0.62 → not_observable), plus the Blocked, Inconclusive (unnamed iOS `•••`) and Execution error runs of 30 Nov
  - slide 14: design comparison `65c055df7ac1` from run `20261201-094455-024842` (prototype vs app screenshot)
  - slide 15: refs, refusal and checks from the iOS driver session `20261130-163339-039628`
  - slide 17: saved case `TC-5298-10`, suites `CA-5298 LIVE` / `CA-4797 Idol fanclub`, `TC-5298-09` on Android plus the iOS driver session
  - slide 19: dashboard screenshot and counts
  - slide 20: the CA-5254 + Winter Memories pipeline breakdown
  - slide 21: Twomi 1.21.0 on Android, 1.20.0 on iPhone
  - slide 22: passed run `20261120-092551-972081` as the PR's evidence
- Optional: regenerate `assets/scenes/friday-again.png`, whose wall clock reads about 12:00 rather than 6:00.

## Still open
- **iOS demo is driven, not prompted:** the `•••` icon has no accessibility name, so a prompt run stops there. Naming it needs a separate analytics ID in AIAAnalyticsKit (iOS-core), so the UIButton label can change without changing `button_tapped`.
- **Optional:** save an iOS copy of the case so `compare_platform_runs` can back slide 17's fourth beat with a real report. It needs a saved case on each platform with a shared scenario key.
- **Before Thursday:** set Auto-Lock to Never and keep the iPhone on USB. The CoreDevice tunnel drops when the phone locks.
- 2026-12-02 · Rebuilt the Android demo case "CA-5298 Edit caption: Save turns on only after a change" (`76ebf8d3…`, rev 4, suite `CA-5298 Demo`). Profile video tiles all read "Video by Hilarious Dog, 0 views", so a typed path couldn't pick one. Fix on Android branch `chore/CA-5298-account-video-tile-tags` (based on `release/1.20.0`; not yet committed): every tile gets a test tag, `account_video_tile_<n>`, exposed as a resource ID. Dry run `20261202-011619-173182` → **Passed** 2/2.
- 2026-12-02 · iOS now uses its own demo account (avatar `elsa_8`): a Twomi login signs out of the other phone when it signs in on a second one. iOS shows the disabled Save only as text, not as a control, so "Save disabled" is `not_observable` there (`20261202-011752-026354`). The iOS prompt checks "Save enabled" only.
- 2026-12-02 · Recorded take 4 (`assets/demo/take4.mp4`, 4:00): Android `20261202-013157-311545` **Passed**, iOS driver session `20261202-013141-792924` **Passed**. Not final: the Terminal panel showed an older tab, so the prompts aren't visible; there is a private search bar and a macOS update banner; Chrome covers the mirrors after 1:50.
- 2026-12-02 · Demo switched to CA-5935 (Android) / CA-5954 (iOS), "Should display only 3 cover images" (Live TV show short clips). Recorded as segments and joined into `assets/demo/fallback.mp4` (4:17): intro, Android prompt + phone, iOS prompt + phone, dashboard tour, outro.
  - Android: `20261202-025300-966533` **Passed** 8/8; design comparison: Edit screen matches the Short Clips prototype except the timeline ticks every 5 s (design 10 s).
  - iOS: `20261202-030018-071641` **Passed** 5/5; design comparison: one deviation, the back button has an outline and shadow. iOS exposes no selected state on the cover frames, so "frame 2 selected" is from screenshots, not a Scout check.
  - iOS used the Android login (it owns the "AI-Made Art and Music" show); a Twomi login signs out of the other phone, so the phones were recorded one at a time.
- 2026-12-03 · Demo switched to CA-5254 "Improve the generate video", driver mode on both phones, `assets/demo/fallback.mp4` (2:55). The previous clip (CA-5935 / CA-5954) is kept locally as `assets/demo/fallback-2026-12-02.mp4`.
  - Android 1.21.0: `20261203-004645-812570` **Failed**, 4 of 6 checks met; UI tree read 18 times, 0 images viewed. Design comparison `a85c26cd9706`: 2 match, 3 deviations.
  - iPhone 1.20.0: `20261203-004817-328877` **Failed**, 3 of 6 checks met; UI tree read 13 times, 0 images viewed.
  - Not used: take 1 (`20261203-000914-262638`, `20261203-001059-937066`; the agent took 19 screenshots) and take 2 (`20261203-003159-724921`, `20261203-003830-266189`; it lost the Winter card).
  - The failures are findings; the team has not confirmed them as bugs.
