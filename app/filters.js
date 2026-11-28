// Search, filter and sort. Pure functions over the deals array, so the list
// view and the counts bar always agree. `state` is { q, cat, store, min, sort }.

import { percentOff, saved, verdict } from "./verdict.js";

export const SORTS = {
  best: "Best deals first",
  pct: "Biggest discount %",
  save: "Biggest $ saving",
  low: "Lowest price",
  high: "Highest price",
};

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function applyFilters(deals, state) {
  const q = (state.q ?? "").trim().toLowerCase();
  const min = Number(state.min ?? 0);
  let out = deals.filter((d) => {
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (percentOff(d) < min) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    best: (a, b) => verdict(b).rank - verdict(a).rank || percentOff(b) - percentOff(a) || a.price - b.price,
    pct: (a, b) => percentOff(b) - percentOff(a) || a.price - b.price,
    save: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };
  out = [...out].sort(by[state.sort] ?? by.best);
  return out;
}

// One-line summary of the whole board, for the stats bar.
export function boardStats(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const avgPct = Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const recordLows = deals.filter((d) => d.low).length;
  return { count: deals.length, stores: stores(deals).length, totalSaved, avgPct, recordLows };
}
