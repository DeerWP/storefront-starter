import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getProduct, lowestPrice } from "@/lib/deerwp"

type Props = { params: Promise<{ handle: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).handle)
  return { title: product?.title }
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).handle)
  if (!product) notFound()
  return (
    <article className="product">
      {product.thumbnail && <img src={product.thumbnail} alt={product.title} />}
      <div>
        <h1>{product.title}</h1>
        <p className="price">{lowestPrice(product) ?? "Contact us for the price"}</p>
        {/* DeerWP descriptions can contain HTML. Shown as text here; sanitize before rendering it as HTML. */}
        {product.description && <p>{product.description.replace(/<[^>]*>/g, " ")}</p>}
      </div>
    </article>
  )
}
