# Purelane — Submission Notes

A plant-based homecare storefront built as a Shopify **Online Store 2.0** theme
(Dawn-based), ported from a single-file HTML prototype (`purelane-homepage.html`).

---

## 1. Data model — metafield & metaobject definitions

All definitions are created **reproducibly and idempotently** by
[`setup/seed.mjs`](setup/seed.mjs) (Admin GraphQL API). Re-running is safe —
existing definitions/products are detected and skipped. This keeps the store
setup in version control rather than as undocumented manual clicks.

```bash
cd purelane-theme
node --env-file=.env setup/seed.mjs
```

### Product metafields — namespace `custom`, owner `PRODUCT`, storefront access `PUBLIC_READ`

| Key                  | Type                             | Purpose                                             |
| -------------------- | -------------------------------- | --------------------------------------------------- |
| `rating`             | `number_decimal`                 | Star rating shown on product / combo cards          |
| `review_count`       | `number_integer`                 | "· N reviews" next to the rating                    |
| `benefit`            | `single_line_text_field`         | One-line benefit ("Cuts grease instantly")          |
| `volume`             | `single_line_text_field`         | Pack size ("500 ml", "8 tablets")                   |
| `components`         | `list.product_reference`         | Products contained in a bundle/combo                 |
| `component_benefits` | `list.single_line_text_field`    | Benefit line per component (index-aligned)          |
| `product_count`      | `number_integer`                 | "N products" on bundle tiers                        |
| `flag_text`          | `single_line_text_field`         | Ribbon text ("Most popular", "Best value")          |
| `highlight`          | `boolean`                        | Marks the featured/hero tier in a group             |

### Metaobject `review` — storefront `PUBLIC_READ`, `publishable` enabled

| Field     | Type                       |
| --------- | -------------------------- |
| `rating`  | `number_integer`           |
| `title`   | `single_line_text_field`   |
| `body`    | `multi_line_text_field`    |
| `author`  | `single_line_text_field`   |
| `product` | `product_reference`        |
| `verified`| `boolean`                  |

Consumed by the reviews marquee via `shop.metaobjects.review.values`.

### Collections
- `bestsellers` — **manual** (the 11 single products, ordered).
- `combos` — **smart** (`tag = Combo`).
- `build-a-box` — **smart** (`tag = Build-a-box`).

**Good-practice notes:** storefront read access is set explicitly on every
definition (Liquid can't read a metafield otherwise); bundle→component links use
`list.product_reference` (real references, not copied strings) so pricing and
titles stay in sync with the source products.

---

## 2. Build notes

### What I'd flag about the original file (`purelane-homepage.html`)
- **Monolithic prototype** — one large HTML file with all CSS and JS inline. Great
  as a design reference, not shippable: nothing is editable by a merchant and it
  can't participate in Shopify's section/theme-editor model.
- **Performance risk** — the "sunlit water" background used an SVG `feTurbulence`
  filter animated on scroll. Beautiful, but expensive to composite and a likely
  Core Web Vitals / battery problem on mid-range phones.
- **Hard-coded content** — products, prices, reviews and ratings were baked into
  markup. No source of truth, no reuse, no CMS editability.
- **Render-blocking fonts** and no real product photography (inline SVG art only).
- **Content edge cases** worth designing for — e.g. an intentionally very long
  product title and a "sold out" / "no image" product. These break naive layouts,
  so the components were built to tolerate them.

### What I changed, and why
- **Ported the prototype into a proper Dawn OS 2.0 theme.** Every screen area is a
  **section with editor blocks** (hero, ingredients, how-it-works/pillars, proof,
  combos, bundles, shop grid, range, why-bundles, categories, trust, signup) plus
  custom **header/footer** section groups, a progress **rail** and a mobile
  **sticky CTA**. Marketing can now restyle/reorder without code.
- **Namespaced everything** to avoid collisions with Dawn: files `purelane-*`,
  CSS classes `pl-*`, CSS variables `--pl-*`. Dawn stays intact and upgradeable.
- **Content moved into the platform** — products + the metafields/metaobjects above,
  created by a reproducible seed script. Cards, ratings, bundle contents and reviews
  all render from real data.
- **Replaced `feTurbulence` with a GPU-friendly CSS gradient/vignette drift** for the
  scroll-deepening green background — the same *look* with far cheaper compositing.
  The exact prototype gradients (scenes 1–4) were preserved.
- **Wired real commerce** — AJAX add-to-cart through Dawn's `<product-form>` and cart
  drawer; graceful degradation to a normal `POST /cart/add` when JS is blocked.
- **Accessibility & motion** — semantic landmarks, `aria-*` on interactive widgets,
  and `prefers-reduced-motion` fully honoured (carousels/marquee stop, transitions
  disabled).
- **Fidelity pass** — reordered the homepage to match the prototype exactly and
  fixed a regression where the signature green background had been swapped for a
  dark-teal hero.

### What I'd do with more time
- Real **product photography** and a Lighthouse/CWV pass (self-host + preload fonts,
  image `srcset`, defer non-critical JS).
- A functional **mobile slide-out menu** behind the header burger.
- Move reviews to a dedicated **review app**/UGC pipeline instead of seeded metaobjects.
- Optional **high-fidelity water mode** (the original `feTurbulence`) behind a
  `prefers-reduced-motion` / capability check.
- **CI**: `theme-check`, the offline render harness, and Lighthouse budgets on every PR.
- Externalise the remaining hard-coded copy into locale files for i18n.

---

## 3. AI workflow notes

### What I delegated
- **Codebase exploration** — semantic search + scoped sub-agents to map the Dawn
  theme and locate the exact snippets/filters each section depended on, instead of
  reading files blind.
- **Verification** — the [Playwright](https://playwright.dev) browser tools as the
  regression harness: after every change I asserted the **rendered DOM** (section
  order, element counts, computed styles, responsive breakpoints, price formatting)
  and checked the console for errors — far more reliable than eyeballing screenshots.
- **Liquid correctness** — `theme-check` on every edit (kept at 0 errors / 0 offences).
- **Offline preview** — rather than reconnect to Shopify, I built a small
  `liquidjs` renderer (`preview-tools/`) that renders the **real** section files
  (with their embedded `{% stylesheet %}`) against mocked store data, so the full
  homepage could be reviewed and tested locally.
- **Continuity** — a persistent memory/plan file so a long multi-session build kept
  its state (decisions, gotchas, commit map) instead of drifting.

### Where it failed me (and how I caught it)
- The assistant first **redesigned the hero** (dark-teal) instead of preserving the
  prototype's green water. Caught by a **visual diff against the prototype**, then
  reverted to the exact scene gradients.
- Dawn's base CSS `div:empty { display:none }` silently **collapsed the decorative
  background layers** to 0×0. Caught by inspecting **computed styles**, fixed with a
  higher-specificity rule.
- A Liquid vs. `liquidjs` mismatch rendered `₹174.50` where Shopify floors integer
  division to `₹174`. Caught by an assertion, fixed by matching Shopify's `divided_by`.
- Image-review budgets ran out mid-build — which pushed verification toward
  **DOM assertions**, a more rigorous check than screenshots anyway.

### What I'd systematise for twenty more of these
1. **A prototype→Dawn scaffolder**: a checklist + generator that maps "a hero / a
   grid / a marquee" to a namespaced section + blocks + schema, so structure is
   consistent and fast.
2. **A golden-file harness**: the Playwright DOM+visual assertions promoted to a
   committed test suite that runs per breakpoint on every change.
3. **A standing offline renderer** so any theme can be previewed with mock data
   without a store connection (great for review and CI).
4. **A reusable data library**: the seed/definitions script generalised into a
   template (metafields, metaobjects, collections, sample catalogue).
5. **CI gates**: `theme-check` + Lighthouse budgets + the harness, blocking merge.
6. **Structured project memory**: one decisions/gotchas/commit-map file per build,
   so long or resumed sessions stay grounded.

---

## 4. Handing the repo to another machine (full history)

The git history lives in **`purelane-theme/.git`** (branch `main`). Two options:

### Option A — `git bundle` (most reliable; one file carries all history)
```powershell
# On this machine:
cd c:\Projects\Temp\Gungun\purelane-theme
git bundle create purelane-theme.bundle --all

# Move purelane-theme.bundle to the other machine, then:
git clone purelane-theme.bundle purelane-theme
cd purelane-theme
git remote remove origin
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

### Option B — zip the folder (must include the hidden `.git`)
```powershell
# On this machine (Compress-Archive on the FOLDER keeps .git):
cd c:\Projects\Temp\Gungun
Compress-Archive -Path 'purelane-theme' -DestinationPath purelane-theme.zip -Force

# On the other machine, after extracting:
cd purelane-theme
git log --oneline          # verify history is present
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

> Create the GitHub repo **empty** (no README/.gitignore/licence) so the push
> applies cleanly. If it already has commits, run
> `git pull --rebase origin main` before pushing.
> `.env`, `node_modules/` and `*.zip` are git-ignored, so **no secrets ship**.
