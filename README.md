# PopcornPens — Shopify store rebuild (Next.js + Liquid theme)

**Live demo: https://hydrowellbico-code.github.io/popcornpens-demo/**

![Home page](docs/home.jpg)

A rebuild of a single-product Shopify store (3D "puffy" pens for kids, Christmas edition), made for my portfolio, in two versions:

1. **Shopify Online Store 2.0 theme** (`shopify-theme/` folder, `POPCORNPENS-1.0.0.zip` archive) — a complete Liquid theme with a **product landing page** (dedicated layout) and the standard store templates.
2. **Next.js front end** (`src/` folder) — the theme's HTML output served page by page with the theme's original scripts (`store.js`, `landing.js`), exported as a static site (the demo above).

The Shopify **email notifications** in Liquid are in `shopify-notifications/`.

## What was built

**Shopify Liquid theme (OS 2.0)**
- `landing.liquid` layout + 10 `lp-*` sections for the home page and product page: scrolling bar, header, **slider gallery + buy box** (1/2/3-kit bundle choice, tick-box add-on products, info tabs, trust badges), steps, image + text blocks, comparison table, guarantee, FAQ, footer with policy popups, sticky bar and **AJAX cart drawer** (configurable minimum order).
- `theme.liquid` layout and store sections: `header`, `announcement` (sale countdown), `main-product`, `deal`, `details`, `features`, `reviews`, `story`, `compare`, `faq`, `newsletter`, `main-collection`, `main-cart`, `main-search`, `main-blog`, `main-article`, `main-page`, `main-404`…
- Snippets `product-card`, `section-image`, `icon`; 11 JSON templates (including `product.json` on the landing page and `product.classic.json` for the previous layout).
- Build-free vanilla JavaScript: cart through the Shopify AJAX API (`/cart/add.js`, `/cart/change.js`), price updates based on bundle and options, gallery slider, sticky buy bar.
- Python theme verification tools (`shopify-theme/tools/`).

**Next.js site (static demo)**
- Each page is the HTML rendered by the theme, with its own CSS/JS; resized Shopify image URLs (`_160x160_crop_center`…) are resolved to local files at build time.
- The theme's calls to the Shopify cart API are emulated in the browser (`src/demo/shim.js`, cart in `localStorage`): add to cart, cart drawer, cart page, header counter and search page work without a server.

## Stack

Shopify Liquid · Online Store 2.0 (sections, blocks, JSON templates, AJAX cart API) · Vanilla JavaScript · Next.js 16 (App Router, static export) · React 19 · TypeScript

## Run locally

```bash
npm ci
npm run dev
```

Media files (`public/cdn/`) are not versioned on `main` to keep the repository light: they are published with the site on the `gh-pages` branch.

## Demo notes

- Checkout disabled: no purchase is possible and no form sends any data.

---

> Rebuilt for portfolio purposes only; the brand and its content belong to their respective owners.
