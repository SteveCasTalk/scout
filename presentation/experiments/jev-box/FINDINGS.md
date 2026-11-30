# Experiment: can Jev find controls that accessibility can't name?

**Date:** 2026-11-30.
**Kind:** a one-off probe of the TypeSafe API. This is a synthetic test against a saved screenshot, **not Scout coverage** and not an on-device run.

- **Input:** iOS screenshot `runner-output/20261130-005719-567769/000.png` (Twomi-UAT 1.21.0, "Verify Your Email" screen, iPhone 14 Pro Max, 1290×2796 px). Resized to 723×1568 for Jev's size limits.
- **Why:** on iOS this email box is exposed to Scout only as `TextField`, so Scout's credential provider couldn't recognize it and stopped sign-in (run `20261130-005758-914129`).
- **Request:** one call to `POST /v1/systemone` with model `jev-latest` (answered by `jev-1.14.0`) and header `TypeSafe-Danger-Zone-Images: true`. 7 questions over one image, built by `probe.py`. The full request (without image bytes) and the answers are in `result-1.json`.
- **Cost:** 513 ms; 3,524 input tokens and 130 output tokens.

## Results

Coordinates are in screenshot pixels. "Actual" is my reading of the screenshot.

| Question | Jev answer | Actual | Verdict |
|---|---|---|---|
| Email field present? (yes/no) | 0.99 | yes | correct |
| Email field location | box (103,1118)–(1187,1314), conf 0.93; tap (645,1216) = 215,405 pt | field ≈ (98,1137)–(1197,1313) | correct; tap point is inside the field |
| "Agree and Continue" location | box (64,2460)–(1213,2628), conf 0.93 | button ≈ (63,2474)–(1232,2638) | correct |
| "Agree and Continue" enabled? | 0.02 | greyed out (disabled until an email is typed) | correct |
| Back button location (small target) | box (52,224)–(206,336), conf 0.88 | circle ≈ (60,178)–(194,311) | box sits ~40 px low; tap point (129,280) is still inside the circle |
| Password field present? (negative control) | 0.02 | no | correct |
| Password field location (negative control) | box over the email field, conf 0.17 | none exists | Box always answers. The presence check and the low confidence both flag it. |

Image: `verify-email-boxes.png`. Colors: green = email, blue = Agree and Continue, orange = back, thin red = the password "box" that doesn't exist. Filled squares mark the computed tap points.

## What this says

- Jev's Box found the unlabeled email field, the disabled button and the back icon on a real Twomi screen, in about half a second.
- The negative control matters. Box placed a "password field" on the email box anyway. Only the paired presence question (0.02) keeps code from typing a password there. Any vision fallback must gate every Box on its presence question.
- Small icons come back roughly right but not tight. For small targets, crop and re-ask as the docs suggest, or snap the point to the nearest accessibility node whose bounds contain it.
- One screen, one run. This shows feasibility, not accuracy. Before building it into Scout, test a set of screens (Android and iOS, dark mode, small icons, lists of look-alike items) and include screens where the target is missing.

## How it could fit Scout

1. **Node exists but has no label** (today's `TextField`): ask a Choice over marked candidate nodes ("which marked box is the email field?") and tap the real node. This needs a snapshot with bounds (`include_bounds=true`).
2. **No node at all** (canvas, games, custom players): ask the presence question, then Box, then tap the center. Re-observe and require a screen change, or end the run as Inconclusive.
3. Credentials stay rule-based: Jev only says which box is the email field. The password goes only into a secure password field.
4. Mark these taps as vision-grounded in the evidence. Checkpoint verdicts stay on accessibility data.

Images and Box are labeled "Dreamer-ready" (experimental) in the TypeSafe docs and may change between releases.
