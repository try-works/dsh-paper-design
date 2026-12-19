---
name: stripe-docs-checkout
description: Stripe-calibre developer docs and high-trust checkout flows - task-first guides with runnable multi-stack examples and machine-readable companions, plus an opinionated payment page with deliberately narrow branding. Use for API docs, quickstarts, technical onboarding, or checkout and billing forms. Not for brand-led marketing sites or general content design.
---

> **Paper reference:** [The Canon at Work — Stripe Docs & Checkout exhibit](https://app.paper.design/file/01MA60STA2C4S5GWVG9T4MCFCS/Pa5/aATD) — open in Paper with `paper_open_file` to see the before/after outcome this skill is meant to produce.

# Finish the Job

Stripe's docs and hosted checkout pursue one goal from opposite ends: shorten the distance between intent and completed outcome. One gets a developer to a working integration, the other a buyer through payment. Both are designed products.

## When to use
- Developer docs, quickstarts, and onboarding where the reader must reach a working result.
- Checkout, billing, identity, or other high-stakes forms where completion and confidence beat novelty.
- Reviews of docs or conversion flows for first-success time, input burden, and brand consistency.
- Not for brand-led marketing pages or long-form content; payment, tax, and privacy rules need compliance review.

## The model
- **Docs are executable guidance.** Stripe's docs home is organized by jobs — accept payments, sell subscriptions, set up the customer portal — not internal API structure. The first screen already offers real test values and examples; task pages show cURL, Stripe CLI, and SDK tabs with copy controls.
- **Checkout is an opinionated default.** Low-code and hosted or embeddable, it separates built-ins — wallets and Link, responsive layout, SCA, CAPTCHAs, PCI compliance, card validation, tax, languages, Adaptive Pricing — from business options you configure.
- **Brand is a layer, not the architecture.** Customization is narrow: logo or icon, background and button colors, font, shapes, brand name; omitted fields inherit Dashboard defaults. The app creates a Checkout Session, the page's programmatic representation, redirects to its URL, and your server fulfills the order from a webhook.

## How to apply it
1. **Choose the most managed integration that fits.** Prefer hosted or embedded checkout; hand-build Elements only when requirements truly exceed hosted options.
2. **Map docs to jobs.** One canonical page per valuable outcome, verb-led title: result, prerequisites, numbered steps to a working example. Move exhaustive parameters to reference pages.
3. **Stage first success immediately.** Show realistic test identifiers, a runnable request, and expected response near the top. Label test versus live; never gate seeing success behind credentials.
4. **Show every stack.** Tab between main SDKs, keep cURL or CLI as fallback, one copy control per block. Snippets must be executable and equivalent; verify or omit.
5. **Publish a machine-readable twin.** Clean Markdown per page, predictable `.md` URLs, an `llms.txt` index. Phrase headings as user questions; generate human and agent views from one source.
6. **Configure checkout; do not rebuild it.** Let the platform own validation, SCA, tax, localization, wallets, and compliance. Customize only brand basics and required business content, keeping name and colors consistent across checkout, receipts, and invoices.
7. **Remove avoidable fields.** Prefill known data, offer wallet or Link-style autofill with a one-time passcode, surface saved payment and shipping details. For each remaining field, name its business reason.
8. **Model states before pixels.** Session created → checkout rendered → payment attempted → authentication if needed → success, decline, or cancel → server-side fulfillment. Give each state a clear message and next action; never declare success client-side.

## Patterns and values
| Surface | Role |
| --- | --- |
| Docs home | Task entry, test data, try-it-out examples |
| Task page | Outcome, prerequisites, runnable steps, stack tabs |
| Checkout | Identity, payment, order summary, one primary pay action |

- **Platform owns:** wallets and Link, responsive layout, SCA, CAPTCHA, PCI compliance, card validation, tax, languages, Adaptive Pricing, 100+ payment methods.
- **You own:** logo/icon, background and button colors, font, shapes, brand name, required business fields, copy quality.
- **Verified details:** test card `4242 4242 4242 4242`; “Copy for LLM” and “View as Markdown” links; `.md` endpoints; `llms.txt`; “Powered by Markdoc” footer.
- **Link flow (as documented):** recognize enrollment by email, phone, or cookie → one-time passcode → autofill saved card or bank details and shipping.
- **Heuristic — trust beats decoration.** Every custom checkout control must earn trust without the platform's tested defaults. Add brand, remove friction, stop.

## Failure modes
- **Don't mistake conversion claims for measured facts.** Stripe frames Link and prebuilt checkout as conversion-friendly, but the public docs consulted give no controlled effect sizes for layout. Never invent a percentage; measure your funnel.
- **Over-branding a transaction.** Hosted, embedded, and Elements variants expose different customization, logos are full-hosted-page-only, and mismatched receipts invite confusion and chargeback risk.
- **Developer density everywhere.** Deep navigation, polyglot code, and CLI examples suit engineers; in consumer docs they bury the task.
- **Assuming one guide fits every market.** Wallet, method, and language availability vary by market and account, and docs contain variants such as `?ui=full-page`. Validate in test mode.

## Quick checklist
- Is each major page named for a user outcome with one path to a working result?
- Are realistic test identifiers, a runnable request, and expected response visible up front, clearly marked test or live?
- Do examples cover the reader's stack with a CLI or cURL fallback and copy controls?
- Is checkout customization limited to brand basics, with consistent merchant name and branding across receipts and invoices?
- Are loading, validation-error, authentication, cancellation, and success states designed and server-confirmed?
- Have wallet, method, language, and tax behavior been checked for the target market in test mode?

## Source and further reading
- [Stripe Docs](https://docs.stripe.com/) — task entry points, test card, and “Try it out” examples.
- [How Checkout works](https://docs.stripe.com/payments/checkout/how-checkout-works) — lifecycle, built-ins, payment modes.
- [Customize appearance (full-page)](https://docs.stripe.com/payments/checkout/customization/appearance?ui=full-page) — branding scope and defaults.
- [Link](https://docs.stripe.com/payments/link) — saved details and autofill flow.

Independent synthesis for dsh-paper-design from Stripe's public documentation. Stripe's internal design process was not consulted; product details change.
