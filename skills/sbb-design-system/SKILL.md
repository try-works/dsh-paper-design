---
name: sbb-design-system
description: >-
  SBB’s Lyne design system as a working method for themeable, accessible product UI: semantic colour roles, light/dark and standard/off-brand/safety themes, token scales, button hierarchy, and numeric accessibility floors. Use when building or reviewing enterprise, public-sector, or transport-style interfaces, shaping tokens and components in Paper or code, or diagnosing theming and action-hierarchy drift. Not for data visualisation (use tufte-information-design) or open-ended art direction (use hara-designing-design).
---

> **Paper reference:** [The Canon at Work — SBB Design System exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa3/aCE9) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# One Red Thread: Designing with SBB’s Lyne System

A railway runs on repeated, dependable signals; SBB’s Lyne system applies that logic to product UI. Use this skill to design or review governed interfaces built on neutral surfaces, one disciplined red, reusable accessible components, and tokens that survive theme and mode changes.

## When to use

- Customer, employee, or internal product UI that needs themeable tokens, clear action hierarchy, and measurable accessibility.
- Creating or auditing tokens and components in Paper, Figma-style variables, CSS, or frontend code.
- Diagnosing hard-coded colours, competing primary buttons, fragile dark mode, or unlabelled icon controls.
- Not for charts and dashboards (use `tufte-information-design`) or concept-led art direction (use `hara-designing-design`).

## The model

Lyne covers web interfaces; a separate Mobile system covers native apps, and compact presets serve dense employee tools. Common controls are maintained once and assembled, so users can reuse one mental model. Consistency and accessibility sit in the components, not in a final QA pass.
Colour has two layers: fixed base pigments and semantic variables that name jobs such as primary, error, or background level. Roles resolve to different base colours by mode or theme. Off-brand primary becomes royal; safety primary is royal too, and red is permitted only for errors. Dark mode uses its own role values, including a lighter error red.
Component rules encode hierarchy: one primary button per area; other actions step down to secondary, accent, transparent, or links. Buttons act; links navigate. Icon-only controls need accessible labels, and dark surfaces use negative variants. Accessibility is specified numerically, so it can be reviewed rather than debated.

## How to apply it

1. **Fix the context.** Use Default for customer or employee web experiences, Lean only for genuinely dense workspaces, and Mobile for native apps. Record the choice before styling screens.
2. **Map roles first.** Define background levels 1–4, text levels 1–6, borders, primary, error, warning, success, and brand as semantic variables. Keep base hex values only in token definitions.
3. **Pair modes and themes.** Give every custom colour light and dark behaviour through role pairs or `light-dark()`. Toggle each theme on real content. In safety mode, remove red outside errors.
4. **Use the scales.** Take type from the SBB font stack and size scale with the documented heading and text line-height/tracking pairs. Take fixed spacing from 4px-based steps, responsive spacing for large gaps, and radii and borders from published sets.
5. **Rank actions.** Allow one primary button per region and demote the rest. Use links for navigation, labels for icon-only controls, negative variants on dark panels, and interactive-disabled when an unavailable action needs explaining.
6. **Verify.** Check contrast, targets, focus, and 200% zoom across light, dark, and every theme. Fix issues at token or component level first.

## Patterns and values

Documented Lyne values:

- **Primary and themes.** Standard primary is `--sbb-color-red` #EB0000. Off-brand and safety switch primary to royal; safety allows red only for errors.
- **Error.** Use the semantic role: red125 in light mode, lighter red85 in dark mode.
- **Typography.** Stack: SBB, Inter, “Helvetica Neue”, Helvetica, Arial, sans-serif. Scale: 12, 13, 14, 16 (default), 18, 20, 24, 32, 40, 48, 56, 64px. Headings: 1.4 line-height, 0em tracking; text: 1.75 line-height, 0.03em tracking.
- **Spacing and shape.** Fixed spacing runs from 4px to 120px in 4px-based steps; responsive tokens grow at breakpoints. Radii: 2, 4, 8, 12, 16, 32px. Border widths: 1–4px.
- **Accessibility.** Text contrast at least 4.5:1; UI and non-text at least 3:1; targets at least 44×44px; body-size rule of thumb at least 16px sans-serif; visible focus; usable at 200% zoom.
- **Restraint.** Red marks important navigation; the indicative 60/25/10/5 balance is a sanity check, not a quota.

## Failure modes

- **Hex worship.** Hard-coded light hex values break dark mode and themes; SBB notes JavaScript tokens hold base colours only, so prefer CSS variables.
- **Red inflation.** Decorative or informational red destroys its navigational signal and breaks the safety theme’s error-only rule.
- **Button soup.** Multiple primaries per region, or navigation dressed as a primary action, blur priority even with correct tokens.
- **Accessibility theatre.** Importing components does not excuse wrappers that hide focus, shrink targets, or misuse backgrounds.
- **Brand cosplay.** Copying SBB’s red, type, icons, or pictograms misses the transferable lesson: governed roles, hierarchy, and review floors.

## Quick checklist

- [ ] Every themed colour resolves through a semantic variable; base values live only in token definitions.
- [ ] Light, dark, and each theme were reviewed on real content.
- [ ] Red fills only permitted roles; safety mode reserves it for errors.
- [ ] Each region has at most one primary button.
- [ ] Navigation uses links; icon-only controls have accessible names; dark panels use negative variants.
- [ ] Type, spacing, radii, and borders use published steps.
- [ ] Contrast is at least 4.5:1 for text and 3:1 for UI; targets at least 44×44px; focus visible; 200% zoom passes.
- [ ] No SBB brand assets were copied into another organisation.

## Source and further reading

- Lyne colour tokens (official): https://digital.sbb.ch/en/design-system/lyne/design-tokens/color/
- Lyne typography tokens (official): https://digital.sbb.ch/en/design-system/lyne/design-tokens/typography/
- Lyne Button rules (official): https://digital.sbb.ch/en/design-system/lyne/components/button/
- SBB accessibility guidance, Visual Design (official): https://digital.sbb.ch/en/accessibility/roles/visual-design/

Also consulted: the same official docs on spacing, borders, themes, base colours, and principles. Values reflect Lyne v5.16.0 (reviewed December 2026). Independent synthesis, not SBB wording.
