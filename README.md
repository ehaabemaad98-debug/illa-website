# ILLA website

Static marketing site for ILLA (Cairo) — a distribution and selling company.
Six pages built with plain HTML, CSS and JavaScript on
[Vite](https://vitejs.dev/). No framework.

## Positioning

ILLA presents itself as a **distribution and selling partner** ("Distribution
2.0"), not a logistics group: four selling channels — cash-van, pre-sell with
same-day delivery support, telesales, and a merchant ordering platform —
run on software built in-house. One non-competing brand per category;
40,000 selling opportunities a month. Domain: **illa.com.eg**, email
**info@illa.com.eg**. There is no Frontdoor section on the site.

## Build

```bash
npm install
npm run dev      # local dev server
npm run build    # outputs to dist/
npm run preview  # serves dist/
```

## Structure

- `index.html` — home: hero, brand marquee, the sell-through cycle as four
  stops (cash-van → pre-sell → telesales → merchant platform), then Software
  (benefits, not a product list), Partners (exclusive category), Services,
  results, about, contact.
- `services.html`, `technology.html`, `about.html`, `careers.html`,
  `contact.html` — sub-pages, each ending with a "Next stop" link to the
  following page.
- `partials/` — shared header, footer, intro, route rail, brand marquee.
  Each page includes them with `<!-- @include partials/_name.html -->`;
  the plugin in `vite.config.js` inlines them at build time. **Edit pages
  through the partials — do not duplicate the header/footer per page.**
- `styles.css` — the whole stylesheet: brand tokens at the top (ILLA red
  `#B61C2A`, light/dark themes), then base, shell, the route system and
  page components.
- `script.js` — theme toggle, intro (home only, once per session), route
  rail with travelling case marker and status chip, scroll reveals, nav
  scrollspy, back-to-top, marquee, mobile menu. Everything respects
  `prefers-reduced-motion` and the site works with JavaScript off.
- `public/assets/` — brand logos and photography.

## Notes for editing

- Headlines are sentence case. Route labels and small labels are uppercase
  mono via `--font-mono`.
- The drawn product screens (`figure.vig`) are illustrative, labelled as
  such on the page. Replace with real screenshots when available.
- Numbers used across the site (40,000 selling opportunities a month,
  10,000+ active merchants, 95%+ target achievement, double-digit monthly
  growth, 180+ brands, founded 2019) come from the client; treat them as
  approved for publication.
- English only for now; the CSS keeps an Arabic font hook (`[lang="ar"]`).
