import assert from "node:assert/strict"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import { after, before, test } from "node:test"
import { getProduct, listProducts, lowestPrice, type Product } from "../lib/deerwp.ts"

const price = (amount: number | null) => ({ id: String(amount), title: null, calculated_price: { calculated_amount: amount, currency_code: "vnd" } })
const kettle: Product = { id: "1", title: "Kettle", handle: "kettle", description: null, thumbnail: null, variants: [price(500000), price(350000), price(null)] }

const requests: URL[] = []
let server: Server

before(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost")
    requests.push(url)
    if (req.headers["x-publishable-api-key"] !== "pk_test") return void res.writeHead(400).end("{}")
    const handle = url.searchParams.get("handle")
    const body = url.pathname === "/store/regions"
      ? { regions: [{ id: "reg_1" }] }
      : { products: handle && handle !== kettle.handle ? [] : [kettle] }
    res.end(JSON.stringify(body))
  })
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
  process.env.DEERWP_STORE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  process.env.DEERWP_PUBLISHABLE_KEY = "pk_test"
})
after(() => server.close())

test("lists products with the store's first region", async () => {
  assert.equal((await listProducts())[0].handle, "kettle")
  assert.equal(requests.at(-1)?.searchParams.get("region_id"), "reg_1")
})

test("returns null for an unknown handle", async () => {
  assert.equal(await getProduct("missing"), null)
})

test("shows the lowest published price", () => {
  assert.match(lowestPrice(kettle) ?? "", /^350\.000/)
  assert.equal(lowestPrice({ ...kettle, variants: [price(null)] }), null)
  assert.equal(lowestPrice({ ...kettle, variants: null }), null)
})

test("reports a rejected key", async () => {
  process.env.DEERWP_PUBLISHABLE_KEY = "pk_wrong"
  await assert.rejects(listProducts(), /replied 400/)
})
