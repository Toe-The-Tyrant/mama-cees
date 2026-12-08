# Mama Cees website — design

## Intent
Mama Cees is a shop at Tepa OA bus station (Ashanti, Ghana). It sells building, roofing and hardware materials, upholstery supplies and tools. The site lets people find the shop on Google, see what it sells and then **call or WhatsApp** the shop (0549194562, managed by the owner's daughter). It is a showcase, not a store.

## Goals
- The shop shows up when people search online, e.g. "building materials Tepa" or "upholstery foam Tepa".
- Visitors can quickly see what's sold, grouped by category.
- One tap to call or WhatsApp from any product. The WhatsApp message is pre-filled: "Hi Mama Cees, I'm interested in <item>".
- The shop manager can add, edit and remove products, including photos, by herself from her phone.

## Non-goals
- Online ordering, payments, a cart or customer accounts.
- Prices on the site *(my call: prices for cement, roofing sheets and similar items change often; showing "Ask for price" brings people to WhatsApp, which is the point).*

## Anti-goals
- Slow on mobile data. Most visitors will be on phones.
- Needing Caesar or a developer for routine product changes.

## Approaches considered
- **A. Static site + Git-based admin (chosen).** Every product is a real page, which is best for Google. Free hosting, nothing to maintain. The admin logs in with GitHub.
- B. Site + hosted database with a custom admin. Updates are instant, but Google indexes it less reliably, and free database plans pause when inactive. Rejected.
- Admin page: **Pages CMS** (app.pagescms.org, sign in with GitHub). This was chosen over a self-hosted /admin page, which would need an extra login service on Cloudflare.

## Decided
- Code lives in **Caesar's GitHub** and is hosted on **GitHub Pages** (free). The shop manager is added as a collaborator.
- Product editing happens through Pages CMS.
- Shop details: name **Mama Cees** (may change, so it's editable in settings), **Mon–Sat 7am–6pm**, location **Tepa OA bus station**, phone/WhatsApp **+233 54 919 4562**.
- Product photos: open-source images sourced separately (via GPT) and added to the repo.

## Site structure
- **Home:** name, one line on what the shop sells, location, hours, Call and WhatsApp buttons. The six **main items** (Cement, Upholstery leather, Upholstery fabric, Foam, Chair casters, Glue) are featured, followed by the category list.
- **Products:** all items with category filters.
  - Categories: Building & roofing · Painting & finishing · Upholstery · Doors & locks · Windows & glass · Hand tools · Drilling, sanding & heating · Digging & carrying.
- **Product page (one per item):** photo, short description, options where they exist (e.g. Foam: 3-in-1 / 2-in-1 / single; ¼", ½", 1", 1½"), and Call / WhatsApp / "Ask for price" buttons.
- **Visit us:** map, hours, directions ("at Tepa OA bus station"), contact buttons.
- A sticky WhatsApp button on phones.

## Editable content (Pages CMS)
- **Product:** name, category, "main item" toggle, description, options (list), photo.
- **Settings:** shop name, phone, hours, location text, map link.

## SEO
- Page titles and descriptions that mention Tepa.
- LocalBusiness/HardwareStore structured data with hours and phone.
- A sitemap, and fast pages with resized images.
- **Recommended outside the site:** a free Google Business Profile, linked to and from the site. This is the biggest factor for "near me" searches.

## Left to the builder
- Static site generator: **Astro** *(my call: static pages, built-in image resizing, works with Pages CMS content files)*, deployed by a GitHub Actions workflow to Pages.
- Visual style, colours and typography.
- Domain: starts on the free `<username>.github.io/...` address; a custom domain (about $10/year) can be added later.
