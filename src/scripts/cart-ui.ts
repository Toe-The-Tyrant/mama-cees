import { addItem, setQty, cartCount, orderUrl, parseCart, type CartLine } from '../lib/cart';

const KEY = 'mama-cees-cart-v1';
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

function load(): CartLine[] {
  try { return parseCart(localStorage.getItem(KEY)); } catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage blocked: cart lives for this page only */ }
}

// Only now that the script is running: show cart controls and arm scroll reveals.
// Anything already on screen is marked shown in the same frame, so nothing flickers.
document.documentElement.classList.add('cart-ready');
$$('.reveal').forEach((el) => {
  const r = el.getBoundingClientRect();
  if (reduceMotion || (r.top < innerHeight && r.bottom > 0)) el.classList.add('shown');
});

let cart = load();
const drawer = $<HTMLDialogElement>('[data-cart-drawer]')!;
const chooser = $<HTMLDialogElement>('[data-option-chooser]')!;
const shop = document.body.dataset.shop || '';
const phone = document.body.dataset.phone || '';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function render() {
  const n = cartCount(cart);
  $$('[data-cart-count]').forEach((el) => { el.textContent = String(n); el.hidden = n === 0; });
  $('[data-cart-lines]')!.innerHTML = cart.map((l) => `
    <li class="line">
      ${l.img ? `<img src="${esc(l.img)}" alt="">` : '<span class="noimg"></span>'}
      <a class="ln" href="${BASE}/products/${encodeURIComponent(l.slug)}/">${esc(l.name)}${l.option ? `<span class="lo">${esc(l.option)}</span>` : ''}</a>
      <span class="qty">
        <button type="button" data-qty="${esc(l.key)}" data-delta="-1" aria-label="One less ${esc(l.name)}">−</button>
        <b>${l.qty}</b>
        <button type="button" data-qty="${esc(l.key)}" data-delta="1" aria-label="One more ${esc(l.name)}">+</button>
      </span>
    </li>`).join('');
  $('[data-cart-empty]')!.hidden = n > 0;
  const send = $<HTMLAnchorElement>('[data-send-order]')!;
  if (n > 0) { send.href = orderUrl(phone, shop, cart); send.setAttribute('aria-disabled', 'false'); }
  else { send.removeAttribute('href'); send.setAttribute('aria-disabled', 'true'); }
  $('[data-clear-cart]')!.hidden = n === 0;
  $$<HTMLButtonElement>('[data-add]').forEach((b) => {
    const q = cart.filter((l) => l.slug === b.dataset.slug).reduce((a, l) => a + l.qty, 0);
    b.classList.toggle('in', q > 0);
    const lbl = b.querySelector('.lbl');
    if (lbl) lbl.textContent = q > 0 ? `In list (${q})` : b.classList.contains('big') ? 'Add to order list' : 'Add';
  });
}

function visibleCartButton(): HTMLElement | null {
  return $$('[data-open-cart]').find((b) => b.offsetParent !== null) ?? null;
}

function fly(from: HTMLElement) {
  const target = visibleCartButton();
  const img = from.closest('.card, .detail')?.querySelector<HTMLImageElement>('img');
  if (target) { target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump'); }
  if (reduceMotion || !img || !target) return;
  const a = img.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const ghost = img.cloneNode() as HTMLImageElement;
  ghost.removeAttribute('srcset');
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    zIndex: '100', borderRadius: '16px', background: '#fff', pointerEvents: 'none', objectFit: 'contain',
    transition: 'all .7s cubic-bezier(.5,-0.3,.6,1)',
  });
  document.body.appendChild(ghost);
  requestAnimationFrame(() => Object.assign(ghost.style, {
    left: `${b.left + b.width / 2 - 12}px`, top: `${b.top + b.height / 2 - 12}px`, width: '24px', height: '24px', opacity: '0.4',
  }));
  setTimeout(() => ghost.remove(), 750);
}

function add(btn: HTMLElement, option?: string) {
  cart = addItem(cart, { slug: btn.dataset.slug!, name: btn.dataset.name!, img: btn.dataset.img, option });
  save();
  render();
  fly(btn);
  const status = $('[data-cart-status]');
  if (status) status.textContent = `${btn.dataset.name}${option ? ` (${option})` : ''} added. ${cartCount(cart)} in your order list.`;
}

let pending: HTMLElement | null = null;
function choose(btn: HTMLElement) {
  const options: string[] = JSON.parse(btn.dataset.options || '[]');
  pending = btn;
  $('[data-choose-name]', chooser)!.textContent = (btn.dataset.name || '').toLowerCase();
  $('[data-choose-options]', chooser)!.innerHTML = options.map((o, i) =>
    `<label><input type="radio" name="opt" value="${esc(o)}"${i === 0 ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('');
  chooser.showModal();
}

let closeTimer: number | undefined;
function openDrawer() {
  clearTimeout(closeTimer);
  drawer.classList.remove('closing');
  if (!drawer.open) drawer.showModal();
}
function closeDialog(d: HTMLDialogElement) {
  if (!d.open) return;
  if (d === drawer && !reduceMotion) {
    d.classList.add('closing');
    closeTimer = window.setTimeout(() => { d.classList.remove('closing'); d.close(); }, 240);
  } else d.close();
}

document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('button, a');
  if (!t) {
    // A click on the dialog element itself but outside its box is a backdrop click.
    const d = e.target as HTMLElement;
    if (d === drawer || d === chooser) {
      const r = d.getBoundingClientRect();
      const me = e as MouseEvent;
      const outside = me.clientX < r.left || me.clientX > r.right || me.clientY < r.top || me.clientY > r.bottom;
      if (outside) closeDialog(d as HTMLDialogElement);
    }
    return;
  }
  if (t.matches('[data-add]')) {
    t.dataset.options ? choose(t) : add(t);
  } else if (t.matches('[data-open-cart]')) {
    openDrawer();
  } else if (t.matches('[data-close]')) {
    closeDialog(t.closest('dialog')!);
  } else if (t.dataset.qty) {
    const line = cart.find((l) => l.key === t.dataset.qty);
    if (line) { cart = setQty(cart, line.key, line.qty + Number(t.dataset.delta)); save(); render(); }
  } else if (t.matches('[data-clear-cart]')) {
    cart = []; save(); render();
  } else if (t.matches('[data-send-order]') && !cart.length) {
    e.preventDefault();
  }
});

$('[data-choose-form]', chooser)!.addEventListener('submit', () => {
  const opt = $<HTMLInputElement>('input[name="opt"]:checked', chooser)?.value;
  if (pending && opt) add(pending, opt);
  pending = null;
});

drawer.addEventListener('cancel', (e) => { e.preventDefault(); closeDialog(drawer); });

// Keep tabs in step
addEventListener('storage', (e) => { if (e.key === KEY) { cart = load(); render(); } });

// Search: filter in place on the all-products page; elsewhere the form goes to that page.
const onListing = location.pathname.replace(/\/+$/, '') === `${BASE}/products`;
const target = onListing ? $('[data-search-target]') : null;
const inputs = $$<HTMLInputElement>('[data-search]');
function filter(q: string) {
  if (!target) return;
  const query = q.trim().toLowerCase();
  let shown = 0;
  $$<HTMLElement>('.card', target).forEach((c) => {
    const hit = !query || (c.dataset.name || '').includes(query);
    c.hidden = !hit;
    if (hit) shown++;
  });
  const empty = $('[data-search-empty]');
  if (empty) empty.hidden = shown > 0;
}
if (target) {
  const q = new URLSearchParams(location.search).get('q') || '';
  inputs.forEach((i) => {
    i.value = q;
    i.addEventListener('input', () => filter(i.value));
    i.form?.addEventListener('submit', (e) => { e.preventDefault(); filter(i.value); });
  });
  if (q) filter(q);
}

// Scroll reveal
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('shown'); io.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal:not(.shown)').forEach((el, i) => { el.style.setProperty('--i', String(i % 6)); io.observe(el); });
} else {
  $$('.reveal').forEach((el) => el.classList.add('shown'));
}

render();
