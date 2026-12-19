---
name: krug-usability
description: Applies Steve Krug's Don't Make Me Think approach — design for scanning and self-evident choices, cut needless copy, make wayfinding obvious, and test with a few real users early — to web and mobile screen reviews, homepages, onboarding, and navigation. Use when clutter or ambiguity slows task completion; distinct from norman-affordances' cue diagnosis and kare-icons' symbol craft.
---

> **Paper reference:** [The Canon at Work — Krug exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa4/a5S9) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Design for People Who Scan

Krug's first law: don't make me think. Every label needing decoding, every competing block, every throat-clearing sentence spends attention the user did not plan to give. The cure is not ugliness but ruthless clarity.

## When to use
- Reviewing a landing page, homepage, checkout, signup, onboarding, or settings screen for rapid comprehension.
- Editing interface copy or navigation labels, or planning a lightweight usability test.
- Not for high-stakes expert tools where users must pause and verify (safety, medical, trading) without adaptation. Use `norman-affordances` for a control cue and `kare-icons` for symbol craft.

## The model
- **The usability bar.** Krug's bar is the ordinary person: someone of average or even below-average ability and experience should finish the job without it costing more trouble than it is worth. If something is too hard to use, it is broken.
- **Real behaviour.** People scan rather than read; they pick the first reasonable option ("satisfice") instead of weighing all of them; they muddle through without reading instructions. Good design works with those habits.
- **Design for the hurried glance.** Krug borrows the billboard: a page should be legible in passing, with clear hierarchy, familiar conventions, distinct regions, obvious clickables, and little noise.
- **Mindless choices, few words.** Raw clicks matter less than whether each step feels unambiguous and sustains confidence you are on the right track. Interfaces over-explain with happy talk and instructions for tasks that should be self-evident.

## How to apply it
1. **Name the page's one job.** Write its main user question and single primary action in a sentence. If you cannot, it is not ready to style.
2. **Run the glance test.** Blur the design or view it briefly at thumbnail size: what stands out first, second, third? Heading and primary action should lead; if not, adjust scale and contrast, not decoration.
3. **Build hierarchy and regions.** One dominant heading; group related content into clear areas; break text with short paragraphs, bullets, and meaningful bold phrases. Use whitespace before extra boxes or rules.
4. **Label actions in the user's verbs.** Buttons say what happens ("Create account"). Links name their destination and match the page title they open. When consistency fights immediate clarity, choose clarity.
5. **Cut the copy.** Delete greetings, mission-statement bloat, and instructions for obvious tasks; lead with specifics. Reader notes suggest taglines of roughly six to eight words and welcome blurbs of one to two sentences — secondary heuristics, not laws.
6. **Install wayfinding.** Persistent site identity and primary sections; clear current-section indicator; a page heading matching the clicked link; search where content is substantial; breadcrumbs ending with the current page. Every page should answer: What site is this? What page am I on? What are the major sections? What are my options here? Where am I in the scheme? How do I search?
7. **Answer first-arrival questions.** A homepage or first-run screen should quickly convey what this is, what I can do here, what is offered, and why I should stay.
8. **Test cheaply and often.** Give roughly two to four loosely recruited people realistic tasks, ask them to think aloud, and avoid coaching (participant count from reader summaries; heuristic). The book calls watching real people the highest-value usability activity. Fix only the most serious problems before the next round.

## Patterns and values

| Weak pattern | Stronger Krug-style version |
|---|---|
| Hero opens with company boasting | Specific six-to-eight-word tagline plus one direct value statement; history below the fold |
| Instructions explain an obvious form | Remove them; keep labels, constraints, and inline errors |
| Navigation uses invented names or fashionable icons | Conventional names in plain language; icons support rather than replace text |
| Every card looks clickable but only a tiny link works | Make the whole target interactive or drop the cue |

## Failure modes
- **Dumbing down.** The law targets accidental friction, not necessary complexity; expert work still needs depth and deliberate verification.
- **Copy crash diet.** Cutting until context or safety information vanishes. Remove needless words, never needed meaning.
- **Cargo-cult testing.** Leading participants, explaining the UI, or treating a handful of users as statistically representative. Small tests find serious problems early.
- **Outdated literalism.** The first edition appeared in 2000, the fourth in 2026; attention principles outlast layout fashions, so verify current conventions.

## Quick checklist
- [ ] At a glance, the page purpose and primary action are obvious.
- [ ] Content splits into recognizable regions under one clear heading.
- [ ] Buttons start with concrete verbs; links match destination titles.
- [ ] Navigation shows where I am and how to search; page title matches the path taken.
- [ ] Choices are unambiguous; raw click count was not the only target.
- [ ] Real users attempted realistic tasks aloud; top problems are listed.

## Source and further reading
- Steve Krug, official book page, fourth edition (New Riders, 2026): https://sensible.com/dont-make-me-think/
- Fourth-edition sample Chapter 1 (PDF): https://sensible.com/wp-content/uploads/2026/11/DMMT-rev4-Chapter-1.pdf
- Fourth-edition table of contents (PDF): https://sensible.com/wp-content/uploads/2026/12/DMMT-rev4-TOC.pdf
- Will Patrick, reading notes on the third edition (2021; secondary): https://www.willpatrick.co.uk/notes/dont-make-me-think-steve-krug/

The full book was not directly accessible during research. Chapter titles and subtitles come from the fourth-edition contents; the usability definition and testing claim come from the Chapter 1 sample. Later-chapter tactics draw on reader notes from earlier editions and may differ from the fourth edition. Independent synthesis for dsh-paper-design; not affiliated with or endorsed by Steve Krug or the publisher.
