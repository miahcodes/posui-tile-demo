# 2C2P POS Terminal Integration

A Shopify POS UI Extension demo app that sends cart data to a 2C2P payment terminal API.

## Purpose

This demo app showcases how to build a **Shopify POS UI Extension** that:

1. Displays a tile on the POS Smart Grid
2. Shows the current cart total (with discounts applied)
3. Sends cart data to an external payment terminal API (2C2P) when tapped
4. Receives and handles the API response

This is useful for integrating external payment terminals or third-party services with Shopify POS.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Shopify POS App                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Smart Grid Tile                        │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │  "Send to 2C2P"                                     │  │  │
│  │  │   Total: $354.99                                    │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ POST /api/proxy
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Remix App Backend                            │
│                    (Proxy Server)                               │
│  - Handles CORS                                                 │
│  - Forwards requests to external API                            │
│  - Returns response to POS extension                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ POST (JSON)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│               External API (2C2P Terminal)                      │
│               (webhook.site for testing)                        │
└─────────────────────────────────────────────────────────────────┘
```

## Project Structure

```
├── app/
│   └── routes/
│       └── api.proxy.jsx      # Backend proxy for external API calls
├── extensions/
│   └── 2c2p/
│       ├── src/
│       │   ├── Tile.jsx       # POS Smart Grid tile component
│       │   └── Modal.jsx      # Optional modal (not used)
│       └── shopify.extension.toml
└── shopify.app.toml
```

## Key Files

### `extensions/2c2p/src/Tile.jsx`

The POS UI extension tile that:
- Subscribes to cart updates using `useCartSubscription()`
- Displays the `grandTotal` (final amount after discounts)
- Sends cart data to the proxy endpoint on tap

**Cart data available:**
- `grandTotal` - Final total after discounts
- `subtotal` - Total before discounts
- `taxTotal` - Tax amount
- `cartDiscount` - Discount details (amount, code, type)
- `lineItems` - Array of products in cart

### `app/routes/api.proxy.jsx`

A proxy endpoint that:
- Handles CORS (required for POS extensions)
- Accepts requests from the POS extension
- Forwards them to the external API (2C2P/webhook.site)
- Returns the response

**Why a proxy?**
POS UI extensions run in a sandboxed environment. Direct calls to external APIs often fail due to CORS restrictions. The proxy runs on your app's backend where CORS doesn't apply.

## Payload Sent to API

```json
{
  "grandTotal": "354.99",
  "subtotal": "1774.95",
  "taxTotal": "0",
  "discount": 1419.96,
  "discountCode": "BFCM",
  "lineItems": [
    {
      "title": "The Collection Snowboard: Liquid",
      "price": 749.95,
      "quantity": 1,
      "productId": 8292126228665,
      "variantId": 45595912077497
    }
  ],
  "timestamp": "2025-11-26T08:04:04.959Z"
}
```

## Setup

### Prerequisites

1. Node.js (v18.20+)
2. Shopify Partner Account
3. Development Store with POS enabled
4. Shopify CLI installed

### Installation

```bash
# Install dependencies
npm install

# Run the app
shopify app dev
```

### Configuration

1. **Update the proxy endpoint** in `app/routes/api.proxy.jsx`:
   ```javascript
   const EXTERNAL_API_URL = "https://your-2c2p-api-endpoint.com";
   ```

2. **Update the app URL** in `extensions/2c2p/src/Tile.jsx`:
   ```javascript
   const APP_URL = 'https://your-tunnel-url.trycloudflare.com'
   ```
   (The tunnel URL is shown when you run `shopify app dev`)

## Testing

1. Run `shopify app dev`
2. Open Shopify POS on your device
3. Add items to cart
4. Apply a discount (optional)
5. Tap the "Send to 2C2P" tile on the Smart Grid
6. Check your API endpoint for the received data

For testing, you can use [webhook.site](https://webhook.site) to inspect the payloads.

## Key Learnings

### POS Extension Authentication
POS extensions automatically send an `Authorization: Bearer <JWT>` header when making requests to your app's backend. Your CORS config must allow this header:

```javascript
"Access-Control-Allow-Headers": "Content-Type, Authorization"
```

### Cart API
Use `useCartSubscription()` to subscribe to real-time cart updates:
- `grandTotal` - Use this for the final amount (includes discounts)
- `subtotal` - Pre-discount total
- `cartDiscount` - Contains discount amount and code

### Network Access
POS extensions require network access capability in `shopify.extension.toml`:

```toml
[extensions.capabilities]
network_access = true
```

## Resources

- [POS UI Extensions Documentation](https://shopify.dev/docs/api/pos-ui-extensions/latest)
- [Cart API Reference](https://shopify.dev/docs/api/pos-ui-extensions/latest/target-apis/contextual-apis/cart-api)
- [Getting Started with POS Extensions](https://shopify.dev/docs/apps/build/pos/getting-started)

## Tech Stack

- **Framework**: Remix
- **POS Extension**: React with `@shopify/ui-extensions-react`
- **Database**: Prisma + SQLite (for sessions)
- **Deployment**: Supports Heroku, Fly.io, Vercel, etc.
