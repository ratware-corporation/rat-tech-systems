# Rat Tech Systems

A storefront prototype for apparel, tabletop gear, and accessories. The products and prices are sample content. The frontend uses React, TypeScript, Vite, Tailwind CSS, TanStack Query, and Motion for React.

## Run locally

Use Node 20 or newer.

```sh
npm ci
npm run dev
```

`npm run build` checks TypeScript and creates a static build in `dist/`. `npm run preview` serves that build locally. No account is needed to browse, choose a product variant, or edit a sample cart. The browser remembers the cart between visits.

To replay the employee login and Rat Tech Systems splash, open `/?intro=1` on the local or deployed storefront. Refresh that URL to replay it again without changing your saved intro preference.

## Connect Shopify

1. Install Shopify’s Headless sales channel, create a storefront, and publish products to that channel.
2. Set each Shopify product’s **Product type** to `Apparel`, `Tabletop`, or `Accessories` to include it in the matching filter. Other types remain visible under **All**.
3. Copy `.env.example` to `.env.local`. Set `VITE_SHOPIFY_STORE_DOMAIN` to the bare `your-store.myshopify.com` domain and `VITE_SHOPIFY_PUBLIC_STOREFRONT_TOKEN` to the public Storefront token from the Headless channel. Vite embeds these values in the browser bundle. Keep private Storefront tokens and Admin API credentials out of frontend environment variables.
4. Restart the dev server or rebuild the site. Verify your published products, variant availability, subtotal, and checkout in Shopify test mode before launch.

The storefront reads catalog pages from Shopify’s Storefront API, with up to 100 variants per product. The browser keeps a draft cart. At checkout the storefront sends variant IDs and quantities to Shopify, which creates the cart and returns its hosted checkout URL. Shopify handles final pricing, inventory validation, discounts, shipping, tax, payments, and orders. The Shopify path requires a configured store for end-to-end testing.

- [Shopify Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)
- [Shopify cart and checkout](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)

## Storefront assets

The header, favicon, and transition use `public/images/rat-tech-systems-logo.svg`. The transition renders it at low resolution for a pixelated effect. Sample products use static skeleton placeholders. Products from a connected Shopify catalog display their featured images when available.

For **View raw file**, create an image-only file reference product metafield named `custom.raw_artwork` with Storefront API read access, then attach the artwork image to each relevant product.

## 3D garment previews

The Terminal Tee is the first interactive mockup. Select the tee to load its 3D preview. Drag horizontally to turn it or focus the preview and use Left/Right or A/D. The mobile preview accepts horizontal touch gestures and leaves vertical scrolling available. Availability, sizing, price, and purchase stay in the existing product record.

Three.js loads on demand in the existing React/Vite product view. The preview falls back to the product image or supplied artwork if WebGL 2, the model, or a print fails to load. Idle motion pauses when the canvas is offscreen and is disabled with Reduce Motion. The viewer releases the renderer, meshes, materials, and textures when the product view closes.

`src/commerce/garments.ts` maps either sample or Shopify product handles to garment configurations. To add a tee, reuse `/models/standard-tee.glb`, specify a fabric color, and attach PNG print files by zone. A garment can specify a static fallback and matte roughness. Each zone takes an optional normalized center `x`/`y` (origin at the upper left) a width fraction, and the physical UV panel aspect ratio to preserve artwork proportions. Use transparent artwork at roughly 1024 pixels or less per side. Same-origin assets are simplest, and external print hosts must allow CORS. `knockOutBlack` is for the existing flattened print file and also removes intentional dark ink.

For another silhouette, add a commercially cleared, UV-mapped GLB in `public/models`. Use material names `front`, `back`, `leftSleeve`, and `rightSleeve` on printable mesh regions and `trim` on ribbing. Give each printable zone its own 0–1 UVs and upright artwork orientation. Asset setup does not require Blender. `python3 scripts/make-tee.py` regenerates the prototype tee from parametric geometry using only Python's standard library. That mesh approximates folds and seams and is suitable for layout and interaction QA. A production silhouette with approved fit, stitching, drape, and print placement needs a garment-specific model or scan. The first pass assumes a front print on the Terminal Tee.

The Terminal Tee uses a web-optimized copy of the purchased Men T-Shirt GLB. Its outer front panel is UV-mapped for the Terminal Tee graphic, and the viewer supplies the storefront's charcoal fabric material.

To list the Terminal Tee artwork as an orderable print in Shopify, publish a separate product with the handle `decipher-the-pattern-print` to the headless storefront. The catalog nests it under `terminal-tee` when both are available and uses the print product's own Shopify variants, inventory, and prices.
