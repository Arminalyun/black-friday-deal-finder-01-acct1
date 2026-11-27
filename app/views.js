// Deal Verdict — rendering. Pure functions: they return HTML strings and
// never touch the DOM. main.js owns the page, the hash and the events.

import { CATEGORIES } from './data.js';

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** $1,049 or $169.99 — whole dollars without cents, otherwise two decimals. */
export function money(n) {
  const v = Number(n);
  const body = Number.isInteger(v)
    ? v.toLocaleString('en-US')
    : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return '$' + body;
}

/** Discount percent, one decimal, computed from the two prices. */
export function discountPct(d) {
  return Math.round((1 - d.sale / d.usual) * 1000) / 10;
}

export function saving(d) {
  return Math.round((d.usual - d.sale) * 100) / 100;
}

/**
 * Verdict score 0-100: the discount does most of the work, the signal
 * adds a bonus (a NEW LOW is worth more than the same cut on a routine
 * sale). Shown on the detail page with its reasoning, never alone.
 */
export function verdictScore(d) {
  const bonus = d.signal === 'NEW LOW' ? 25 : d.signal === 'STRONG' ? 12 : 0;
  return Math.min(100, Math.round(discountPct(d) * 0.7 + bonus));
}

export function signalLabel(signal) {
  return signal === 'NEW LOW' ? 'NEW LOW' : signal === 'STRONG' ? 'STRONG PRICE' : 'ROUTINE SALE';
}

export function signalClass(signal) {
  return signal === 'NEW LOW' ? 'new-low' : signal === 'STRONG' ? 'strong' : 'routine';
}

export function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}

/** "27 Nov 2026, 09:54 UTC" from an ISO timestamp. */
export function checkedFmt(iso) {
  const dt = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getUTCDate()} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear()}, ${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())} UTC`;
}

function cardHtml(d) {
  const pct = discountPct(d);
  const hot = pct >= 75;
  return `<li class="card">
    <div class="card-top">
      <span class="cat-tag">${esc(categoryLabel(d.category))}</span>
      <span class="pct${hot ? ' hot' : ''}">−${pct}%</span>
    </div>
    <h2><a href="#/deal/${esc(d.id)}">${esc(d.product)}</a></h2>
    <p class="store-line">${esc(d.store)}</p>
    <div class="price-row">
      <span class="sale">${money(d.sale)}</span>
      <span class="usual">${money(d.usual)}</span>
      <span class="save">Save ${money(saving(d))}</span>
    </div>
    <div><span class="verdict ${signalClass(d.signal)}">${signalLabel(d.signal)}</span></div>
    ${d.condition ? `<p class="condition">${esc(d.condition)}</p>` : ''}
    <p class="checked">Checked ${checkedFmt(d.checked)}</p>
    <div class="card-actions">
      <a class="btn btn-ghost" href="#/deal/${esc(d.id)}">Verdict</a>
      <a class="btn btn-store" href="${esc(d.url)}" target="_blank" rel="noopener">Go to store ↗</a>
    </div>
  </li>`;
}

export function listHtml(deals, total) {
  if (deals.length === 0) {
    return `<p class="result-line">Showing <b>0</b> of <b>${total}</b> deals.</p>
      <div class="empty">No deals match that search. Try a different word, store or category.</div>`;
  }
  const shown = deals.length === total
    ? `Showing <b>${total}</b> deals, sorted by biggest discount.`
    : `Showing <b>${deals.length}</b> of <b>${total}</b> deals.`;
  return `<p class="result-line">${shown}</p>
    <ul class="grid">${deals.map(cardHtml).join('')}</ul>`;
}

export function statsHtml(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const avg = deals.length
    ? Math.round(deals.reduce((sum, d) => sum + discountPct(d), 0) / deals.length)
    : 0;
  const totalSave = deals.reduce((sum, d) => sum + saving(d), 0);
  const newLows = deals.filter((d) => d.signal === 'NEW LOW').length;
  return `<div class="stat"><b>${deals.length}</b><span>verified deals</span></div>
    <div class="stat"><b>${stores}</b><span>stores</span></div>
    <div class="stat"><b>−${avg}%</b><span>average discount</span></div>
    <div class="stat"><b>${money(Math.round(totalSave))}</b><span>total savings · ${newLows} new lows</span></div>`;
}

export function detailHtml(d, prev, next) {
  const pct = discountPct(d);
  const score = verdictScore(d);
  const why = d.signal === 'NEW LOW'
    ? `${pct}% off and the lowest price seen — that is why it scores ${score}.`
    : d.signal === 'STRONG'
      ? `${pct}% off, corroborated at the store — that is why it scores ${score}.`
      : `${pct}% off, but an ordinary sale price — that is why it scores ${score}.`;
  return `<div class="detail">
    <a class="back-link" href="#/">← All deals</a>
    <article class="detail-card">
      <span class="cat-tag">${esc(categoryLabel(d.category))} · ${esc(d.store)}</span>
      <h1>${esc(d.product)}</h1>
      <div class="detail-price">
        <span class="sale">${money(d.sale)}</span>
        <span class="usual">${money(d.usual)}</span>
        <span class="save">Save ${money(saving(d))} (−${pct}%)</span>
      </div>
      <div><span class="verdict ${signalClass(d.signal)}">${signalLabel(d.signal)}</span></div>
      <div class="score-wrap">
        <div class="score-label"><span>Verdict score</span><b>${score} / 100</b></div>
        <div class="score-bar"><div class="score-fill ${signalClass(d.signal)}" style="width:${score}%"></div></div>
        <p class="score-why">${esc(why)}</p>
      </div>
      <ul class="fact-list">
        <li><span>Store</span><span>${esc(d.store)}</span></li>
        <li><span>Checked</span><span>${checkedFmt(d.checked)} — prices move fast on Black Friday; this was the price then.</span></li>
        <li><span>Evidence</span><span>${esc(d.evidence)}</span></li>
        ${d.condition ? `<li><span>Condition</span><span class="condition">${esc(d.condition)}</span></li>` : ''}
        ${d.note ? `<li><span>Note</span><span>${esc(d.note)}</span></li>` : ''}
        <li><span>Store link</span><span><a href="${esc(d.url)}" target="_blank" rel="noopener">Open at ${esc(d.store)} ↗</a></span></li>
      </ul>
      <div class="detail-actions">
        <a class="btn btn-store" href="${esc(d.url)}" target="_blank" rel="noopener">Go to store ↗</a>
        <a class="btn btn-ghost" href="#/">Back to all deals</a>
      </div>
    </article>
    <nav class="detail-nav">
      <span>${prev ? `<a href="#/deal/${esc(prev.id)}">← ${esc(prev.product)}</a>` : ''}</span>
      <span>${next ? `<a href="#/deal/${esc(next.id)}">${esc(next.product)} →</a>` : ''}</span>
    </nav>
  </div>`;
}
