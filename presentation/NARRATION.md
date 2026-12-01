# Narration script: "Lazy Steve and the Fox" (film mode)

For the voice track of the MP4. Each slide's spoken text is also saved as its own plain-text
file in `narration/` (for example `narration/01-title.txt`) so you can feed them to the voice box one by one.
Save each audio file next to its text file with the same name and `.wav` or `.mp3`
(`narration/01-title.wav`). The deck's film mode will time every slide to its audio length.

- Voice: warm, relaxed storyteller, slightly playful. Around 150 words per minute.
- `[beat]` marks where an animation fires. The voice box can ignore it; it is stripped from the `.txt` files.
  In the `.txt` files a beat becomes a paragraph break, so you get a natural pause.
- Acronyms are already spelled out for speech ("M C P", "X C U I Test", "UI Automator 2"). If the voice box mispronounces "Appium" or "Jev", respell them as "APP-ee-um" and "Jev" (rhymes with "rev").
- Total: about 2,050 words, roughly 11 to 12 minutes of voice. With pauses for animations and the demo clip, the film should come to about 14 to 15 minutes.

---

### 01 · Title
This is Steve. [beat] Steve is a mobile developer. [beat] Steve is also, and he would be the first to admit it, a little bit lazy. [beat] This is the story of how a lazy developer stopped shipping bugs, without becoming any less lazy.

### 02 · Meet Steve
Let's look at Steve's stats. [beat] Coding: nine out of ten. He's fast. [beat] Excuses: ten out of ten. A natural talent. [beat] Self testing: one. [beat] Steve tests his app the way most of us floss. Sometimes. Later. Probably.

### 03 · Friday, 6 p.m.
It's Friday, six p.m. Steve's feature works on his phone. [beat] He hits merge. [beat] And then the tickets start falling. [beat] A password manager popup covers the login button. [beat] A notification permission prompt eats the first tap. [beat] A consent screen nobody remembered. [beat] And a layout that only breaks on iPhone. [beat] None of these are hard bugs. They're just bugs nobody looked for.

### 04 · Enter Tess
Meet Tess. Tess is the tester. [beat] Tess has an Android phone in one hand and an iPhone in the other, [beat] and Tess has reopened forty seven tickets this sprint. [beat] Every fix means testing again, on two platforms, on more than one device. By hand. [beat] That doesn't scale. And Tess is running out of hands.

### 05 · Rock bottom
Steve, buried under tickets, has a thought. [beat] "There has to be a lazier way." [beat] Not a way to skip testing. A way to make testing happen without him clicking through the app forty times.

### 06 · The idea
What if something explored the app for him? [beat] Something that taps around like a real user, [beat] checks what it was asked to check, [beat] and then tells him the truth. Even when the truth is "I'm not sure." [beat] Meet Scout. [beat] A curious fox who explores mobile apps, on Android and on iOS.

### 07 · How the fox sees
Scout doesn't guess from pixels. [beat] It reads the screen the way the operating system describes it, through accessibility. [beat] On Android that comes through Appium and UI Automator 2. On iOS, through Appium and X C U I Test. [beat] Every button, label and text field comes back with its role and its text. So when Scout taps "Log in," it knows it is tapping "Log in." [beat] But the fox only knows what the app tells it. An icon with no accessibility name comes back as just "Button", and the fox won't guess which one it is. So name your controls. It helps people who use a screen reader, and it helps the fox.

### 08 · Observe, choose, act
The fox works in a loop. [beat] Observe: read the current screen. [beat] Choose: a decision model called Jev picks one operation and one target from a numbered list. [beat] Act: Scout looks at the screen again, makes sure the target is still there, and only then taps. [beat] Then the loop starts over, until the goal is reached, or the fox knows it can't be.

### 09 · One case, two phones
And here's the part Tess likes. [beat] Write the check once: after an edit, Save turns on. [beat] On Android, it runs as a saved case. On iOS, the same checks run in a driver session. Same dashboard, same evidence, same verdicts. [beat] And once the case is saved on both platforms, Scout can put the two runs side by side and show you where they behave differently.

### 10 · The walker isn't the judge
Before we go any further, the question everyone asks: how does the fox know a test passed? [beat] The fox that walks is Jev. It reads the screen, picks one action, and taps. That's its whole job. [beat] When it thinks it's finished, it says "done." But "done" is a claim, not a verdict. [beat] The verdict comes from a separate referee: the case's checkpoints. After every step, Scout checks them against what was actually on the screen. [beat] And when your coding agent drives instead, in driver mode, Scout still judges every check on a fresh screen. Whoever walks, nobody grades their own homework.

### 11 · From ticket to checkpoints
So what does the referee check? Let's take one real case from today's iPhone. [beat] The ticket says: from guest mode, sign in with email and password, and the signed-in profile shows up. [beat] First checkpoint: the password screen appears. It only has to be seen once, at any point in the run. That's "during run." [beat] Then two checks on the very last screen: the word "Follower" from the profile is there, and "Login or Register" is gone. That's "final." [beat] Every checkpoint is something the screen can show, never "the server saved it." And if a case's starting conditions aren't there, the run is Blocked before the first tap.

### 12 · Who picks the method?
Who decides how each checkpoint is checked? Not the ticket. [beat] Here's a real one. The acceptance criterion says: tapping plus opens Generate Video. [beat] It becomes two checks. The Generate Video switch must be checked, and Generate with prompt must be on screen. [beat] Picking the method is simple. Exact words from the ticket: text present or absent. A button or tab that must be on or off: control state. A value that changes every run: text matches. And if all you have is a description, a model judgment, until you've seen the real screen. [beat] You or your agent write them. A ticket import starts with judgments, one run on the phone swaps in exact checks, and a design can draft them too.

### 13 · Watch one run get judged
Now watch the referee work, on that same case. [beat] The fox taps Continue, and the password screen appears. The referee ticks the first checkpoint right there: zero point nine seven, pointing at step two as proof. The password itself is typed by Scout's local runner, never by the model. [beat] Login. Profile. Then the fox says "done." Remember: that's only a claim. [beat] Now the final checks run on the last screen. "Follower" is there. "Login or Register" is gone. All three required checkpoints are satisfied. Passed. [beat] Same case, an earlier run. The fox went Continue, Back, Continue, Back. Scout spotted the loop and stopped it. The final checks were never reached, so it isn't Failed. It's Inconclusive. A stuck fox is not a broken app.

### 14 · How a verdict is decided
Now the rules the referee follows, all in one place. [beat] Most checkpoints are literal: is this text on the screen, is the Save button enabled. Scout checks them exactly, with no model involved. [beat] When a checkpoint needs judgment, Jev reads the screen text, and it has to point to the exact step that proves its answer. [beat] No proof, or less than eighty five percent confidence, and the checkpoint becomes "not observable." The fox doesn't round up. [beat] Then the required checkpoints decide the run. Any one violated: Failed. All satisfied: Passed. Anything in between: Inconclusive.

### 15 · Five honest verdicts
Now, the most important thing about this fox. [beat] It doesn't lie. Every run ends with one of five verdicts. [beat] Passed: the required checkpoints were seen. [beat] Failed: the app did the wrong thing. [beat] Blocked: the starting conditions weren't there, like the wrong account or a missing setup. [beat] Inconclusive: the fox finished, but couldn't prove it. [beat] Execution error: the device or the model had a problem, not the app. [beat] "I don't know" is an answer. A fake pass is not.

### 16 · Does it look like the design?
Checkpoints prove what the app does. But does it look the way the designer drew it? [beat] Scout puts a run screenshot next to the Claude Design prototype. Here, the creator promo card on Android, from this morning. [beat] Your coding agent's model judges it, one question at a time. Same screen? Match. [beat] Layout, copy, controls, style: four deviations, each with the element named. The Exclusive badge is missing. The follower label is worded differently. Two tabs differ. And View More isn't the teal button from the design. Names and avatars don't count. [beat] That's a second opinion, and it sits beside the run's verdict. It never changes it.

### 17 · Dev path: test from your editor
So how do Steve and Tess actually use it? Let's start with Steve. [beat] Steve lives in his coding agent, Claude Code or Codex. [beat] Scout plugs straight into it as an M C P server. [beat] Steve types one sentence: "Open the app, sign in, and check the profile screen shows my name." [beat] The phone on his desk starts moving on its own. Steve gets a result, a trace, and screenshots. He didn't leave his editor.

### 18 · Dev path: driver mode
Sometimes Steve wants to hold the leash himself. That's driver mode. [beat] His coding agent takes a snapshot of the screen. Every control comes back with a reference. [beat] It taps by reference, and gets the new screen back right away. [beat] If the screen changed and the reference no longer points at exactly one control, Scout refuses. Stale ref. Ambiguous target. [beat] It never guesses. Guessing is how tests tap the wrong button.

### 19 · Dev path: self-test before the PR
So now, before Steve opens a pull request, [beat] the fox has already walked the feature. [beat] The PR comes with evidence: a result, a step by step trace, screenshots, and, when it's switched on, a screen recording. [beat] Lazy Steve, it turns out, is very good at attaching proof.

### 20 · Tester path: cases with checkpoints
Now Tess. [beat] Tess writes test cases in the Scout dashboard. [beat] Each case has checkpoints. Small, observable promises, like "the Save button turns on" or "the error message appears." [beat] Tess writes the promises. Scout checks them on every run, with exactly the rules we just saw.

### 21 · Tester path: suites and regressions
Cases stack into suites. [beat] Tess picks a suite, picks a device, and runs it. [beat] Progress streams into the dashboard, case by case. [beat] And for the first time this sprint, it's Tess who gets to go home on time.

### 22 · Tester path: sandbox and matrix
Real apps talk to servers, and servers have bad days. [beat] With the network sandbox, Tess replaces real responses with fixtures. [beat] With a scenario matrix, the fox runs the same case through several doors: [beat] the happy path, [beat] the empty state, [beat] and the error state. [beat] Each door gets its own expected behavior, and its own checkpoints.

### 23 · They meet at the dashboard
And this is where Steve and Tess meet. [beat] One dashboard. Every run, every step, every decision the fox made, with how confident it was and how long it took. [beat] Screenshots, recordings and network hits as evidence. [beat] And a place for a human to review it and say: yes, I agree. Or: no, look again. [beat] Those second opinions sit next to Scout's verdict. They never quietly overwrite it.

### 24 · One prompt, the whole story
Now put it all together. Steve types one sentence: run the full pipeline against this story, and here is the design. [beat] First, understand. Pick the phone and the account, read the ticket's acceptance criteria, and find each one's screen in the prototype. [beat] Then write. The criteria become saved cases, and the design drafts exact checks for them. Tess reviews before anything is saved. [beat] Then prove. The agent taps through each case in driver mode while Scout judges every check, runs the suite on Android and iOS, and compares each screen with the design. [beat] Then report. Every failure is sorted into an app bug, a setup problem, or a gap in Scout, and it all lands in one page to share. [beat] One sentence in. A saved suite, a verdict for every criterion on every phone, and a report out. And a hand on the wheel at every step that spends, posts, or saves.

### 25 · The fox won't buy stuff
The fox also has manners. [beat] It will not tap buy, subscribe, transfer, or delete account. [beat] On test builds it accepts consent screens, unless you tell it not to. [beat] It stays inside your app and won't wander into another one. [beat] Testing should never cost real money.

### 26 · The pipeline
Under the hood, every run is a pipeline. [beat] Setup: take the device, prepare the app, check the starting conditions. [beat] Then the step loop, with guards in front of every action. [beat] Then teardown: collect evidence, restore the device, release it. [beat] Every node can be inspected, and many can be swapped or extended with plugins.

### 27 · The bugs, defeated
Remember Steve's Friday bugs? [beat] Password manager popups: Scout turns autofill off for the run, and puts it back afterwards. [beat] Notification prompts: handled before they eat the first tap. [beat] Consent screens: stopped, never clicked blindly. [beat] And if an action doesn't change the screen, Scout notices it's repeating itself and stops instead of looping forever.

### 28 · Demo
Enough slides. Let's watch the fox work. [beat] This is Custom Avatar, on real phones: an Android and an iPhone. The same check on both: a saved case on Android, a driver session on iOS, and both results land in the dashboard.

### 29 · Friday, 6 p.m., again
Same Steve. Same Friday. Same six p.m. [beat] He finishes the feature. [beat] The fox walks it on Android and iOS. [beat] Green, with evidence. [beat] He hits merge, [beat] and he goes home.

### 30 · Start in three steps
Want your own fox? Three steps. [beat] One: follow the onboarding checklist in the docs folder. [beat] Two: set up Appium for Android, and X C U I Test if you're on iOS. [beat] Three: add Scout's M C P server to your coding agent, and ask it to test something.

### 31 · Ending
Steve is still lazy. [beat] He's still asleep on his keyboard on Friday evenings. [beat] But now, someone is on watch. [beat] Be lazy. Not careless.
