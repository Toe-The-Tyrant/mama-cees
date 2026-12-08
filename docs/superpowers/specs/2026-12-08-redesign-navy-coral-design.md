# Mama Cees redesign: Bold Navy & Coral + WhatsApp order list

## Intent
Caesar found the first version "beginner-ish / 2001". He wants it to feel like a modern online store (references: supplymaster.store, acehardware.com), with fresh colours, some movement, and a way for customers to **pick several items into a list and send the whole list to the shop on WhatsApp**. He picked mockup 3 (`public/_mockups/3.html`, local only).

## Goals
- The whole site uses the mockup 3 look: navy `#10213f`, coral `#ff5a4e`, warm off-white `#fbf7f2`, white cards, and the Sora typeface. Corners are large and rounded, with pill buttons.
- **Movement:**
  - Home headline cycles through what the shop sells, and the product photo crossfades on a morphing coral shape.
  - Sections reveal as you scroll, and cards lift on hover.
  - The photo "flies" into the cart button when an item is added, and the cart icon bumps.
  - The cart drawer slides in.
  - All motion is off when the device asks for reduced motion.
- **Order list (cart):**
  - There's an Add button on every product card and product page, and the header shows a cart button with a count.
  - A slide-out drawer lets people change amounts and remove items.
  - **Send order on WhatsApp** opens WhatsApp with this text: `Hi <shop name>, I'd like to order:` / `• 2 × Foam (1 inch)` … / `Please send me the prices. Thank you!`
  - The list is saved in the browser (localStorage), so it survives page changes and reloads.
- **Items with options (e.g. Foam):** Add opens a small chooser to pick one option before it goes into the list. The same item with different options appears as separate lines. *(My call: otherwise the shop has to ask "which foam?" every time.)*
- **Search** in the header: on the Products page it filters products as you type. On other pages it takes you to Products with your search filled in.
- **Home stats strip:** item count (computed), "6 days a week", "1 tap to order".

## Kept from v1 (no change)
- Astro static site, GitHub Pages and the deploy workflow.
- Pages CMS admin and content files. **No new admin fields.**
- A page per product and per category (good for Google), structured data, sitemap, robots and og:image.
- Call buttons, the sticky mobile WhatsApp/Call bar, and the Visit page. The bottom bar on phones becomes **Cart + WhatsApp + Call**.
- Product photos (still temporary until the Tepa photos).

## Non-goals
- Prices, payments, stock levels, customer accounts.
- A delivery/checkout form. The WhatsApp chat is the checkout.

## Anti-goals
- Heavy JavaScript or a framework that slows phones on mobile data. The cart is a small plain script.
- Motion that gets in the way: no autoplay sound, nothing that blocks reading.

## Approaches considered
- **Restyle the existing Astro site and add a small vanilla JS cart (chosen).** It keeps everything that works (admin, Google pages, deploy), and the cart is ~150 lines.
- Add React/Preact for the cart. More weight and a build dependency for something small. Rejected.
- Move to a hosted store builder (Shopify etc.). Monthly cost, and it loses the free admin. Rejected.

## Left to the builder
- Self-host Sora via `@fontsource-variable/sora`, replacing Archivo.
- Rotating-word list: taken from products marked "Show on the home page", so the admin controls it.
- Exact layout of product and category pages in the new style.
- Cart JS lives in one module included by the layout. The cart drawer and option chooser are accessible: focus is trapped while open, Escape closes them, and they have labelled buttons.
