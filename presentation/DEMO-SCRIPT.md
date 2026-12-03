# Demo recording script: CA-5254 "Improve the generate video"

The clip is `assets/demo/fallback.mp4` on slide 21 (2:55, 1080p, no sound), recorded 2026-12-03.

## Why this ticket

[CA-5254](https://torilab-ai.atlassian.net/browse/CA-5254) is the ticket on slide 20, and it has a Claude Design prototype.

- The same checks run on both phones.
- It finds real differences: some checks pass, some fail, and the iPhone badge shows `%#@format@`.
- It shows driver mode as it should work: the agent decides from the UI tree, not from screenshots.

Nobody has confirmed the failures as bugs yet. Call them "findings" on stage.

## What the clip shows

| Time | On screen | You say |
|---|---|---|
| 0:00 | The prompt | "One prompt. Two phones. One design file." |
| 0:09 | Android beside the agent's replies (1.3×) | "Scout sends the UI tree, as text. The agent picks the next step from that, and Scout judges each check." |
| 1:13 | iPhone, the same way (1.2×) | "Same prompt, other phone. The badge is broken here, and the tree says so." |
| 2:07 | App and prototype with the recorded verdicts | "Judging looks needs pixels, so the only two images are for the design comparison." |
| 2:21 | Results table and counts | "Thirty-one UI trees. Zero screenshots to choose a step." |
| 2:32 | Dashboard: Android run, design comparison, iPhone run | "Both runs land in the dashboard, with the counts beside the verdict." |

## The prompt

> Test CA-5254 "Improve the generate video" with Scout, in driver mode. First Android (RFCTB15BTEW, com.torilab.twomi.uat), then the iPhone (com.twomi.app.uat).
>
> On each phone, check in this order: on Home, Short videos, the first page is the Winter card and its badge says "1 free video"; Create opens Generate Video; a "Winter Memories" tab sits next to "For you"; tapping a suggested prompt turns Refine on; "Use this idea" opens New video with Drafts and Generate and post.
>
> Decide from the UI tree, not from screenshots. Never tap Generate and post, and don't open the Winter event page.
>
> Then compare Android's Generate Video screen with `Video Generation Current v2 Prototype.dc.html` (screen 2) and record the verdicts.
>
> Finish with one short table: check, Android, iPhone.

## Recording it again

1. Unlock both phones. Relaunch Twomi and open **Short videos** so the Winter card shows. Turn on Do Not Disturb.
2. Android: `scrcpy -s RFCTB15BTEW --no-window --no-audio --stay-awake --show-touches --record=android.mkv`.
3. iPhone: QuickTime → New Movie Recording → choose the iPhone under Screen. Capture that window by its ID with `screencapture -l<id>`; it works from another Space.
4. Run the prompt in a fresh Claude session in its own pop-out window, captured the same way.
5. Add `project` "Twomi" to the prompt so the runs don't file under General.
6. Check the session's `images_viewed` is 0 before editing.
7. The design comparison is recorded after the session ends, so run `sync_run_result` to bring it to the dashboard.

Rules: never spend tickets, stay off the Winter event page (it shows real people), and cut anything private, such as the iPhone's App Library.

## Good to know on stage

- The design's "suggested prompts below Length" difference is not a bug: the New prototype puts them above the box.
- "Home opens on the Winter card" was set up by hand on Android before the take.
- The captions and the results table are typeset from the run.
- The two phones run different builds (Android 1.21.0, iPhone 1.20.0) and different accounts.
