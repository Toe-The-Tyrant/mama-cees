import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const tmpProduct = path.join(root, 'src/content/products/zz-test-no-photo.md');
const read = (p: string) => fs.readFileSync(path.join(dist, p), 'utf8');
const productSlugs = fs
  .readdirSync(path.join(root, 'src/content/products'))
  .filter((f) => f.endsWith('.md') && !f.startsWith('zz-test'))
  .map((f) => f.replace(/\.md$/, ''));

beforeAll(() => {
  fs.writeFileSync(tmpProduct, '---\nname: "Test No Photo"\ncategory: hand-tools\nmain:\ndescription:\noptions:\nimage:\norder:\n---\n');
  try {
    execSync('npx astro build', {
      cwd: root,
      stdio: 'pipe',
      // Vitest sets process.env.BASE_URL, which would override Astro's base; drop it.
      env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'BASE_URL')), SITE_URL: 'https://example.github.io', BASE_PATH: '/mama-cees/' },
    });
  } finally {
    fs.rmSync(tmpProduct, { force: true });
  }
}, 240_000);
afterAll(() => fs.rmSync(tmpProduct, { force: true }));

describe('home page', () => {
  it('shows location and contact links', () => {
    const html = read('index.html');
    expect(html).toContain('Tepa');
    expect(html).toContain('wa.me/233549194562');
    expect(html).toContain('tel:+233549194562');
  });
  it('features the six main items and lists all categories', () => {
    const html = read('index.html');
    for (const n of ['Cement', 'Upholstery leather', 'Upholstery fabric', 'Foam', 'Chair casters', 'Glue'])
      expect(html).toContain(n);
    for (const l of ['Building &amp; roofing', 'Painting &amp; finishing', 'Upholstery', 'Doors &amp; locks',
      'Windows &amp; glass', 'Hand tools', 'Drilling, sanding &amp; heating', 'Digging &amp; carrying'])
      expect(html).toContain(l);
  });
  it('product without image renders placeholder', () => {
    const html = read('products/category/hand-tools/index.html');
    const card = html.slice(html.indexOf('Test No Photo') - 600, html.indexOf('Test No Photo') + 50);
    expect(card).toContain('class="placeholder"');
  });
});

export { read, productSlugs, dist };

describe('product pages', () => {
  it('every product has a page', () => {
    expect(productSlugs.length).toBe(42);
    for (const s of productSlugs) expect(fs.existsSync(path.join(dist, 'products', s, 'index.html')), s).toBe(true);
  });
  it('category pages list only their products', () => {
    const roofing = read('products/category/building-roofing/index.html');
    expect(roofing).toContain('Roofing sheets');
    expect(roofing).not.toContain('Padlocks');
    expect(roofing).toContain('aria-current="page"');
    for (const c of ['building-roofing', 'painting-finishing', 'upholstery', 'doors-locks', 'windows-glass', 'hand-tools', 'power-tools', 'digging-carrying'])
      expect(fs.existsSync(path.join(dist, 'products/category', c, 'index.html')), c).toBe(true);
  });
  it('foam page shows options and an Ask for price WhatsApp link', () => {
    const html = read('products/foam/index.html');
    for (const o of ['3-in-1', '2-in-1', 'Single', '¼ inch', '½ inch', '1 inch', '1½ inches']) expect(html).toContain(o);
    expect(html).toContain('Ask for price');
    expect(html).toMatch(/href="https:\/\/wa\.me\/233549194562\?text=[^"]*Foam/);
  });
  it('product titles mention Tepa and the shop name', () => {
    expect(read('products/cement/index.html')).toContain('<title>Cement in Tepa | Mama Cees</title>');
  });
  it('listing page shows every product', () => {
    const html = read('products/index.html');
    expect(html).toContain('Wheelbarrows');
    expect(html).toContain('Upholstery leather');
  });
});

describe('visit page and SEO', () => {
  it('visit page shows hours, location and a map', () => {
    const html = read('visit/index.html');
    expect(html).toContain('Monday to Saturday, 7am to 6pm');
    expect(html).toContain('Tepa OA bus station');
    expect(html).toContain('google.com/maps');
  });
  it('has a sitemap and robots.txt', () => {
    expect(fs.existsSync(path.join(dist, 'sitemap-index.xml'))).toBe(true);
    expect(read('robots.txt')).toContain('https://example.github.io/mama-cees/sitemap-index.xml');
  });
  it('home has HardwareStore structured data', () => {
    expect(read('index.html')).toMatch(/application\/ld\+json[^>]*>[^<]*HardwareStore/);
  });
});

describe('review fixes', () => {
  it('visit page does not hard-code closing days', () => {
    expect(read('visit/index.html')).not.toContain('Closed on Sunday');
  });
  it('product pages have an absolute og:image for WhatsApp previews', () => {
    expect(read('products/foam/index.html')).toMatch(/<meta property="og:image" content="https:\/\/example\.github\.io\/mama-cees\/_astro\/[^"]+"/);
    expect(read('index.html')).toMatch(/<meta property="og:image" content="https:\/\/example\.github\.io\/mama-cees\//);
  });
});

describe('base path', () => {
  it('no internal link or asset escapes the /mama-cees/ base', () => {
    const files: string[] = [];
    const walk = (d: string) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) =>
      e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') && files.push(path.join(d, e.name)));
    walk(dist);
    const bad = files.flatMap((f) =>
      [...fs.readFileSync(f, 'utf8').matchAll(/(?:href|src|srcset)="(\/[^"]*)"/g)]
        .map((m) => m[1]).filter((u) => !u.startsWith('/mama-cees/')).map((u) => `${path.relative(dist, f)}: ${u}`));
    expect(bad).toEqual([]);
  });
});

describe('Pages CMS config', () => {
  it('edits products and shop settings with the right fields', async () => {
    const { parse } = await import('yaml');
    const cfg = parse(fs.readFileSync(path.join(root, '.pages.yml'), 'utf8'));
    const products = cfg.content.find((c: any) => c.name === 'products');
    expect(products.type).toBe('collection');
    expect(products.path).toBe('src/content/products');
    const fields = Object.fromEntries(products.fields.map((f: any) => [f.name, f]));
    expect(Object.keys(fields)).toEqual(expect.arrayContaining(['name', 'category', 'main', 'description', 'options', 'image', 'order']));
    expect(fields.category.options.values.map((v: any) => v.value)).toEqual([
      'building-roofing', 'painting-finishing', 'upholstery', 'doors-locks', 'windows-glass', 'hand-tools', 'power-tools', 'digging-carrying',
    ]);
    const shop = cfg.content.find((c: any) => c.name === 'shop');
    expect(shop.type).toBe('file');
    expect(shop.path).toBe('src/data/shop.json');
    const media = Array.isArray(cfg.media) ? cfg.media[0] : cfg.media;
    expect(media.input).toBe('src/assets/products');
    expect(media.output).toBe('../../assets/products');
  });
  it('deploy workflow builds with the repo name as base', () => {
    const wf = fs.readFileSync(path.join(root, '.github/workflows/deploy.yml'), 'utf8');
    expect(wf).toContain('npm run build');
    expect(wf).toContain('actions/deploy-pages');
    expect(wf).toContain('BASE_PATH');
  });
});

describe('redesign: chrome', () => {
  const css = () => fs.readdirSync(path.join(dist, '_astro')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(dist, '_astro', f), 'utf8')).join('\n');
  it('header has cart button and search form; body carries shop settings', () => {
    const html = read('index.html');
    expect(html).toContain('data-open-cart');
    expect(html).toContain('data-cart-count');
    expect(html).toMatch(/<body[^>]*data-shop="Mama Cees"/);
    expect(html).toMatch(/<body[^>]*data-phone="0549194562"/);
    expect(html).toMatch(/<form[^>]*action="\/mama-cees\/products\/"/);
  });
  it('uses Sora, not Archivo, and respects reduced motion', () => {
    const c = css();
    expect(c).toContain('Sora');
    expect(c).not.toContain('Archivo');
    expect(c).toContain('prefers-reduced-motion');
  });
});

describe('redesign: home', () => {
  it('rotating headline lists the main products with images', () => {
    const html = read('index.html');
    const m = html.match(/data-words="([^"]+)"/);
    expect(m).toBeTruthy();
    const words = JSON.parse(m![1].replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    expect(words.map((w: any) => w.name)).toEqual(['Cement', 'Upholstery leather', 'Upholstery fabric', 'Foam', 'Chair casters', 'Glue']);
    for (const w of words) expect(w.img).toMatch(/^\/mama-cees\/_astro\//);
  });
  it('shows the product count and Add buttons on main items', () => {
    const html = read('index.html');
    // +1 for the temporary no-photo product the test build adds
    expect(html).toMatch(new RegExp(`<b[^>]*>${productSlugs.length + 1}</b>`));
    for (const s of ['cement', 'foam', 'glue']) expect(html).toContain(`data-slug="${s}"`);
  });
});

describe('redesign: product pages', () => {
  it('every card on the listing has an Add button; grid is searchable', () => {
    const html = read('products/index.html');
    expect(html).toContain('data-search-target');
    for (const s of productSlugs) expect(html, s).toContain(`data-slug="${s}"`);
  });
  it('foam Add carries its options, cement has none', () => {
    const html = read('products/index.html');
    const btn = (s: string) => html.match(new RegExp(`<button[^>]*data-slug="${s}"[^>]*>`))![0];
    expect(btn('foam')).toContain('data-options=');
    expect(btn('foam')).toContain('1 inch');
    expect(btn('cement')).not.toContain('data-options');
  });
  it('product page works without JS and has Add to order list', () => {
    const html = read('products/foam/index.html');
    expect(html).toContain('Ask for price');
    expect(html).toContain('tel:+233549194562');
    expect(html).toContain('Add to order list');
  });
});

describe('redesign: cart UI', () => {
  it('has the cart drawer and option chooser as dialogs, with a send button', () => {
    const html = read('index.html');
    expect(html).toMatch(/<dialog[^>]*data-cart-drawer/);
    expect(html).toMatch(/<dialog[^>]*data-option-chooser/);
    expect(html).toContain('data-send-order');
  });
  it('ships the cart script', () => {
    const js = fs.readdirSync(path.join(dist, '_astro')).filter((f) => f.endsWith('.js'))
      .map((f) => fs.readFileSync(path.join(dist, '_astro', f), 'utf8')).join('\n');
    const inline = read('index.html');
    expect(js + inline).toContain('mama-cees-cart-v1');
  });
});

describe('redesign: review fixes', () => {
  const css = () => fs.readdirSync(path.join(dist, '_astro')).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(dist, '_astro', f), 'utf8')).join('\n');
  it('content is not hidden by an inline script before the cart script runs', () => {
    expect(read('index.html')).not.toMatch(/classList\.add\(['"]js['"]\)/);
  });
  it('Add and cart buttons are hidden until the cart script is ready', () => {
    expect(css()).toMatch(/html:not\(\.cart-ready\)\s*\[data-add\]/);
  });
  it('uses an accessible darker coral for small text and fills', () => {
    expect(css()).toContain('#c8372d');
  });
  it('products page has its own search field (for phones)', () => {
    expect(read('products/index.html')).toMatch(/<main[\s\S]*<input[^>]*data-search[\s>][\s\S]*<\/main>/);
  });
  it('send order is a real link (works in in-app browsers)', () => {
    expect(read('index.html')).toMatch(/<a[^>]*data-send-order/);
  });
  it('Add buttons include the product name for screen readers and there is a live status', () => {
    const html = read('products/index.html');
    expect(html).toMatch(/data-slug="cement"[^>]*>[\s\S]{0,200}Cement/);
    expect(html).toContain('data-cart-status');
  });
});

describe('meet Mama Cee', () => {
  it('home has an owner section with her photo, placed after the main items', () => {
    const html = read('index.html');
    const meet = html.indexOf('Meet Mama Cee<');
    expect(meet).toBeGreaterThan(html.indexOf('Most asked for'));
    expect(html).toContain('This is Mama Cee, the owner of Mama Cees.');
    expect(html).toContain('Message Mama Cee<');
    expect(html).toMatch(/<img(?=[^>]*alt="Mama Cee, the owner of Mama Cees, at the shop in Tepa")(?=[^>]*src="\/mama-cees\/_astro\/mama-cees)[^>]*>/);
  });
});
