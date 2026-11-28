// Filtering and sorting for Deal Hound: every control on the list page
// (search text, category, store, minimum discount) narrows the same deal
// array, and every sort orders it. Pure functions, no DOM here.

import { discountOf, savedOf } from './data.js';

export const SORTS = [
  { id: 'discount', label: 'Biggest discount first' },
  { id: 'savings', label: 'Biggest $ saved first' },
  { id: 'price-asc', label: 'Lowest price first' },
  { id: 'price-desc', label: 'Highest price first' },
  { id: 'verdict', label: 'Best verdict first' },
];

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

export function filterDeals(deals, { query = '', category = '', store = '', minDiscount = 0, signal = '' } = {}) {
  const q = query.trim().toLowerCase();
  return deals.filter((d) => {
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (category !== '' && d.category !== category) return false;
    if (store !== '' && d.store !== store) return false;
    if (signal !== '' && d.signal !== signal) return false;
    if (minDiscount > 0 && discountOf(d) < minDiscount) return false;
    return true;
  });
}

export function sortDeals(deals, sortId) {
  const list = [...deals];
  switch (sortId) {
    case 'savings':
      return list.sort((a, b) => savedOf(b) - savedOf(a) || discountOf(b) - discountOf(a));
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'verdict':
      return list.sort(
        (a, b) => VERDICT_RANK[a.signal] - VERDICT_RANK[b.signal] || discountOf(b) - discountOf(a),
      );
    case 'discount':
    default:
      return list.sort((a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a));
  }
}
