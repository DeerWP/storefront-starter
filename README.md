# DeerWP storefront starter

A small Next.js app that lists products from a [DeerWP](https://www.deerwp.com/en) store through its Store API. Use it as a starting point for a separate landing site, a catalog or another sales channel.

You need a running DeerWP store. DeerWP already includes a complete storefront and page builder, so you do not need this app to open a shop. This repository does not contain DeerWP itself.

## Run

Needs Node.js 22.18 or later.

```bash
npm install
cp .env.example .env.local   # fill in the store domain and publishable key
npm run dev
```

Open http://localhost:3000.

## What is included

- A product grid and a product page, rendered on the server
- The lowest variant price in the store's currency, or a contact message when no price is published
- Store API responses cached for 60 seconds

Cart, checkout, search and promotions are not included. The [Store API documentation](https://github.com/DeerWP/docs/blob/main/en/store-api.md) lists the routes to build them with.

All API calls are in [`lib/deerwp.ts`](lib/deerwp.ts).

## Test

```bash
npm test
npm run typecheck
```

## Tiếng Việt

App Next.js nhỏ, đọc sản phẩm từ một cửa hàng DeerWP qua Store API, để làm trang giới thiệu hoặc kênh bán riêng. Bạn cần có sẵn cửa hàng DeerWP; repo này không chứa mã nguồn DeerWP. Chép `.env.example` thành `.env.local`, điền domain và publishable key, rồi chạy `npm install` và `npm run dev`. Bản mẫu chưa có giỏ hàng và thanh toán.

## License

MIT
