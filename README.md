# PopcornPens — reproduction de boutique Shopify (Next.js + thème Liquid)

**Démo en ligne : https://hydrowellbico-code.github.io/popcornpens-demo/**

![Page d'accueil](docs/home.jpg)

Reproduction d'une boutique Shopify mono-produit (stylos 3D « puffy » pour enfants, édition Noël), réalisée pour mon portfolio, en deux versions :

1. **Thème Shopify Online Store 2.0** (dossier `shopify-theme/`, archive `POPCORNPENS-1.0.0.zip`) — thème Liquid complet avec une **landing page produit** (layout dédié) et les templates boutique classiques.
2. **Front-end Next.js** (dossier `src/`) — le rendu HTML du thème servi page par page avec les scripts d'origine du thème (`store.js`, `landing.js`), exporté en site statique (la démo ci-dessus).

Les **notifications e-mail** Shopify en Liquid sont dans `shopify-notifications/`.

## Ce qui a été réalisé

**Thème Shopify Liquid (OS 2.0)**
- Layout `landing.liquid` + 10 sections `lp-*` pour l'accueil et la fiche produit : barre défilante, header, **galerie slider + bloc d'achat** (choix de lots 1/2/3 kits, produits additionnels cochables, onglets d'infos, badges de confiance), étapes, blocs image + texte, tableau comparatif, garantie, FAQ, footer avec pop-ups de politiques, barre collante et **panier tiroir AJAX** (minimum de commande configurable).
- Layout `theme.liquid` et sections boutique : `header`, `announcement` (compte à rebours de soldes), `main-product`, `deal`, `details`, `features`, `reviews`, `story`, `compare`, `faq`, `newsletter`, `main-collection`, `main-cart`, `main-search`, `main-blog`, `main-article`, `main-page`, `main-404`…
- Snippets `product-card`, `section-image`, `icon` ; 11 templates JSON (dont `product.json` sur la landing et `product.classic.json` pour l'ancienne mise en page).
- JavaScript vanilla sans build : panier via l'API AJAX Shopify (`/cart/add.js`, `/cart/change.js`), mise à jour du prix selon le lot et les options, slider de galerie, barre d'achat collante.
- Outils Python de vérification du thème (`shopify-theme/tools/`).

**Site Next.js (démo statique)**
- Chaque page est le HTML rendu par le thème, avec ses propres CSS/JS ; les URL d'images Shopify redimensionnées (`_160x160_crop_center`…) sont résolues vers les fichiers locaux au build.
- Les appels du thème à l'API panier Shopify sont émulés dans le navigateur (`src/demo/shim.js`, panier en `localStorage`) : ajout au panier, panier tiroir, page panier, compteur du header et page de recherche fonctionnent sans serveur.

## Stack

Shopify Liquid · Online Store 2.0 (sections, blocs, templates JSON, API AJAX panier) · JavaScript vanilla · Next.js 16 (App Router, export statique) · React 19 · TypeScript

## Lancer en local

```bash
npm ci
npm run dev
```

Les médias (`public/cdn/`) ne sont pas versionnés sur `main` pour alléger le dépôt : ils sont publiés avec le site sur la branche `gh-pages`.

## Notes sur la démo

- Paiement désactivé : aucun achat n'est possible, aucun formulaire n'envoie de données.

---

> Reproduction réalisée à des fins de portfolio ; ce n'est pas le site officiel de la marque. La marque, les textes et les images appartiennent à leurs propriétaires respectifs.
