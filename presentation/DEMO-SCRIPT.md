# Demo recording script: CA-5298 "Edit video caption"

Target length: about 4 minutes (the deck's Act 5 slot). The recording becomes `assets/demo/fallback.mp4` for slide 23.

## Why this ticket

[CA-5298 "Allow user to edit the video caption"](https://torilab-ai.atlassian.net/browse/CA-5298) (Story, Closed).

- **AC4: "Save is enabled only when the text has changed."** The audience can judge this at a glance. It maps to one `control_state` checkpoint that Scout can grade.
- It's safe to repeat: the edit is discarded every time, so the account's data never changes and you can do as many takes as you like.
- It runs on both phones. The deck already promises it (slides 16, 18 and 23), and the iOS half passed in rehearsal: driver session `20261130-163339-039628`.

Other tickets looked at:

- **CA-6026** (comment sheet UI): the only saved case left. It passed on 1 Dec, but against a PR #1543 build and only on Android.
- **CA-5291** (video comments): this posts real comments on every take.

## Screen layout (record at 1920×1080)

```
┌──────────────┬───────────────────────────┬──────────────┐
│  scrcpy      │  Claude Code  /  Dashboard │  QuickTime   │
│  Android     │  (switch between them)     │  iPhone      │
│  Samsung S22 │                            │  14 Pro Max  │
└──────────────┴───────────────────────────┴──────────────┘
```

```bash
scrcpy -s RFCTB15BTEW --window-title "Android" --show-touches --stay-awake --always-on-top --no-audio
```

For the iPhone, open QuickTime → File → New Movie Recording, choose the iPhone as the camera, then turn on View → Float on Top.

## Preflight (off camera, about 15 min)

1. **Android:** Samsung `RFCTB15BTEW` on USB. `adb devices -l` should list it as `device`.
2. **iPhone:** "PhucNK" on USB, unlocked, Auto-Lock set to Never. If Scout reports it "not connected", run `xcrun devicectl device info details --device 9519AD77-1AE9-5BD5-886C-6B6B949B330B`.
3. **Both phones:** Twomi UAT 1.20.0, signed in as `hilarious_dog`, at least one posted video, and Do Not Disturb on. Open any fresh TestFlight build once by hand so its "What to Test" sheet doesn't block the run.
4. **Mac:** Do Not Disturb on. Close Slack and mail. Increase the font size in Claude Code. Appium is running. The dashboard is open at [localhost:5173](http://localhost:5173), workspace **Twomi UAT**.
5. **Android saved case: done.** The case is "CA-5298 Edit caption: Save turns on only after a change" (`76ebf8d3…`, rev 4, suite `CA-5298 Demo`). It needs the Android build from branch `chore/CA-5298-account-video-tile-tags`, which gives every profile video tile a `account_video_tile_<n>` resource ID. Dry run `20261202-011619-173182`: **Passed**, 2/2 checkpoints, about 29 s.
   - **Accounts:** Android uses the Android demo account, with hilarious_dog as its avatar. The iPhone uses its own account, because one Twomi login is kicked out when it signs in on a second phone. Accounts are passed for each run only and never saved.
6. **Dry run** both halves end to end once, then reset: no Edit caption screen left open, both apps on Home.

## The script

| Time | On screen | You say | You do |
|---|---|---|---|
| 0:00 | Slide 23 | "Enough slides. Let's watch the fox work." | Switch to the three-window layout. |
| 0:10 | Jira CA-5298, AC4 highlighted | "Here's a real ticket from our sprint: edit a video's caption. Acceptance criterion four: Save turns on only when the text has changed. One rule, two phones." | Scroll to AC4. |
| 0:25 | Dashboard → the CA-5298 case | "Tess already wrote this as a saved case. Two checkpoints: Save is off when the screen opens, and on after an edit." | Open the case and point at the two checkpoints. |
| 0:35 | Terminal panel (on camera) | "We start it from a prompt. One sentence: run the saved case on the Android phone." | Cue `go B`; Claude types prompt B. The Terminal shows it calling `run_test_case`. |
| 0:45–1:40 | Android window | "Scout reads the accessibility tree, not pixels. Profile, the video, the three-dot menu, Edit caption… Save is grey. Now it types… and Save turns on." | Point at the Save button in each state. Keep the Terminal in frame so the progress updates show. |
| 1:40 | Terminal panel (on camera) | "For the iPhone, there's no saved case. Steve just describes what he wants." | Cue `go A`; Claude types prompt A. |
| 1:50–3:00 | Claude Code + iPhone window | "It starts a driver session on the iPhone. Every control in the snapshot has a ref, and it taps by ref. The three-dot button has no name on iOS, so it uses the ref, never a guess. Edit caption. It types… Scout checks Save is on. Then it discards the edit." | Keep the snapshot/ref lines on screen. |
| 3:00 | Dashboard → runs list | "Both runs land in the same place." | Show the two newest runs, Android and iOS, both **Passed**. |
| 3:15 | Run page | "Each verdict comes with its proof: the checkpoint, what Scout saw, the screenshot at that moment, and the full trace." | Open the run, expand the "Save enabled" checkpoint, click its screenshot. |
| 3:40 | Slide 24 | "That's what goes on the pull request." | Go back to the deck. |

### Prompts typed on camera (Claude types them)

You don't type the prompts. The demo-prep Claude session types each one into the app's **Terminal panel** as a fresh Claude Code CLI session, `claude "<prompt>"`, run in this repo, where `.mcp.json` already loads Scout. The recording shows the prompt going in and that session driving the phone.

- **Your cue:** off camera, send the prep session `go B` at 0:35 and `go A` at 1:40. It runs the matching command in the Terminal tab.
- **Framing:** record the Terminal panel in the middle column, not the prep chat. Crop the chat out in editing, or put the Terminal tab in its own window.
- **Permissions:** the new session asks before each Scout tool call. Either approve on camera (this shows the human stays in control), or launch it with `--allowedTools "mcp__scout__*"` so it runs without stopping. Decide before recording.
- **Readability:** use a large terminal font, so the prompt and the first tool calls are readable at 1080p.

Commands the prep session runs (from `/Users/phucnguyen/Documents/scout`):

```bash
claude "Run the saved case \"CA-5298 Edit caption: Save turns on only after a change\" on the Android phone RFCTB15BTEW and tell me the verdict."
```

```bash
claude "On the iPhone (Twomi UAT, com.twomi.app.uat), open my latest video, ••• → Edit caption. Type \"Demo edit\", check Save is enabled, then discard the edit. Use driver mode."
```

## If something goes wrong while recording

| Problem | Recovery |
|---|---|
| Android result **Blocked** `selector_missing` | Cut. The tile label changed again, so fix the selector and redo from 0:25. |
| iPhone "not connected and authorized" | Cut. Run `devicectl … info details` and redo from 1:40. |
| Stale ref or an unexpected sheet | Leave it in: Scout refusing to guess is part of the pitch. Then cut and do a clean take. |
| The CLI session stops on a permission prompt | Approve it on camera, or relaunch with `--allowedTools "mcp__scout__*"`. |
| Any take over 5 min | Trim the waits in editing. Never speed up the verdict or checkpoint moments. |

## After recording

- Save the file as `presentation/assets/demo/fallback.mp4`.
- Add the two run IDs to the rehearsal log in `STORYBOARD.md`.
