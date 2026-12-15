# Rat Tech Systems

A storefront prototype for apparel, tabletop gear, and accessories. The products and prices are sample content. The frontend uses React, TypeScript, Vite, Tailwind CSS, TanStack Query, and Motion for React.

## Run locally

Use Node 20 or newer.

```sh
npm ci
npm run dev
```

`npm run build` checks TypeScript and creates a static build in `dist/`. `npm run preview` serves that build locally. No account is needed to browse, choose a product variant, or edit a sample cart. The browser remembers the cart between visits.

To replay the employee login and Ratlord Prime splash, open `/?intro=1` on the local or deployed storefront. Refresh that URL to replay it again without changing your saved intro preference.

## Connect Shopify

1. Install Shopify’s Headless sales channel, create a storefront, and publish products to that channel.
2. Set each Shopify product’s **Product type** to `Apparel`, `Tabletop`, or `Accessories` to include it in the matching filter. Other types remain visible under **All**.
3. Copy `.env.example` to `.env.local`. Set `VITE_SHOPIFY_STORE_DOMAIN` to the bare `your-store.myshopify.com` domain and `VITE_SHOPIFY_PUBLIC_STOREFRONT_TOKEN` to the public Storefront token from the Headless channel. Vite embeds these values in the browser bundle. Keep private Storefront tokens and Admin API credentials out of frontend environment variables.
4. Restart the dev server or rebuild the site. Verify your published products, variant availability, subtotal, and checkout in Shopify test mode before launch.

The storefront reads catalog pages from Shopify’s Storefront API, with up to 100 variants per product. The browser keeps a draft cart. At checkout the storefront sends variant IDs and quantities to Shopify, which creates the cart and returns its hosted checkout URL. Shopify handles final pricing, inventory validation, discounts, shipping, tax, payments, and orders. The Shopify path requires a configured store for end-to-end testing.

- [Shopify Headless channel](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/manage-headless-channels)
- [Shopify cart and checkout](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage)

## Storefront assets

The header and favicon use `public/images/rat-tech-systems-logo.svg`. The transition renders a low-resolution, pixelated version of `public/images/ratlord-prime-logo.svg`. Sample products use static skeleton placeholders. Products from a connected Shopify catalog display their featured images when available.

For **View raw file**, create an image-only file reference product metafield named `custom.raw_artwork` with Storefront API read access, then attach the artwork image to each relevant product.
