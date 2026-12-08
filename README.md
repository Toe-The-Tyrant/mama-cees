# Mama Cees website

A showcase site for Mama Cees, a building and upholstery materials shop at Tepa OA bus station. Visitors browse products and contact the shop by call or WhatsApp.

- **Built with:** Astro (static site), hosted on GitHub Pages
- **Editing:** Pages CMS at https://app.pagescms.org. See [docs/EDITING-GUIDE.md](docs/EDITING-GUIDE.md)
- **Products:** `src/content/products/*.md`; photos in `src/assets/products/`
- **Shop details:** `src/data/shop.json`

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # unit + build tests
```

Every push to `main` builds and deploys through `.github/workflows/deploy.yml`.
