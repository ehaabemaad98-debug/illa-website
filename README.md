# ILLA website

Static marketing site for ILLA Logistics (Cairo) — seven pages built with plain
HTML, CSS and JavaScript on [Vite](https://vitejs.dev/). No framework.

## Build

```bash
npm install
npm run dev      # local dev server
npm run build    # outputs to dist/
npm run preview  # serves dist/
```

## Structure

- `index.html` — home: one continuous delivery route (six stops), then
  Software, Frontdoor EG, Services, results, testimonials, about, contact.
- `services.html`, `technology.html`, `frontdoor.html`, `about.html`,
  `careers.html`, `contact.html` — sub-pages, each ending with a "Next stop"
  link to the following page.
- `partials/` — shared header, footer, intro, route rail, client marquee.
  Each page includes them with `<!-- @include partials/_name.html -->`;
  the plugin in `vite.config.js` inlines them at build time. **Edit pages
  through the partials — do not duplicate the header/footer per page.**
- `styles.css` — the whole stylesheet: brand tokens at the top (ILLA red
  `#B61C2A`, light/dark themes), then base, shell, the route system and
  page components.
- `script.js` — theme toggle, intro (home only, once per session), route
  rail with travelling case marker and status chip, scroll reveals, nav
  scrollspy, back-to-top, logo marquee, mobile menu. Everything respects
  `prefers-reduced-motion` and the site works with JavaScript off.
- `public/assets/` — brand logos and photography.

## Notes for editing

- Headlines are sentence case. Route labels and small labels are uppercase
  mono via `--font-mono`.
- The drawn product screens (`figure.vig`) are illustrative, labelled as
  such on the page. Replace with real screenshots when available.
- Numbers used across the site (95%+ fulfilment, 24h delivery, 10–15%
  lower cost, 100% Greater Cairo, 10+ products, 180+ clients, founded
  2019) are pending confirmation.
- English only for now; the CSS keeps an Arabic font hook (`[lang="ar"]`).
