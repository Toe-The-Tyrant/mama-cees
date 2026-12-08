# Mama Cees Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A fast static showcase site for Mama Cees (Tepa) where visitors browse products and call or WhatsApp the shop. The shop manager edits products through Pages CMS.

**Architecture:** An Astro static site. Products are Markdown files in an Astro content collection, and shop details live in one JSON file. Pages CMS edits both through GitHub. A GitHub Actions workflow builds the site and deploys it to GitHub Pages. Category filtering uses static pages per category, with no client-side JS.

**Tech Stack:** Astro 5, TypeScript, Vitest, `@astrojs/sitemap`, Pages CMS (`.pages.yml`), GitHub Actions (`withastro/action`).

**Spec:** `docs/2026-12-08-mama-cees-website-design.md`

## Global Constraints

- Project root: `mama-cees-site/`. All paths below are relative to it.
- Phone/WhatsApp: `+233 54 919 4562`. wa.me needs digits only: `233549194562`.
- WhatsApp pre-filled text: `Hi <shop name>, I'm interested in <item>`. Use the shop name from settings; never hard-code it.
- Hours: Mon–Sat 7am–6pm. Location text: "Tepa OA bus station". Region: Ashanti, Ghana.
- No prices anywhere. Product pages show an "Ask for price" button that opens WhatsApp.
- Main items (featured on Home): Cement, Upholstery leather, Upholstery fabric, Foam, Chair casters, Glue.
- Categories (slug → label): `building-roofing` Building & roofing · `painting-finishing` Painting & finishing · `upholstery` Upholstery · `doors-locks` Doors & locks · `windows-glass` Windows & glass · `hand-tools` Hand tools · `power-tools` Drilling, sanding & heating · `digging-carrying` Digging & carrying.
- Mobile-first. Every image goes through `astro:assets` `<Image>` with `widths` and `sizes`. No web fonts heavier than one family (two weights).
- Every internal link and asset URL goes through `withBase()`. The site is served under `/<repo>/` on GitHub Pages.

## Review Focus

1. **A product saved without a photo:** the build still passes and a neutral placeholder tile with the item name is shown. → Task 3 test `product without image renders placeholder`.
2. **The manager types the phone as `054 919 4562`, `0549194562` or `+233 54-919-4562`:** wa.me and tel links still come out as `233549194562` / `+233549194562`. → Task 1 tests on `normalizePhone`.
3. **Item names with `¾`, `½`, `&` or `'`:** the WhatsApp text is URL-encoded correctly and the slug is ASCII-safe. → Task 1 tests.
4. **The project-site base path (`/mama-cees/`):** links and images don't 404. → Task 6 build check greps `dist/` for root-absolute `href="/` links.
5. **The shop gets renamed in settings:** the title, header, JSON-LD and WhatsApp text all change. → Task 2 test `shop name flows from settings`.

---

### Task 1: Scaffold + contact link helpers

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `src/lib/contact.ts`, `src/lib/url.ts`
- Test: `tests/contact.test.ts`

**Interfaces:**
- Produces:
  - `normalizePhone(raw: string): string` returns international digits (`"233549194562"`).
  - `whatsappUrl(phone: string, shopName: string, item?: string): string`
  - `telUrl(phone: string): string` returns `"tel:+233549194562"`.
  - `withBase(path: string): string` prefixes `import.meta.env.BASE_URL` and avoids `//`.

- [ ] **Step 1:** Run `git init`, scaffold Astro (`npm create astro@latest -- --template minimal --typescript strict --no-install`), then add `vitest` and `@astrojs/sitemap`. Configure `astro.config.mjs` to read `site` and `base` from `process.env.SITE_URL` / `process.env.BASE_PATH`, defaulting to `http://localhost:4321` and `/`.
- [ ] **Step 2: Write the failing tests** in `tests/contact.test.ts`:
  - `normalizePhone` maps `"0549194562"`, `"054 919 4562"`, `"+233 54-919-4562"` and `"233549194562"` all to `"233549194562"`.
  - `whatsappUrl("0549194562","Mama Cees","¾-inch plywood")` equals `"https://wa.me/233549194562?text=" + encodeURIComponent("Hi Mama Cees, I'm interested in ¾-inch plywood")`.
  - `whatsappUrl("0549194562","Mama Cees")` (no item) uses the text `"Hi Mama Cees, I'd like to ask about your products"`.
  - `telUrl("054 919 4562") === "tel:+233549194562"`.
- [ ] **Step 3:** Run `npx vitest run`. Expected: FAIL (module not found).
- [ ] **Step 4:** Implement `src/lib/contact.ts` and `src/lib/url.ts`. Rule for `normalizePhone`: strip non-digits; if it starts with `0`, replace the `0` with `233`.
- [ ] **Step 5:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 6:** Commit with the message `feat: scaffold Astro site and contact link helpers`.

### Task 2: Content model — shop settings + products collection

**Files:**
- Create: `src/data/shop.json`, `src/lib/shop.ts`, `src/lib/categories.ts`, `src/content.config.ts`, `src/content/products/*.md`, `src/assets/products/.gitkeep`
- Test: `tests/content.test.ts`

**Interfaces:**
- Produces:
  - `shop.json` holds `{ name, phone, hoursText, hours: [{days:"Mo-Sa", opens:"07:00", closes:"18:00"}], location, region:"Ashanti", country:"GH", mapUrl }`.
  - `getShop(): Shop`
  - `CATEGORIES: {slug,label}[]` in Global Constraints order.
  - Products collection schema: `{ name: string, category: enum(category slugs), main: boolean (default false), description: string (optional), options: string[] (default []), image: image() (optional), order: number (default 100) }`. The slug is the file name.
  - `localBusinessJsonLd(shop: Shop, siteUrl: string): object` lives in `src/lib/shop.ts`.

- [ ] **Step 1: Write failing tests:**
  - `localBusinessJsonLd` returns `@type: "HardwareStore"`, `name` = shop.name, `telephone: "+233549194562"`, and `openingHoursSpecification` with Mo–Sa 07:00–18:00.
  - `shop name flows from settings`: calling it with `{...shop, name:"Test Shop"}` makes `name` `"Test Shop"`.
  - Every slug in `CATEGORIES` matches the Global Constraints list exactly.
- [ ] **Step 2:** Run `npx vitest run`. Expected: FAIL.
- [ ] **Step 3:** Implement the files. Seed one `.md` per item in the spec's product list, using ASCII kebab-case file names (e.g. `three-quarter-inch-plywood.md`).
  - Set `main: true` on the 6 main items.
  - Foam gets `options: ["3-in-1","2-in-1","Single","¼ inch","½ inch","1 inch","1½ inches"]`.
  - Each item gets a one-sentence factual description, and no image yet.
- [ ] **Step 4:** Run `npx vitest run && npx astro check`. Expected: PASS, 0 errors.
- [ ] **Step 5:** Commit with the message `feat: product collection and shop settings`.

### Task 3: Layout, Home, product grid components

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/ContactButtons.astro`, `src/components/StickyWhatsApp.astro`, `src/components/ProductCard.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/styles/global.css`, `src/pages/index.astro`
- Test: `tests/build.test.ts` (runs against `dist/` after `astro build`)

**Interfaces:**
- Consumes: Task 1 helpers, Task 2 `getShop`, `CATEGORIES`, products collection.
- Produces:
  - `<Base title description>` emits the `<title>`, meta description, canonical, OG tags and JSON-LD on every page.
  - `<ContactButtons item?>` shows Call and WhatsApp.
  - `<ProductCard product>` links to `/products/<slug>/`.

- [ ] **Step 1:** Use the frontend-design skill for the visual direction. Pick warm, sturdy and trustworthy, readable outdoors on a phone. Record the palette and type in `src/styles/global.css` custom properties.
- [ ] **Step 2: Write failing tests** in `tests/build.test.ts` (`beforeAll` runs `npm run build`):
  - `dist/index.html` contains `Tepa`, `wa.me/233549194562` and `tel:+233549194562`.
  - All 6 main item names appear in it, and all 8 category labels.
  - `product without image renders placeholder`: the card for a product with no image contains `class="placeholder"` and the product name.
- [ ] **Step 3:** Run `npx vitest run tests/build.test.ts`. Expected: FAIL.
- [ ] **Step 4:** Build the Home page following the spec's Home section: hero with name, one-liner, location, hours and contact buttons; main items grid; category list. The sticky WhatsApp button only shows below 768px.
- [ ] **Step 5:** Run `npx vitest run`. Expected: PASS.
- [ ] **Step 6:** Commit with the message `feat: layout and home page`.

### Task 4: Products listing, category pages, product pages

**Files:**
- Create: `src/pages/products/index.astro`, `src/pages/products/category/[category].astro`, `src/pages/products/[slug].astro`
- Test: add to `tests/build.test.ts`

- [ ] **Step 1: Write failing tests:**
  - Every `src/content/products/*.md` has `dist/products/<slug>/index.html`.
  - Each of the 8 categories has `dist/products/category/<slug>/index.html` listing only its products.
  - `dist/products/foam/index.html` contains every foam option string and an "Ask for price" link whose href starts with `https://wa.me/233549194562?text=` and includes the encoded `Foam`.
  - The `<title>` of each product page matches `<Name> in Tepa | <shop name>`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement the pages.
  - The listing has category filter chips that link to the category pages (no JS); the current chip is marked with `aria-current="page"`.
  - Product page order: image or placeholder, name, description, options as chips, then ContactButtons and Ask for price.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: product listing, category and product pages`.

### Task 5: Visit page, SEO extras

**Files:**
- Create: `src/pages/visit.astro`, `public/robots.txt`, `public/favicon.svg`
- Modify: `astro.config.mjs` (sitemap integration)
- Test: add to `tests/build.test.ts`

- [ ] **Step 1: Write failing tests:**
  - `dist/visit/index.html` contains the hours text and "Tepa OA bus station", plus a map iframe or link built from `shop.mapUrl`.
  - `dist/sitemap-index.xml` exists.
  - `dist/index.html` has `application/ld+json` containing `HardwareStore`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement.
  - Set `mapUrl` to a Google Maps search URL for `Tepa OA bus station, Ghana` until the Google Business Profile exists.
  - `robots.txt` allows everything and references the sitemap.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit with the message `feat: visit page and SEO`.

### Task 6: Pages CMS config, deploy workflow, handover guide

**Files:**
- Create: `.pages.yml`, `.github/workflows/deploy.yml`, `README.md`, `docs/EDITING-GUIDE.md`
- Test: add to `tests/build.test.ts`

- [ ] **Step 1: Write failing tests:**
  - Parse `.pages.yml` with `yaml`. It has a `products` collection at path `src/content/products` whose fields match the Task 2 schema (category options = the 8 slugs) and a `shop` file entry at `src/data/shop.json`.
  - Media input is `src/assets/products`, and output is the relative path the collection's `image()` resolves (`../../assets/products`).
  - **Base path:** with `BASE_PATH=/mama-cees/` the build produces no `href="/` or `src="/` that lacks the `/mama-cees/` prefix anywhere in `dist/**/*.html`.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3:** Implement.
  - `deploy.yml` runs on push to `main` with `withastro/action` and `actions/deploy-pages`. It passes `SITE_URL=https://<owner>.github.io` and `BASE_PATH=/${{ github.event.repository.name }}/`.
  - `EDITING-GUIDE.md` is a plain-language phone walkthrough for the shop manager: open app.pagescms.org, sign in with GitHub, add or edit a product, upload a photo, Save, and wait about 2 minutes. It also covers setting up a Google Business Profile.
- [ ] **Step 4:** Run `npx vitest run && npx astro check`. Expected: all PASS.
- [ ] **Step 5:** Commit with the message `feat: Pages CMS config, deploy workflow, editing guide`.
- [ ] **Step 6 (Caesar):** Create the GitHub repo `mama-cees` and push. Set Settings → Pages → Source to "GitHub Actions". Add the shop manager as a collaborator. The site goes live at `https://<owner>.github.io/mama-cees/`.

### Task 7: Product photos (when GPT's images arrive)

- [ ] Put the images in `src/assets/products/` with names matching the product slugs, set `image:` in each product's front matter, and check the licences are recorded in `docs/image-credits.md`. Run the full tests, then commit.
