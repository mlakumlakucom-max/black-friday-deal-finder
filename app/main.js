// Deal Hound: hash router and control wiring. Routes:
//
//   #/                  the deal board (search, filters, sort)
//   #/deal/<id>         one deal
//   #/compare/<group>   one product at every store that sells it
//   #/sources           how prices were checked
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { filterDeals, sortDeals } from './filters.js';
import { comparePage, dealCards, detailPage, listPage, missingPage, sourcesPage, statsBar } from './views.js';

const app = document.getElementById('app');

const state = {
  query: '',
  category: '',
  store: '',
  minDiscount: 0,
  signal: '',
  sort: 'discount',
};

function visibleDeals() {
  return sortDeals(filterDeals(deals, state), state.sort);
}

function renderList() {
  app.innerHTML = listPage(state, visibleDeals());
  const q = document.getElementById('q');
  const results = document.getElementById('results');
  const count = document.querySelector('.count');
  const refresh = () => {
    const shown = visibleDeals();
    results.innerHTML = dealCards(shown);
    document.querySelector('.stats').outerHTML = statsBar(shown);
    count.textContent = `Showing ${shown.length} of ${deals.length} deals · sorted by ${document.getElementById('sort').selectedOptions[0].textContent}`;
  };
  q.addEventListener('input', () => {
    state.query = q.value;
    refresh();
  });
  for (const [id, key, parse] of [
    ['store', 'store', (v) => v],
    ['minDiscount', 'minDiscount', (v) => Number(v)],
    ['signal', 'signal', (v) => v],
    ['sort', 'sort', (v) => v],
  ]) {
    document.getElementById(id).addEventListener('change', (event) => {
      state[key] = parse(event.target.value);
      if (key === 'sort') {
        renderList();
        return;
      }
      refresh();
    });
  }
  document.getElementById('chips').addEventListener('click', (event) => {
    const chip = event.target.closest('.chip');
    if (!chip) return;
    state.category = chip.dataset.category;
    document.querySelectorAll('.chip').forEach((c) => {
      c.setAttribute('aria-pressed', String(c === chip));
    });
    refresh();
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const compareMatch = hash.match(/^#\/compare\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Hound`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else if (compareMatch) {
    const group = decodeURIComponent(compareMatch[1]);
    const groupDeals = deals.filter((d) => d.group === group);
    document.title = groupDeals.length > 0 ? `${groupDeals[0].title} — compare stores | Deal Hound` : 'Not found | Deal Hound';
    app.innerHTML = groupDeals.length > 0 ? comparePage(group, groupDeals) : missingPage();
  } else if (hash === '#/sources') {
    document.title = 'How prices were checked | Deal Hound';
    app.innerHTML = sourcesPage();
  } else {
    document.title = 'Deal Hound — Real Black Friday Deals 2026';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
