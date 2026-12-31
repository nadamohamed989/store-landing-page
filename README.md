# Store / Restaurant Landing Page

A fast, mobile-first Arabic (RTL) landing page for a small store or
restaurant — plain HTML, CSS and JavaScript, no build step and no
dependencies. Open `index.html` in a browser, or drop the folder on any
static host (GitHub Pages, Netlify, Cloudflare Pages…).

## Features

- Hero section with a clear call to action
- Product / menu grid rendered from one editable list in `script.js`
- Working cart with quantities and a live total (delivery fee included)
- One-tap checkout that sends the order summary via WhatsApp or Telegram
- Fully responsive, RTL layout, system fonts (zero web-font downloads)

## Customize

1. In `script.js`, edit `CONFIG`: store name, phone/WhatsApp number,
   Telegram username, currency and delivery fee.
2. Edit the `PRODUCTS` list: name, price, category, emoji/icon, description.
3. Colors live in the `:root` variables at the top of `styles.css`.

## Files

```
index.html   page structure
styles.css   RTL responsive styling
script.js    products, cart logic, checkout links
```
