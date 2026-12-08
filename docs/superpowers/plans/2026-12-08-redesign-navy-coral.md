# Mama Cees Redesign (Navy & Coral + Order List) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole Astro site in the mockup 3 look and add a WhatsApp order list (cart).

**Architecture:**
- Pure cart logic lives in `src/lib/cart.ts` (unit-tested). A small client script, `src/scripts/cart-ui.ts`, wires it to the DOM and to localStorage.
- Components render `data-*` attributes the script reads.
- Pages, content, the CMS config and the deploy workflow are unchanged except for markup and style.

**Tech Stack:** Astro 7, TypeScript, Vitest, `@fontsource-variable/sora`.

**Spec:** `docs/superpowers/specs/2026-12-08-redesign-navy-coral-design.md`. Visual reference: `public/_mockups/3.html`, local only and not committed.

## Global Constraints

- Colours: navy `#10213f`, coral `#ff5a4e`, background `#fbf7f2`, surface `#fff`, line `#ece4da`, field `#f5efe7`, muted `#5f6b80`, WhatsApp green `#1fa855`.
- Font: Sora (self-hosted variable). Remove Archivo.
- WhatsApp order text, exactly: `Hi <shop name>, I'd like to order:\n• <qty> × <name>[ (<option>)]\n…\n\nPlease send me the prices. Thank you!`
- localStorage key: `mama-cees-cart-v1`.
- All motion is disabled under `prefers-reduced-motion: reduce`.
- No new CMS fields. Every internal URL uses `withBase()`. All existing tests keep passing unless a step replaces one.

## Review Focus

1. **Corrupt or old localStorage data** (not JSON, wrong shape): the cart starts empty with no JS error. → Task 1 test `parseCart ignores junk`.
2. **The same product added with two different options:** two separate lines. The same option twice: qty 2. → Task 1 tests.
3. **The shop name or phone changed in settings:** the order message and URL follow. → Task 1 tests use parameters, and Task 4's build test checks that `data-shop`/`data-phone` come from settings.
4. **JavaScript off or failed:** product pages still show "Ask for price on WhatsApp" and Call links. → Task 4 build test.
5. **Keyboard users:** the cart drawer and option chooser open and close with the keyboard (Escape, focusable close button). → Task 5 uses `<dialog>` with `showModal()`, and the build test checks it's a `<dialog>`.

---

### Task 1: Cart logic

**Files:** Create `src/lib/cart.ts`. Test: `tests/cart.test.ts`.

**Interfaces (Produces):**
```ts
export type CartLine = { key: string; slug: string; name: string; option?: string; img?: string; qty: number };
export function lineKey(slug: string, option?: string): string;          // option ? `${slug}::${option}` : slug
export function addItem(cart: CartLine[], item: Omit<CartLine, 'key' | 'qty'>): CartLine[]; // new array
export function setQty(cart: CartLine[], key: string, qty: number): CartLine[];             // qty<=0 removes
export function cartCount(cart: CartLine[]): number;
export function orderMessage(shopName: string, cart: CartLine[]): string;
export function orderUrl(phone: string, shopName: string, cart: CartLine[]): string;         // uses normalizePhone
export function parseCart(raw: string | null): CartLine[];                                    // never throws
```

- [ ] **Step 1: Write failing tests:**
  - Adding `foam` twice with `1 inch` gives one line with qty 2.
  - Adding `foam` with `1 inch` and then `½ inch` gives 2 lines.
  - `setQty(...,0)` removes the line.
  - `cartCount` sums quantities.
  - `orderMessage('Mama Cees', [2×Foam(1 inch), 1×Cement])` equals `"Hi Mama Cees, I'd like to order:\n• 2 × Foam (1 inch)\n• 1 × Cement\n\nPlease send me the prices. Thank you!"`.
  - `orderUrl('054 919 4562', …)` starts with `https://wa.me/233549194562?text=` and decodes back to the message.
  - `parseCart ignores junk`: `null`, `'{'`, `'{"a":1}'` and `'[{"x":1}]'` all give `[]`. A valid array round-trips.
- [ ] **Step 2:** Run `npx vitest run tests/cart.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. `parseCart` keeps only entries with string `slug`/`name`/`key` and a positive integer `qty`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: cart logic for WhatsApp order list`.

### Task 2: New look (tokens, font, layout chrome)

**Files:**
- Modify: `src/styles/global.css` (rewrite tokens and base), `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ContactButtons.astro`
- Replace: `StickyWhatsApp.astro` → `MobileBar.astro`
- Add dependency: `@fontsource-variable/sora`. Remove dependency: `@fontsource-variable/archivo`.

**Produces:**
- The header has: the logo (shop name plus a coral dot); a search `<form action={withBase('products/')}>` with `<input name="q" data-search>`; Products and Visit links; and a cart button `[data-open-cart]` with `[data-cart-count]`.
- `<body data-shop={shop.name} data-phone={shop.phone}>`.
- `MobileBar` (phones only) shows Cart, WhatsApp and Call.
- Global utility classes `.reveal` (scroll reveal) and `.intro` (load-in, `--d` delay), and the `@keyframes rise` used by later tasks.

- [ ] **Step 1: Write failing build tests:**
  - `index.html` contains `data-open-cart` and `data-cart-count`, and has `data-shop="Mama Cees"` and `data-phone="0549194562"` on body.
  - The header search form's action is `/mama-cees/products/`.
  - CSS contains no `Archivo` and does contain `Sora`.
  - `prefers-reduced-motion` appears in the built CSS.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement, matching the mockup 3 header, buttons and pills.
- [ ] **Step 4:** Run the tests. Expected: PASS. Then run `npx astro check`. Expected: 0 errors.
- [ ] **Step 5:** Commit with the message `style: navy & coral design system, Sora, new header and mobile bar`.

### Task 3: Home page

**Files:** Modify `src/pages/index.astro`. Create `src/components/HeroRotator.astro`.

- [ ] **Step 1: Write failing build tests:**
  - `index.html` has `[data-words]` whose JSON lists the names of the 6 `main` products, with each word's image URL alongside.
  - It contains a stats strip with `42` (the computed product count).
  - "Most asked for" shows the 6 main products as cards with Add buttons.
  - All 8 category labels still appear.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the mockup 3 hero:
  - Eyebrow with the location; h1 "We've got your <rotating word>"; lead text; Browse products button and a Call pill.
  - Stage with a morphing coral blob and the product photo.
  - Rotation (2.2s) runs in an inline script that reads `data-words`. It does nothing under reduced motion.
  - Stats strip.
  - Category tiles: one per category with its first product's photo, linking to the category page.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: new home page with rotating headline`.

### Task 4: Product cards, listing, category and product pages

**Files:**
- Modify: `src/components/ProductCard.astro`, `ProductList.astro`, `CategoryChips.astro`, `src/pages/products/[slug].astro`, `src/pages/visit.astro`
- Create: `src/components/AddButton.astro`

**Produces:** `AddButton` renders `<button data-add data-slug data-name data-img data-options='["…"]'>`. `data-img` is a 104px webp from `getImage`.

- [ ] **Step 1: Write failing build tests:**
  - Every product card in `products/index.html` has an `Add` button with `data-slug`.
  - Foam's button has `data-options` containing `1 inch`, and Cement's has no `data-options`.
  - `products/foam/index.html` keeps "Ask for price" (a wa.me link) and the `tel:` link, so it works without JS, and also has an Add button.
  - The products listing has `data-search-target` on the grid.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement in the mockup 3 card style (rounded 22px, lift on hover, image zoom, pill Add button).
  - The product page puts the photo on a coral blob, with option chips, then Add to list, Ask for price and Call.
  - The Visit page gets restyled.
- [ ] **Step 4:** Run the tests. Expected: PASS. The existing product, category and base-path tests must also stay green.
- [ ] **Step 5:** Commit with the message `feat: restyled product pages with Add to list buttons`.

### Task 5: Cart drawer, option chooser and client script

**Files:**
- Create: `src/components/CartDrawer.astro`, `src/components/OptionChooser.astro`, `src/scripts/cart-ui.ts`
- Modify: `src/layouts/Base.astro` (include drawer, chooser and script)

**Consumes:** Task 1 functions and Task 2/4 data attributes.

- [ ] **Step 1: Write failing build tests:**
  - `index.html` contains `<dialog` with `data-cart-drawer` and `data-option-chooser`.
  - A `[data-send-order]` button is present.
  - A bundled script exists in `dist/_astro/*.js` and contains `mama-cees-cart-v1`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement `cart-ui.ts`:
  - Load the cart with `parseCart`. On every change, save and re-render the counts, drawer lines and Add-button state.
  - Add: if `data-options` is present, open the chooser; otherwise add. Then fly the image to the cart button and bump the count.
  - Drawer: `showModal()` and a slide-in. Lines have −/+ and remove. Send opens `orderUrl` in a new tab.
  - Search: filter `[data-search-target] .card` by name. On load, apply `?q=` from the URL.
  - Scroll reveal via `IntersectionObserver`, adding `.shown` to `.reveal`.
  - Honour reduced motion.
- [ ] **Step 4:** Run `npx vitest run` and `npx astro check`. Expected: PASS, 0 errors.
- [ ] **Step 5:** Manual check in the browser:
  - Add Cement, then Foam (choose "1 inch"), Foam again, and Foam ½ inch. The drawer shows 3 lines.
  - Send opens a wa.me URL whose decoded text matches the spec format.
  - Reload: the cart persists.
- [ ] **Step 6:** Commit with the message `feat: cart drawer, option chooser and order-on-WhatsApp`.

### Task 6: Review and publish

- [ ] Run the final review (fresh reviewer) and fix Important findings with tests.
- [ ] Push `main`. The deploy workflow runs; confirm it succeeds.
- [ ] Check the live site on a phone-sized viewport, including the cart flow.
