---
name: polish
description: Emil Kowalski's "Polish Your Product" workflow for an app or screen: break-ui → fix-layout-shift → mobile-native → review-animations → emil-design-eng, in that order, applying each step's fixes before the next. Use when the user asks to polish an app or screen, run the polish workflow, harden the UI before shipping, or improve data resilience, layout stability, mobile feel, motion quality, and final details as one sequenced pass. Not for a single narrow fix — load the matching skill directly for that.
---

# Polish Your Product

A five-step workflow for improving an existing app or screen. It finds what breaks under real data, stops content from jumping, makes it feel right on a phone, reviews the motion, then fixes the remaining details.

## When to use

- The user asks to polish an app, screen, or UI, run the polish workflow, do a full UI quality pass, or "make it feel better" across the board.
- Works on the whole app by default, or on one screen or route when the user names it. State the scope before starting.
- Can be run as an occasional loop (for example, a weekly pass) to keep the app in good shape.
- This workflow assumes a runnable web app and its codebase. If the work is a static Paper design with no runnable app, say which steps cannot run and use the applicable Paper or UI skill instead.

## Operating rules

1. Run the five steps in this exact order: `break-ui` → `fix-layout-shift` → `mobile-native` → `review-animations` → `emil-design-eng`.
2. **Apply each step's fixes before starting the next.** Do not run all five reviews first and batch the work.
3. Preserve project conventions and existing behavior. Never fix a break by masking it.
4. Some findings are product decisions. Apply every fix that does not need a decision and carry open questions into a "Decisions for you" section of the final report. Do not guess on those.
5. If the user says "audit only", "review only", or "don't change code", respect it: complete the applicable reports but skip edits and say so.
6. Keep each skill's required report or table for the final summary. Ground every claim in what you measured or read, and say what was inferred.

## The five steps

### 01 · break-ui — Break it with real data

Load `break-ui` with the `skill` tool. Pass the scope plus `+ fix` — for example `test this app + fix` (or `<screen> + fix`) — so it applies every fix that is not in its "Decisions for you". This step should leave a dev-only "Demo data / Worst case" toggle and a report of what broke and what was fixed.

**Outcome:** the app holds up with realistic worst-case data — long names, empty lists, huge counts, unusual emails, emoji, non-Latin text, missing fields.

### 02 · fix-layout-shift — Stop it from jumping

Load `fix-layout-shift` and ask it to find and fix the layout shift across `<scope>`. Run its full workflow: it records shifts on a throttled connection at phone and desktop widths, fixes the cause instead of the symptom, and records a before/after video for every fix. If no browser is available, follow its fallback and label findings as measured or inferred.

**Outcome:** no unexpected movement on load or after interaction, with before/after proof for every fix.

### 03 · mobile-native — Make it feel right on a phone

Load `mobile-native` and ask it to go through `<scope>` and make sure it feels good on a phone. Apply its fixes for sticky hovers, tap highlights and delay, viewport height, input zoom, safe areas, pull-to-refresh, text selection, carousel direction, and the status bar. List anything that must still be checked on real hardware.

**Outcome:** no mobile quirks, plus a short list of what needs real-device verification.

### 04 · review-animations — Review the motion

`review-animations` is marked user-invocable only upstream, so the `skill` tool will not load it from this workflow. Do not skip it and do not load it by name through `skill`.

Instead, read its instructions directly from this skill's sibling directory. The `skill` result for `polish` includes `resourceBase.path` (the `skills/polish` folder). Use the `read` tool on `<resourceBase.path>/../review-animations/SKILL.md` and `<resourceBase.path>/../review-animations/STANDARDS.md`, then follow them exactly. If `resourceBase` is not visible in the tool result, locate `skills/review-animations/SKILL.md` inside the installed `@try-works/dsh-paper-design` package.

Review the animations across `<scope>`. Keep its findings table and Block/Approve verdict. Then apply the recommended motion fixes from the findings (following the skill's Remedial Preference Hierarchy) before step 5, unless the user asked for audit only or a fix needs a product decision.

**Outcome:** every animation is checked for easing, duration, origin, interruption, performance, reduced motion, and cohesion; violations are fixed and the verdict is recorded.

### 05 · emil-design-eng — Fix the details

Load `emil-design-eng` and ask it to review `<scope>` and say what it would change to make it feel more polished. Use its review format to report every change as a single Before / After / Why table. Apply the in-scope fixes (press states, tooltip delays, popover origin, alignment, transitions, and so on), keeping any open product decisions separate.

**Outcome:** a Before/After/Why table of the final polish changes, with each one applied and verified.

## Final report

After step 05, summarize:

- The scope covered and the five steps in order, with each step's key fixes or links to its reports/videos.
- The outcomes:
  - layouts that hold with realistic worst-case data;
  - a page that does not jump on load or after interaction;
  - mobile fixes, with any real-device checks still pending;
  - animations that meet the strict review rules;
  - the final Before/After/Why detail fixes.
- Any "Decisions for you", hardware tests, or other checks that still need a human.

---

Adapted from the "Polish Your Product" workflow by Emil Kowalski: https://aiforui.dev/polish
