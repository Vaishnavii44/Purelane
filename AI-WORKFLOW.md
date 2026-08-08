# AI workflow notes

How this build was produced with an AI coding agent, and the guardrails that kept the output
production-grade.

## Approach

The work was run as an autonomous, phased build with a human in the loop for anything that
required credentials or irreversible actions.

1. **Deep analysis first.** Before writing any theme code, the prototype
   (`purelane-homepage.html`) was read end-to-end and distilled into two documents —
   `ASSESSMENT-ANALYSIS.md` (what to build, the data model, deliverables) and
   `CODE-ANALYSIS.md` (exact palette, geometry, per-section behaviour, and a list of latent
   bugs). These became the single source of truth for fidelity.
2. **Design system before sections.** A tokens file and a small motion runtime were built and
   validated first, so every section composes the same variables, glass, buttons and reveal
   behaviour instead of re-inventing styles.
3. **One section per phase.** Each of the five sections was implemented, linted, and committed
   in isolation (hero, shop, combos, bundles, reviews), then wired into `templates/index.json`.
4. **Data modelled properly.** Ratings/reviews/bundles are backed by product metafields and a
   `review` metaobject, created by an idempotent Admin GraphQL seed script — not hard-coded.

## Guardrails

- **theme-check on every change.** `npx @shopify/cli theme check` was run after each section.
  The bar was **0 errors** and **0 warnings in `purelane-*` files** (only stock-Dawn warnings
  remain). Leading-underscore Liquid variables and a false-positive `RemoteAsset` were cleaned
  up rather than ignored.
- **Namespacing.** Every file is prefixed `purelane-`, every class `pl-`, every CSS variable
  `--pl-`, so the work is reviewable and never clashes with Dawn.
- **Theme-editor safety.** Interactive behaviour is registered with a lifecycle runtime and
  tears down on `shopify:section:unload`, which was a specific fix for the prototype's global
  IIFE that would have broken in the editor.
- **Accessibility & motion.** `prefers-reduced-motion`, keyboard operability and correct
  `aria-hidden` on duplicated/decorative content were treated as acceptance criteria, not
  afterthoughts.
- **Secrets stay local.** The Admin API token lives only in a git-ignored `.env` and is never
  pasted into a chat or committed. `.env` and Playwright artefacts are in `.gitignore`.
- **Reversible-only automation.** File edits, linting and local git commits were automated.
  Store creation and currency changes were done interactively in a browser; **no remote git
  push** is performed — the repository is handed over for the owner to push.

## What the agent did vs. what a human did

- **Agent:** repository analysis, all Liquid/CSS/JS, the seed script, theme-check validation,
  local commits, decoding the prototype's base64 art into real SVG assets, and this
  documentation.
- **Human (credentialed steps):** created the Partner/dev store, logged in, set the store
  currency to INR, set the storefront preview password, and (pending) creates the Admin API
  token and runs the seed / theme push.

## Verifying the result

```bash
npx @shopify/cli theme check          # 0 errors
node --env-file=.env setup/seed.mjs   # idempotent data seed
npx @shopify/cli theme dev            # local preview
```
