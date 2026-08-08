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
  local commits, decoding the prototype's base64 art into real SVG assets, an offline
  `liquidjs` renderer plus Playwright DOM-assertion checks for verification, the live theme
  deploy, and this documentation.
- **Human (credentialed steps):** created the Partner/dev store, logged in, set the store
  currency to INR, set the storefront preview password, and created the Admin API token and
  pasted it into the git-ignored `.env` — which the agent then used to seed the data and push
  the full theme to the live store.

## Where the AI failed me (and how I caught it)

- The assistant first **redesigned the hero** (a dark-teal treatment) instead of preserving the
  prototype's signature green water. Caught by a **visual diff against the prototype**, then
  reverted to the exact scene gradients.
- Dawn's base CSS `div:empty { display:none }` silently **collapsed the decorative background
  layers** to 0×0. Caught by inspecting **computed styles** in the browser, fixed with a
  higher-specificity rule.
- A Liquid vs. `liquidjs` mismatch rendered `₹174.50` where Shopify floors integer division to
  `₹174`. Caught by a **DOM assertion**, fixed by matching Shopify's `divided_by` semantics.
- After the theme push the live store briefly served a **stale full-page cache**. Caught by
  reading the files back from the theme via the API (proving the deploy landed) and confirming
  a fresh render — a reminder to verify the *served* page, not just the upload.
- Image-review budgets ran out mid-build, which pushed verification toward **DOM assertions** —
  a more rigorous and repeatable check than eyeballing screenshots anyway.

## What I'd systematise for twenty more of these

1. **A prototype→Dawn scaffolder** — a checklist + generator that maps "a hero / a grid / a
   marquee" to a namespaced section + blocks + schema, so structure is consistent and fast.
2. **A golden-file harness** — the Playwright DOM + visual assertions promoted to a committed
   test suite that runs per breakpoint on every change.
3. **A standing offline renderer** so any theme can be previewed with mock data without a store
   connection (great for review and CI).
4. **A reusable data library** — the seed/definitions script generalised into a template
   (metafields, metaobjects, collections, sample catalogue).
5. **CI gates** — `theme-check` + Lighthouse budgets + the harness, blocking merge; the deploy
   reduced to one command per environment.
6. **Structured project memory** — one decisions/gotchas/commit-map file per build, so long or
   resumed sessions stay grounded.

## Verifying the result

```bash
npx @shopify/cli theme check              # 0 errors / 0 purelane offences
node --env-file=.env setup/seed.mjs       # idempotent data seed
node preview-tools/render.mjs             # offline render of the real theme (no store)
node --env-file=.env setup/deploy-all.mjs # push the full theme to the live store
node --env-file=.env setup/check-live.mjs # read files back to verify the deploy landed
```
