# Build notes

A plant-based homecare storefront built as a Shopify **Online Store 2.0** theme
(Dawn-based), ported from a single-file HTML prototype (`purelane-homepage.html`).

## What I'd flag about the original file (`purelane-homepage.html`)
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

## What I changed, and why
- **Ported the prototype into a proper Dawn OS 2.0 theme.** Every screen area is a
  **section with editor blocks** (hero, ingredients, how-it-works/pillars, proof,
  combos, bundles, shop grid, range, why-bundles, categories, trust, signup) plus
  custom **header/footer** section groups, a progress **rail** and a mobile
  **sticky CTA**. Marketing can now restyle/reorder without code.
- **Namespaced everything** to avoid collisions with Dawn: files `purelane-*`,
  CSS classes `pl-*`, CSS variables `--pl-*`. Dawn stays intact and upgradeable.
- **Content moved into the platform** — products + the metafields/metaobjects
  (see [DATA-MODEL.md](DATA-MODEL.md)), created by a reproducible seed script.
  Cards, ratings, bundle contents and reviews all render from real data.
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

## What I'd do with more time
- Real **product photography** and a Lighthouse/CWV pass (self-host + preload fonts,
  image `srcset`, defer non-critical JS).
- A functional **mobile slide-out menu** behind the header burger.
- Move reviews to a dedicated **review app**/UGC pipeline instead of seeded metaobjects.
- Optional **high-fidelity water mode** (the original `feTurbulence`) behind a
  `prefers-reduced-motion` / capability check.
- **CI**: `theme-check`, the offline render harness, and Lighthouse budgets on every PR.
- Externalise the remaining hard-coded copy into locale files for i18n.
