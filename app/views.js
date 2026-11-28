// HTML for Deal Hound's pages, built from the deal data. Every value is
// escaped before it goes into the page.
//
//   list    the deal board: stats, search, category chips, store /
//           discount / verdict filters, sort, deal cards
//   detail  one deal: price, verdict and its evidence, check time,
//           source, store link, cross-store comparison when it exists
//   compare the same product at every store that sells it, side by side
//   sources how every price was checked, and the sources used

import { CATEGORIES, STORES, deals, discountOf, savedOf, sourceById } from './data.js';
import { SORTS } from './filters.js';

export const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const day = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
const endDay = (iso) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export const VERDICT_LABEL = { 'new-low': 'NEW LOW', strong: 'STRONG DEAL', routine: 'ROUTINE SALE' };

export function verdictBadge(d) {
  return `<span class="badge ${d.signal}">${VERDICT_LABEL[d.signal]}</span>`;
}

function card(d) {
  const compare =
    d.group && deals.filter((x) => x.group === d.group).length > 1
      ? `<a class="link-quiet" href="#/compare/${encodeURIComponent(d.group)}">Compare at ${deals.filter((x) => x.group === d.group).length} stores</a>`
      : '';
  return `<li class="card">
  <span class="badge discount">${discountOf(d)}% off</span>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span><span>${escape(d.category)}</span><span>Ends ${endDay(d.ends)}</span></p>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">was <s>${usd(d.was)}</s></span><span class="save">Save ${usd(savedOf(d))}</span></p>
  ${verdictBadge(d)}
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Price checked ${day(d.checked)} &middot; ${escape(sourceById(d.source).name)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &nearr;</a>${compare}</p>
</li>`;
}

export function dealCards(shown) {
  if (shown.length === 0) return '<p class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</p>';
  return `<ul class="deals">${shown.map(card).join('')}</ul>`;
}

export function statsBar(shown) {
  const totalSaved = shown.reduce((sum, d) => sum + savedOf(d), 0);
  const maxOff = shown.length > 0 ? Math.max(...shown.map(discountOf)) : null;
  const newLows = shown.filter((d) => d.signal === 'new-low').length;
  return `<ul class="stats">
  <li><b>${shown.length}</b><span>checked deals</span></li>
  <li><b>${new Set(shown.map((d) => d.store)).size}</b><span>stores</span></li>
  <li><b>${maxOff === null ? '—' : `${maxOff}%`}</b><span>biggest discount</span></li>
  <li><b>${usd(Math.round(totalSaved))}</b><span>total savings</span></li>
  <li><b>${newLows}</b><span>new lows</span></li>
</ul>`;
}

export function listPage(state, shown) {
  const { query, category, store, minDiscount, signal, sort } = state;
  const chips = [''].concat(CATEGORIES).map(
    (c) =>
      `<button class="chip" data-category="${escape(c)}" aria-pressed="${category === c}">${c === '' ? 'All categories' : escape(c)}</button>`,
  ).join('');
  const storeOptions = [''].concat(STORES).map(
    (s) => `<option value="${escape(s)}" ${store === s ? 'selected' : ''}>${s === '' ? 'All stores' : escape(s)}</option>`,
  ).join('');
  const discountOptions = [0, 20, 40, 50].map(
    (n) => `<option value="${n}" ${minDiscount === n ? 'selected' : ''}>${n === 0 ? 'Any discount' : `${n}% off or more`}</option>`,
  ).join('');
  const signalOptions = [
    ['', 'Any verdict'],
    ['new-low', 'New lows only'],
    ['strong', 'Strong deals only'],
    ['routine', 'Routine sales only'],
  ].map(([v, label]) => `<option value="${v}" ${signal === v ? 'selected' : ''}>${label}</option>`).join('');
  const sortOptions = SORTS.map(
    (s) => `<option value="${s.id}" ${sort === s.id ? 'selected' : ''}>${s.label}</option>`,
  ).join('');
  return `<section class="hero">
  <h1>Black Friday deals worth your money</h1>
  <p>${deals.length} real deals at ${STORES.length} stores, each price read and checked on 28 Nov 2026. Every deal carries an honest verdict: a new low, a strong price, or a routine sale — and the evidence for it.</p>
  ${statsBar(shown)}
</section>
<div class="toolbar">
  <input type="search" id="q" placeholder="Search deals, stores, categories…" value="${escape(query)}" aria-label="Search deals">
  <select id="store" aria-label="Filter by store">${storeOptions}</select>
  <select id="minDiscount" aria-label="Filter by minimum discount">${discountOptions}</select>
  <select id="signal" aria-label="Filter by verdict">${signalOptions}</select>
  <select id="sort" aria-label="Sort deals">${sortOptions}</select>
</div>
<div class="chips" id="chips">${chips}</div>
<p class="count">Showing ${shown.length} of ${deals.length} deals &middot; sorted by ${SORTS.find((s) => s.id === sort)?.label ?? ''}</p>
<div id="results">${dealCards(shown)}</div>`;
}

export function detailPage(d) {
  const siblings = d.group ? deals.filter((x) => x.group === d.group && x.id !== d.id) : [];
  const src = sourceById(d.source);
  return `<article class="detail">
  <p><a href="#/">&larr; All deals</a></p>
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span><span>${escape(d.category)}</span><span>Sale ends ${endDay(d.ends)}</span></p>
  <p class="price-row"><span class="price">${usd(d.price)}</span><span class="was">usually <s>${usd(d.was)}</s></span><span class="badge discount">${discountOf(d)}% off</span><span class="save">Save ${usd(savedOf(d))}</span></p>
  <div class="verdict-box"><strong>Verdict: ${VERDICT_LABEL[d.signal]}</strong><p>${escape(d.evidence)}</p></div>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(src.name)} — ${escape(src.note)}</dd>
    <dt>Sale ends</dt><dd>${endDay(d.ends)} 2026</dd>
  </dl>
  <p><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &nearr;</a></p>
  ${siblings.length > 0 ? `<p><a href="#/compare/${encodeURIComponent(d.group)}">Compare this product at ${siblings.length + 1} stores &rarr;</a></p>` : ''}
</article>`;
}

export function comparePage(group, groupDeals) {
  const sorted = [...groupDeals].sort((a, b) => a.price - b.price);
  const best = sorted[0];
  const rows = sorted.map(
    (d) => `<tr class="${d.id === best.id ? 'best-row' : ''}">
  <td><strong>${escape(d.store)}</strong>${d.id === best.id ? ' ★ best price' : ''}</td>
  <td>${usd(d.price)}</td>
  <td><s>${usd(d.was)}</s></td>
  <td>${discountOf(d)}% off</td>
  <td>Save ${usd(savedOf(d))}</td>
  <td>Ends ${endDay(d.ends)}</td>
  <td><a href="${escape(d.url)}" target="_blank" rel="noopener">Shop &nearr;</a></td>
</tr>`,
  ).join('');
  return `<article class="detail">
  <p><a href="#/">&larr; All deals</a></p>
  <h1>${escape(sorted[0].title)} — compare at ${sorted.length} stores</h1>
  <p>Same product, every store we checked, cheapest first. Prices checked ${day(sorted[0].checked)}.</p>
  <table class="compare-table">
    <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th>Saved</th><th>Ends</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="evidence">Best price: ${escape(best.store)} at ${usd(best.price)} — ${usd(sorted[sorted.length - 1].price - best.price)} less than the priciest store.</p>
</article>`;
}

export function sourcesPage() {
  return `<article class="detail">
  <p><a href="#/">&larr; All deals</a></p>
  <h1>How every price was checked</h1>
  <p>Deal Hound lists only deals its maker found and checked on <strong>28 Nov 2026</strong> (Black Friday weekend). Each price was read in a deals roundup that names the store, or at the store itself — never invented, never copied from an old sale. Every deal card shows when its price was checked and where it was read; the deal page names the exact source.</p>
  <p>Verdicts are honest on purpose:</p>
  <ul>
    <li><strong>NEW LOW</strong> — a source calls this the lowest price yet for the product.</li>
    <li><strong>STRONG DEAL</strong> — a deep cut (usually 25% off or more, or big dollar savings).</li>
    <li><strong>ROUTINE SALE</strong> — a real discount, but small or ordinary; buy it only if you wanted it anyway.</li>
  </ul>
  <p>Sources used for this board:</p>
  <ul class="sources-list">
    <li><strong>The Shortcut — Black Friday deals 2026</strong> — prices checked Friday afternoon, 27 Nov 2026.</li>
    <li><strong>TradingView / Benzinga — Black Friday 2026 Tech Deals</strong> — published 27 Nov 2026.</li>
    <li><strong>TechResearchOnline — Black Friday 2026: Best Buy, Walmart, Target and Amazon Deals</strong> — updated 27 Nov 2026.</li>
    <li><strong>Popular Science — 200+ Amazon Black Friday deals worth buying</strong> — updated 24 Nov 2026.</li>
    <li><strong>Tom's Guide — Black Friday Apple deals LIVE</strong> — live blog, 24 Nov 2026.</li>
    <li><strong>Clark Deals — Amazon and Target Black Friday pages</strong> — updated 27 Nov 2026.</li>
    <li><strong>DealNews — Walmart Top 100 Black Friday Deals</strong> — verified 27–28 Nov 2026.</li>
    <li><strong>Redmond Pie — 100+ Best Deals in Tech</strong> — updated 27 Nov 2026.</li>
    <li><strong>DansDeals — Amazon Black Friday deals</strong> — updated Nov 2026.</li>
  </ul>
  <p>Prices move fast on Black Friday weekend and items sell out. A price listed here is the price as read on 28 Nov 2026 — always check the store before you buy.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
