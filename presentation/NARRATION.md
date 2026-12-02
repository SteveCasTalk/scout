# Narration script: "Lazy Steve and the Fox" (film mode)

For the voice track of the MP4. Each slide's spoken text is also saved as its own plain-text
file in `narration/` (for example `narration/01-title.txt`) so you can feed them to the voice box one by one.
Save each audio file next to its text file with the same name and `.wav` or `.mp3`
(`narration/01-title.wav`). The deck's film mode will time every slide to its audio length.

- Voice: warm, relaxed storyteller, slightly playful. Around 150 words per minute.
- `[beat]` marks where an animation fires. The voice box can ignore it; it is stripped from the `.txt` files.
  In the `.txt` files a beat becomes a paragraph break, so you get a natural pause.
- Acronyms are already spelled out for speech ("M C P", "X C U I Test", "UI Automator 2"). If the voice box mispronounces "Appium" or "Jev", respell them as "APP-ee-um" and "Jev" (rhymes with "rev").
- Total: about 1,850 words (1836), roughly 12 minutes of voice. With pauses for animations and the demo clip, the film should come to about 15 minutes.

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
Scout doesn't guess from pixels. [beat] It reads the screen the way the operating system describes it, through accessibility. [beat] On Android that comes through Appium and UI Automator 2. On iOS, through Appium and X C U I Test. [beat] Every button, label and text field comes back with its role and its text. So when Scout taps "Log in," it knows it is tapping "Log in." [beat] But the fox only knows what the app tells it. An icon with no name is just "Button", and the fox won't guess. So name your controls. Screen reader users will thank you, and so will the fox.

### 08 · One screen, six moves
The fox works one screen at a time, in six moves. [beat] It reads the screen fresh, then picks one action and one target. Here, Jev is ninety six percent sure: tap Create. [beat] Before it touches anything, it checks: still the right app, exactly one matching control, nothing that costs money. If not, it stops. Blocked. Then it acts, and lets the screen settle. [beat] Next, a simple question: did I get where I meant to? Tap More options, and "Who can watch" should appear. If it doesn't, the run ends Inconclusive. That's a broken path, not a broken app. [beat] Only then the real question: is the app doing what the ticket says? These checks are the only way a run can fail. Then it starts over on the new screen. Who chooses the moves? A saved path replays them, Jev picks them in unattended runs, and your coding agent picks them in driver mode.

### 09 · The fox has manners
One more thing before we let it loose. The fox has manners. [beat] It will not tap buy, subscribe, transfer, or delete account. [beat] On test builds it accepts consent screens, unless you tell it not to. [beat] It stays inside your app and won't wander into another one. [beat] Testing should never cost real money.

### 10 · From ticket to checkpoints
So how does a test become a verdict? It starts with a ticket. A real one, tested on an iPhone. [beat] From guest mode, sign in with email and password, and the profile shows up. [beat] First checkpoint: the password screen appears. Seen once, at any step. That's "during run." [beat] Then two checks on the last screen: "Follower" is there, and "Login or Register" is gone. That's "final." Only what the screen can show, never "the server saved it." [beat] The ticket says what. You pick how. Exact words: text present or absent. On or off: control state. A value that changes: text matches. Only a description: a model judgment, until you've seen the screen. [beat] You or your agent write them. An import starts with judgments, a run on the phone swaps in exact checks, and a design can draft them.

### 11 · Watch one run get judged
Now watch Scout judge that same case. [beat] The fox taps Continue, and the password screen appears. The first checkpoint is ticked right there: zero point nine seven, with step two as proof. The password is typed by Scout's local runner, never by the model. [beat] Login. Profile. Then the fox says "done." Hold that thought. [beat] Now the final checks run on the last screen. "Follower" is there. "Login or Register" is gone. All three required checkpoints are satisfied. Passed. [beat] Same case, an earlier run. The fox went Continue, Back, Continue, Back. Scout spotted the loop and stopped it. The final checks were never reached, so it isn't Failed. It's Inconclusive. A stuck fox is not a broken app.

### 12 · Who says "Passed"?
So who says "Passed"? Not the fox that walks. [beat] Remember that "done"? It's a claim, not a verdict. The checkpoints are the referee, checked after every step. When your coding agent drives, Scout still judges every check. [beat] Literal checks use no model. A judgment must point to the step that proves it, with at least eighty five percent confidence, or it's "not observable." The fox doesn't round up. [beat] Then the required checkpoints decide. All satisfied: Passed. Any one violated: Failed. [beat] Blocked: the starting conditions weren't there, so the fox never took the first tap. [beat] Inconclusive: anything else. It finished, but couldn't prove it. [beat] Execution error: the device or the model failed, not the app. [beat] "I don't know" is an answer. A fake pass is not.

### 13 · Does it look like the design?
Checkpoints prove what the app does. But does it look the way the designer drew it? [beat] Scout puts a run screenshot next to the Claude Design prototype. Here, the creator promo card, from a real Android run. [beat] Your coding agent's model judges it, one question at a time. Same screen? Match. [beat] Layout, copy, controls, style: four deviations, each with the element named. The Exclusive badge is missing. The follower label is worded differently. Two tabs differ. And View More isn't the teal button from the design. Names and avatars don't count. [beat] That's a second opinion, and it sits beside the run's verdict. It never changes it.

### 14 · Driver mode, the default
So how do Steve and Tess use it? Steve first. [beat] Steve lives in his coding agent, Claude Code or Codex. Scout plugs into it as an M C P server. [beat] He types one sentence: on the iPhone, edit a video's caption and check that Save turns on. His agent starts a driver session on the phone. That's the default: the agent drives, Scout keeps the device and the evidence. [beat] The agent reads a snapshot, where every control has a reference, and taps by reference. [beat] If the screen changed and the reference no longer fits, Scout refuses. Stale ref. It never guesses. [beat] Then the agent asks Scout to check that Save is enabled, and Scout judges it. Passed, with a trace and screenshots. And for runs nobody watches, Jev can drive unattended.

### 15 · Cases, suites and both phones
Now Tess. [beat] Tess writes cases in the dashboard, each with a few checkpoints, by the rules we just saw. [beat] Cases stack into suites. She picks a suite and a device, and results stream in, case by case. [beat] She writes a check once: after an edit, Save turns on. A saved case on Android, a driver session on iOS. Same dashboard, same evidence, same verdicts. [beat] Saved on both platforms, Scout puts the two runs side by side and shows where they differ. [beat] And for the first time this sprint, Tess goes home on time.

### 16 · Servers have bad days
Real apps talk to servers, and servers have bad days. [beat] With the network sandbox, Tess replaces real responses with fixtures. [beat] With a scenario matrix, the fox runs the same case through several doors: [beat] the happy path, [beat] the empty state, [beat] and the error state. [beat] Each door gets its own expected behavior, and its own checkpoints.

### 17 · They meet at the dashboard
And this is where Steve and Tess meet. [beat] One dashboard. Every run, every step, every decision the fox made, with how confident it was and how long it took. [beat] Screenshots, recordings and network hits as evidence. [beat] And a place for a human to review it and say: yes, I agree. Or: no, look again. [beat] Those second opinions sit next to Scout's verdict. They never quietly overwrite it.

### 18 · One prompt, the whole story
Now put it all together. Steve types one sentence: run the full pipeline against this story, and here is the design. [beat] First, understand. Pick the phone and the account, read the ticket's acceptance criteria, and find each one's screen in the prototype. [beat] Then write. The criteria become saved cases, and the design drafts exact checks for them. Tess reviews before anything is saved. [beat] Then prove. The agent taps through each case in driver mode while Scout judges every check, runs the suite on Android and iOS, and compares each screen with the design. [beat] Then report. Every failure is sorted into an app bug, a setup problem, or a gap in Scout, and it all lands in one page to share. [beat] One sentence in. A saved suite, a verdict for every criterion on every phone, and a report out. And a hand on the wheel at every step that spends, posts, or saves.

### 19 · From prompt to phone
Before the demo, here's the path one prompt takes. [beat] It starts with you: one sentence, in Claude Code or Codex. [beat] Scout takes it. Jev picks the next move, or in driver mode, your agent does. Scout guards every tap, checks the checkpoints, and keeps the evidence. [beat] Scout talks to Appium, which reads the screen and does the tapping, typing and swiping. [beat] Appium drives the phones: UI Automator 2 on Android, X C U I Test on the iPhone. [beat] The screen comes back the same way, as an accessibility tree and a screenshot. And the verdict, with its evidence, lands in the dashboard.

### 20 · Demo
Enough slides. Let's watch the fox work. [beat] This is Custom Avatar, on real phones: an Android and an iPhone. The same check on both: a saved case on Android, a driver session on iOS, and both results land in the dashboard.

### 21 · Friday, 6 p.m., again
Same Steve. Same Friday. Same six p.m. [beat] He finishes the feature. [beat] The fox walks it on Android and iOS. [beat] Green, with evidence. The pull request carries the result, the trace, screenshots, and a recording when it's on. [beat] Lazy Steve, it turns out, is very good at attaching proof. [beat] He hits merge, [beat] and he goes home.

### 22 · Start in three steps
Want your own fox? Three steps. [beat] One: follow the onboarding checklist in the docs folder. [beat] Two: set up Appium for Android, and X C U I Test if you're on iOS. [beat] Three: add Scout's M C P server to your coding agent, and ask it to test something.

### 23 · Ending
Steve is still lazy. [beat] He's still asleep on his keyboard on Friday evenings. [beat] But now, someone is on watch. [beat] Be lazy. Not careless.
