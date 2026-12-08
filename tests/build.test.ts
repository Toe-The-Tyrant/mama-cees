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
  fs.writeFileSync(tmpProduct, '---\nname: "Test No Photo"\ncategory: hand-tools\n---\n');
  try {
    execSync('npx astro build', {
      cwd: root,
      stdio: 'pipe',
      env: { ...process.env, SITE_URL: 'https://example.github.io', BASE_PATH: '/mama-cees/' },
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
