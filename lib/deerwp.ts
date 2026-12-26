const REVALIDATE_SECONDS = 60
const PRODUCT_FIELDS = "id,title,handle,description,thumbnail,*variants.calculated_price"

type Price = { calculated_amount: number | null; currency_code: string | null }

export type Product = {
  id: string
  title: string
  handle: string
  description: string | null
  thumbnail: string | null
  variants: { id: string; title: string | null; calculated_price?: Price | null }[] | null
}

async function storeFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const base = process.env.DEERWP_STORE_URL
  const key = process.env.DEERWP_PUBLISHABLE_KEY
  if (!base || !key) throw new Error("Set DEERWP_STORE_URL and DEERWP_PUBLISHABLE_KEY in .env.local")

  const url = new URL(`/store${path}`, base)
  url.search = new URLSearchParams(params).toString()
  const res = await fetch(url, {
    headers: { "x-publishable-api-key": key },
    next: { revalidate: REVALIDATE_SECONDS },
  } as RequestInit)
  if (!res.ok) throw new Error(`Store API ${url.pathname} replied ${res.status}`)
  return res.json() as Promise<T>
}

async function regionId(): Promise<string> {
  if (process.env.DEERWP_REGION_ID) return process.env.DEERWP_REGION_ID
  const { regions } = await storeFetch<{ regions: { id: string }[] }>("/regions", { limit: "1" })
  if (!regions[0]) throw new Error("The store has no region, so prices cannot be calculated")
  return regions[0].id
}

export async function listProducts(limit = 24): Promise<Product[]> {
  const { products } = await storeFetch<{ products: Product[] }>("/products", {
    region_id: await regionId(),
    fields: PRODUCT_FIELDS,
    limit: String(limit),
  })
  return products
}

export async function getProduct(handle: string): Promise<Product | null> {
  const { products } = await storeFetch<{ products: Product[] }>("/products", {
    region_id: await regionId(),
    fields: PRODUCT_FIELDS,
    handle,
    limit: "1",
  })
  return products[0] ?? null
}

/** Lowest variant price, or null when the store does not publish one. */
export function lowestPrice(product: Product, locale = "vi-VN"): string | null {
  const prices = (product.variants ?? [])
    .map((variant) => variant.calculated_price)
    .filter((price): price is { calculated_amount: number; currency_code: string } =>
      price?.calculated_amount != null && Boolean(price.currency_code))
    .sort((a, b) => a.calculated_amount - b.calculated_amount)
  if (!prices[0]) return null
  return new Intl.NumberFormat(locale, { style: "currency", currency: prices[0].currency_code })
    .format(prices[0].calculated_amount)
}
