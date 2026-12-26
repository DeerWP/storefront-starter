import Link from "next/link"
import { listProducts, lowestPrice } from "@/lib/deerwp"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const products = await listProducts()
  return (
    <>
      <h1>Products</h1>
      {products.length === 0 && <p>No products yet.</p>}
      <ul className="grid">
        {products.map((product) => (
          <li key={product.id}>
            <Link href={`/products/${product.handle}`}>
              {product.thumbnail && <img src={product.thumbnail} alt="" loading="lazy" />}
              <h2>{product.title}</h2>
              <p>{lowestPrice(product) ?? "Contact us for the price"}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
