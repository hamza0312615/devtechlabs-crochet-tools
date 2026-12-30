# Crochet Calculators — crochet.devtechlabs.xyz

Static tool website by DevTech Labs (Muhammad Hamza): swatch-first crochet
calculators — blanket size (starting chain + rows, pattern-repeat rounding),
yarn quantity (exact vs buy skeins, dye-lot warning) and gauge resizing
(pattern gauge vs yours, hook direction). Built locally 30 Dec 2026;
NOT deployed yet.

## Pages
- `/` — homepage / cluster hub
- `/blanket-size-calculator/` — baby/throw/twin/queen/custom, in+cm, gauge,
  stitch turning chain, pattern multiple + extra, finished-size check
- `/yarn-calculator/` — weighed-swatch method + labelled rough estimate,
  exact yards/grams, buy skeins rounded up, leftover, dye-lot warning
- `/gauge-calculator/` — resized dimensions, adjusted stitch/row counts,
  hook-size direction only
- `/about/`, `/contact/`, `/privacy-policy/`, `/cookie-policy/`, `/terms/`,
  `404.html`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `og.png`

## Tech
Plain HTML/CSS/JS, no build step, no external fonts/CDNs/images (inline SVG
only). Shared `assets/styles.css`; pure maths in `assets/shared.js`
(`CrochetCalc.blanket/yarnSwatch/yarnEstimate/gauge`, Node-testable);
per-tool JS in `assets/` with `defer`. Clean URLs via folder/`index.html`
+ `vercel.json` (`cleanUrls`, `trailingSlash`, security headers).
Language switcher EN/ES/UR/HI (`assets/i18n.js`, UI labels only, guides stay
in English, RTL for Urdu). Saved project + language in localStorage only —
no tracking; disclosed in privacy/cookie pages. Printable project plan on
every tool.

## Honesty rules
- Swatch-first: user's gauge/swatch/label always win over any table.
- Exact vs buy/work figures always shown separately; estimates labelled rough.
- Original content only; standard craft facts (blanket sizes, yarn weights)
  in own wording, aligned with Craft Yarn Council standards. No competitor
  text or yardage tables copied.
- BreadcrumbList schema only. Titles ≤60 chars, meta ≤155, canonical trailing
  slash, OG 1200×630.

## Spot-checks (verified 30 Dec 2026, Node against shared.js)
- Blanket 50 in @ 14 sts/4 in = 175 sts; chain 178 (dc), 176 (sc), 177 (hdc),
  179 (tr). Repeat 6+2 → 176 sts / 29 repeats / 50.3 in finished.
- Yarn swatch 4×4 in = 8 g, project 50×60 → ratio 187.5 → 1,500 g exact;
  +10% → buy 17 × 200 yd/100 g skeins, ~100 yd leftover.
- Gauge pattern 20 sts/4 in vs yours 16 → 25% wider if following pattern
  count (40 in → 50 in); work 160 sts not 200; smaller hook direction.

## Deploy (coordinator — not done in this build)
Static deploy to Vercel, attach `crochet.devtechlabs.xyz`, add Search Console
property, submit `sitemap.xml`, request indexing, Ahrefs Free check, daily
audience reporting — per the fresh-website SEO standing rule (30 Dec 2026).
Contact: hamzarajpoot0312615@gmail.com. Last updated 30 December 2026.
