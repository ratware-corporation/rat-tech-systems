import { categories, type CartLine, type Product, type Variant } from './types'

const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim()
const token = import.meta.env.VITE_SHOPIFY_PUBLIC_STOREFRONT_TOKEN?.trim()
const version = import.meta.env.VITE_SHOPIFY_API_VERSION?.trim() || '2026-07'

export const isShopify = Boolean(domain || token)
export const cartStorageKey = `ratware-systems-cart:${domain || 'demo'}`
export const legacyCartStorageKey = `null-sector-cart:${domain || 'demo'}`

async function request<T>(query: string, variables: object, signal?: AbortSignal): Promise<T> {
  if (!domain || !/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(domain) || !token || !/^\d{4}-(01|04|07|10)$/.test(version)) {
    throw new Error('Check the Shopify store domain, public token and API version in the storefront configuration.')
  }

  const response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  })
  if (!response.ok) throw new Error('Shopify is unavailable. Please try again.')

  const result = await response.json() as { data?: T; errors?: { message: string }[] }
  if (!result.data || result.errors?.length) throw new Error(result.errors?.[0]?.message ?? 'Shopify returned an empty response.')
  return result.data
}

interface CatalogPage {
  products: {
    nodes: {
      id: string
      handle: string
      title: string
      productType: string
      description: string
      featuredImage: { url: string; altText: string | null } | null
      rawArtwork: { reference: { image?: { url: string; altText: string | null } | null } | null } | null
      variants: { nodes: (Omit<Variant, 'available'> & { availableForSale: boolean })[] }
    }[]
    pageInfo: { hasNextPage: boolean; endCursor: string | null }
  }
}

export async function loadShopifyCatalog(signal?: AbortSignal): Promise<Product[]> {
  const products: Product[] = []
  let after: string | null = null

  do {
    const page: CatalogPage = await request(`
      query Catalog($after: String) {
        products(first: 24, after: $after) {
          nodes {
            id handle title productType description
            featuredImage { url(transform: { maxWidth: 900 }) altText }
            rawArtwork: metafield(namespace: "custom", key: "raw_artwork") {
              reference { ... on MediaImage { image { url altText } } }
            }
            variants(first: 100) {
              nodes { id title availableForSale price { amount currencyCode } }
            }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    `, { after }, signal)
    for (const item of page.products.nodes) {
      const artwork = item.rawArtwork?.reference?.image
      products.push({
        id: item.id,
        handle: item.handle,
        title: item.title,
        description: item.description,
        category: categories.find((category) => category.toLowerCase() === item.productType.trim().toLowerCase()) ?? 'Other',
        image: item.featuredImage ? { url: item.featuredImage.url, alt: item.featuredImage.altText || item.title } : undefined,
        artwork: artwork ? { url: artwork.url, alt: artwork.altText || `${item.title} artwork` } : undefined,
        variants: item.variants.nodes.map(({ availableForSale, ...variant }) => ({ ...variant, available: availableForSale })),
      })
    }
    after = page.products.pageInfo.hasNextPage ? page.products.pageInfo.endCursor : null
  } while (after)

  return products
}

export async function createShopifyCheckout(lines: CartLine[]): Promise<string> {
  const { cartCreate } = await request<{
    cartCreate: {
      cart: { checkoutUrl: string } | null
      userErrors: { message: string }[]
      warnings: { message: string }[]
    }
  }>(`
    mutation CreateCheckout($input: CartInput!) {
      cartCreate(input: $input) {
        cart { checkoutUrl }
        userErrors { message }
        warnings { message }
      }
    }
  `, { input: { lines: lines.map(({ variantId, quantity }) => ({ merchandiseId: variantId, quantity })) } })

  const problem = cartCreate.userErrors[0] ?? cartCreate.warnings[0]
  if (problem || !cartCreate.cart) throw new Error(problem?.message ?? 'Shopify could not create a checkout.')
  return cartCreate.cart.checkoutUrl
}
