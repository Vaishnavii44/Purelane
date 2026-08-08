# Gap analysis — prototype vs. our build

An honest audit of `purelane-homepage.html` (the spec) against this theme, measured
against the eight bars. Verified by inspecting the prototype in a browser (structure,
computed styles, behaviour) and reviewing our Liquid/CSS/JS.

## Section coverage

The prototype renders **13 content sections** (plus a custom header, a right-side
scene-dot nav rail, and a custom footer). We built the **5 required** ones.

| # | Prototype section | Scene | Built? | Notes |
|---|---|---|---|---|
| 1 | Hero — "Clean That Lasts" | 1 | ✅ | `purelane-hero` |
| 2 | Reviews marquee — "That's what they said" | 1 | ✅ | `purelane-reviews` |
| 3 | Ingredients — "Sourced from nature" | 2 | ❌ | ingredient cards w/ icons |
| 4 | How it works — "Less scrubbing" | 2 | ❌ | 3 pillars |
| 5 | Proof — "Why it works" | 3 | ❌ | **auto-rotating product rotator** (interactive) |
| 6 | Combos — "Best selling combos" | 3 | ✅ | `purelane-combos` |
| 7 | Bundles — "Build your bundle" | 3 | ✅ | `purelane-bundles` |
| 8 | Shop — "Bestsellers" | 3 | ✅ | `purelane-product-grid` |
| 9 | Range — "Every room, one shelf" | 3 | ❌ | horizontal product strip |
| 10 | Why bundles — "The smarter way to shop" | 4 | ❌ | comparison block |
| 11 | Categories — "Find the right bundle" | 4 | ❌ | 4 category cards |
| 12 | (scene-4 band) | 4 | ❌ | — |
| 13 | Club — "Get ₹100 off your first bundle" | 4 | ❌ | newsletter CTA |
| — | Custom header (logo + nav) | — | ❌ | using stock Dawn header |
| — | Right-side scene-dot nav rail | — | ❌ | not built |
| — | Custom footer | — | ❌ | using stock Dawn footer |

**5 of 13 sections built (the required set); 8 not built.** Per the original brief these
were "bonus", but against "match the file exactly" they are real gaps.

## Per-bar assessment

### Pixel-accurate — partial
- ✅ The 5 built sections match the prototype's layout/spacing/type/colour closely, and the
  signature **light-green "sunlit water" background** (scene 1→4 crossfade + vignette) is now
  reproduced (it had been wrongly replaced by a flat page + dark-teal hero — fixed).
- ⚠️ **Section order differs.** Prototype order is hero → reviews → … → combos → bundles →
  shop; our homepage is hero → shop → combos → bundles → reviews. Reviews sit near the top in
  the spec and at the bottom in ours.
- ❌ 8 sections missing (above), so the page is not end-to-end pixel-accurate.
- ⚠️ **Product imagery**: the seeded products have no photos, so cards fall back to the leaf
  tile instead of the prototype's bottle illustrations. This is a data gap (upload photos),
  not a layout gap.
- ⚠️ **Water ripple**: reproduced with GPU gradient drift rather than the prototype's
  `feTurbulence` SVG — visually close, deliberately not identical (see Fast).

### Merchant-editable — met
Every built section exposes copy, collection/product pickers, counts, columns, badges,
ratings toggle, marquee speed, CTAs and the background-depth scene as theme settings/blocks.
Nothing a marketer would touch is hardcoded.

### Real Shopify data — met
Products, prices, compare-at, ratings (`custom.rating`), review counts, badges, bundle
composition (`custom.components`) and reviews (`review` metaobject) all come from the platform.
Native gaps (ratings, reviews, bundle contents) are solved with metafields/metaobjects.

### Reusable — met
Shared card snippets (`purelane-product-card`, `purelane-combo-card`, `purelane-review-card`),
a shared `purelane-section-head`, media/price/rating/badge/icon snippets, and one design-token
+ motion runtime power all sections.

### Survives the theme editor — met (for what's built)
Sections/blocks add, remove, reorder and reconfigure cleanly; the motion runtime re-inits on
`shopify:section:load/unload/select` and `shopify:block:select`, and the scene background
refreshes on section load. The hero carousel tears down correctly.

### Fast — mostly, with trade-offs
- ✅ Replaced the prototype's expensive `feTurbulence` water with GPU-friendly gradient drift.
- ✅ Illustrations are small static SVG assets via `asset_url`; no heavy background JS.
- ⚠️ Fonts load via a render-blocking Google Fonts `<link>` (matches prototype). Could self-host
  / `font-display: swap` is set, but a preconnect + async swap would improve LCP.
- ⚠️ Not yet measured with Lighthouse; the fixed full-viewport background + backdrop-filter glass
  are GPU cost worth profiling.

### Accessible — met
Reduced-motion disables the hero autoplay, reveals, marquee and the water animation; carousels
are keyboard operable (dots + arrow keys, `aria-current`); scroll rails are focusable; decorative
art is `aria-hidden`; duplicated marquee cards are `aria-hidden` so each review is announced once;
focus-visible outlines are defined. Contrast on the light-green background reads well.

### Clean and reviewable — met
Namespaced `purelane-*` / `pl-*` / `--pl-*`, `theme check` reports 0 errors and 0 warnings in
Purelane files, and the commit history is small and conventional (one concern per commit).

## Production fixes we made (and why)

- **Theme-editor lifecycle**: the prototype's single global IIFE would break on section
  reload; replaced with a registry that inits/tears down per section.
- **Reveal timing**: bottom-aligned hero copy never triggered under the original observer
  margins; reveal now shows anything already in the first viewport instantly.
- **Duplicated review cards** are now `aria-hidden` (the prototype announced them twice).
- **Currency** always uses Shopify money filters (the prototype mixed `₹1,495` and `₹1495`).
- **Water background** optimised for Core Web Vitals (feTurbulence → CSS gradients).
- **Dead PDP/voices CSS and broken nav anchors** dropped; anchors point at real sections.

## Highest-impact gaps to close next

1. Build the 8 missing sections (ingredients, how-it-works, proof + **product rotator**, range
   strip, why-bundles, categories, club/newsletter) and the custom header/footer + nav rail.
2. Match the prototype's section order on the homepage.
3. Upload real product photography (removes the placeholder tiles).
4. Run Lighthouse and tune LCP (fonts, background compositing).
