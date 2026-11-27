// Deal Verdict — the app. Hash routes: #/ (the list, filters in the
// query: ?cat=&store=&min=&sort=&q=) and #/deal/<id> (one deal's verdict).
// Filters live in the hash so a view can be linked and screenshotted.

import { CATEGORIES, DEALS } from './data.js';
import {
  categoryLabel, detailHtml, discountPct, listHtml, statsHtml, verdictScore,
} from './views.js';

const view = document.getElementById('view');
const statsEl = document.getElementById('stats');
const chipsEl = document.getElementById('chips');
const searchEl = document.getElementById('search');
const storeEl = document.getElementById('store-filter');
const minEl = document.getElementById('min-filter');
const sortEl = document.getElementById('sort-filter');

const SORTS = {
  discount: (a, b) => discountPct(b) - discountPct(a) || (b.usual - b.sale) - (a.usual - a.sale),
  score: (a, b) => verdictScore(b) - verdictScore(a) || discountPct(b) - discountPct(a),
  saving: (a, b) => (b.usual - b.sale) - (a.usual - a.sale),
  'price-asc': (a, b) => a.sale - b.sale,
  'price-desc': (a, b) => b.sale - a.sale,
  name: (a, b) => a.product.localeCompare(b.product),
};

const DEFAULTS = { cat: 'all', store: 'all', min: 0, sort: 'discount', q: '' };

let state = { ...DEFAULTS };

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query ?? '');
  if (path.startsWith('/deal/')) {
    return { route: 'deal', id: decodeURIComponent(path.slice(6)), params };
  }
  const cat = params.get('cat') ?? 'all';
  const store = params.get('store') ?? 'all';
  const min = Number(params.get('min') ?? 0) || 0;
  const sort = SORTS[params.get('sort') ?? ''] ? params.get('sort') : 'discount';
  const q = params.get('q') ?? '';
  return { route: 'list', state: { cat, store, min, sort, q } };
}

function queryString(s) {
  const p = new URLSearchParams();
  if (s.cat !== 'all') p.set('cat', s.cat);
  if (s.store !== 'all') p.set('store', s.store);
  if (s.min) p.set('min', String(s.min));
  if (s.sort !== 'discount') p.set('sort', s.sort);
  if (s.q) p.set('q', s.q);
  const qs = p.toString();
  return qs ? `#/?${qs}` : '#/';
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  const list = DEALS.filter((d) => {
    if (state.cat !== 'all' && d.category !== state.cat) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q && !(d.product.toLowerCase().includes(q) || d.store.toLowerCase().includes(q))) return false;
    return true;
  });
  return [...list].sort(SORTS[state.sort]);
}

function syncControls() {
  searchEl.value = state.q;
  storeEl.value = state.store;
  minEl.value = String(state.min);
  sortEl.value = state.sort;
  for (const chip of chipsEl.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', chip.dataset.cat === state.cat ? 'true' : 'false');
  }
}

function renderChips() {
  chipsEl.innerHTML = CATEGORIES.map((c) => {
    const n = c.id === 'all' ? DEALS.length : DEALS.filter((d) => d.category === c.id).length;
    return `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">${c.label} <span class="count">${n}</span></button>`;
  }).join('');
}

function renderStores() {
  const counts = new Map();
  for (const d of DEALS) counts.set(d.store, (counts.get(d.store) ?? 0) + 1);
  const stores = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  storeEl.innerHTML = '<option value="all">All stores</option>' + stores.map((s) =>
    `<option value="${s}">${s} (${counts.get(s)})</option>`).join('');
}

function render() {
  window.__shotReady = false;
  const parsed = parseHash();
  if (parsed.route === 'deal') {
    const deal = DEALS.find((d) => d.id === parsed.id);
    if (deal) {
      const order = [...DEALS].sort(SORTS.discount);
      const i = order.findIndex((d) => d.id === deal.id);
      view.innerHTML = detailHtml(deal, order[i - 1] ?? null, order[i + 1] ?? null);
    } else {
      state = { ...DEFAULTS };
      syncControls();
      view.innerHTML = listHtml(filtered(), DEALS.length);
    }
  } else {
    state = parsed.state;
    syncControls();
    view.innerHTML = listHtml(filtered(), DEALS.length);
  }
  requestAnimationFrame(() => { window.__shotReady = true; });
}

function pushStateToHash() {
  history.replaceState(null, '', queryString(state));
}

chipsEl.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  state = { ...state, cat: chip.dataset.cat };
  pushStateToHash();
  render();
});

storeEl.addEventListener('change', () => {
  state = { ...state, store: storeEl.value };
  pushStateToHash();
  render();
});

minEl.addEventListener('change', () => {
  state = { ...state, min: Number(minEl.value) };
  pushStateToHash();
  render();
});

sortEl.addEventListener('change', () => {
  state = { ...state, sort: sortEl.value };
  pushStateToHash();
  render();
});

searchEl.addEventListener('input', () => {
  state = { ...state, q: searchEl.value };
  pushStateToHash();
  render();
});

window.addEventListener('hashchange', render);

statsEl.innerHTML = statsHtml(DEALS);
renderChips();
renderStores();
render();
