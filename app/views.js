// HTML for the list page and the deal page. Every value from the data is
// escaped before it reaches the page; links to stores are plain <a> links.

import { checkedLabel, percentOff, saved, usd, verdict } from "./verdict.js";
import { cheapestNote, othersInGroup } from "./compare.js";
import { SORTS } from "./filters.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const option = (value, current, label) =>
  `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;

export function filterBar(deals, state, cats, stores) {
  return `<form class="filters" id="filters" action="#/" method="get">
  <label class="search">Search deals
    <input type="search" name="q" value="${escape(state.q ?? "")}" placeholder="Try “TV”, “AirPods”, “vacuum”…">
  </label>
  <label>Category
    <select name="cat">
      ${option("", state.cat ?? "", "All categories")}
      ${cats.map((c) => option(c, state.cat ?? "", c)).join("")}
    </select>
  </label>
  <label>Store
    <select name="store">
      ${option("", state.store ?? "", "All stores")}
      ${stores.map((s) => option(s, state.store ?? "", s)).join("")}
    </select>
  </label>
  <label>Discount
    <select name="min">
      ${option("0", String(state.min ?? 0), "Any discount")}
      ${option("20", String(state.min ?? 0), "20% off or more")}
      ${option("30", String(state.min ?? 0), "30% off or more")}
      ${option("40", String(state.min ?? 0), "40% off or more")}
      ${option("50", String(state.min ?? 0), "50% off or more")}
    </select>
  </label>
  <label>Sort
    <select name="sort">
      ${Object.entries(SORTS).map(([v, l]) => option(v, state.sort ?? "best", l)).join("")}
    </select>
  </label>
</form>`;
}

function dealCard(deals, d) {
  const v = verdict(d);
  const note = cheapestNote(deals, d);
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="cat">${escape(d.category)}</span>
    <span class="badge ${v.cls}">${v.label}</span>
  </div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s>
    <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}${note ? ` · ${escape(note)}` : ""}</p>
  <p class="why">${escape(d.note)}</p>
  <p class="meta">Checked ${checkedLabel(d.checked)} · ${escape(d.source)}</p>
  <p class="go"><a href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function listPage(deals, shown, state, cats, stores, stats) {
  const cards = shown.map((d) => dealCard(deals, d)).join("\n");
  return `<section class="stats" aria-label="Board summary">
  <div><strong>${stats.count}</strong> deals checked</div>
  <div><strong>${stats.stores}</strong> stores</div>
  <div><strong>${stats.avgPct}%</strong> average discount</div>
  <div><strong>${stats.recordLows}</strong> record lows</div>
  <div><strong>${usd(stats.totalSaved)}</strong> saved if you bought one of each</div>
</section>
${filterBar(deals, state, cats, stores)}
<p class="count" role="status">Showing ${shown.length} of ${deals.length} deals.</p>
${shown.length === 0 ? '<p class="empty">No deal matches those filters. Loosen one and try again.</p>' : `<div class="grid">${cards}</div>`}`;
}

export function dealPage(deals, d) {
  const v = verdict(d);
  const others = othersInGroup(deals, d);
  const note = cheapestNote(deals, d);
  const rows = others
    .map(
      (o) =>
        `<tr><td>${escape(o.store)}</td><td>${usd(o.price)}</td><td>${percentOff(o)}% off</td>` +
        `<td><a href="${escape(o.url)}" target="_blank" rel="noopener">View ↗</a></td></tr>`,
    )
    .join("\n");
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${escape(d.store)}</span>
    <span class="cat">${escape(d.category)}</span>
    <span class="badge ${v.cls}">${v.label}</span>
  </div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s>
    <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual price.</p>
  <dl class="facts">
    <dt>Is it really a deal?</dt>
    <dd><strong>${v.label}.</strong> ${escape(d.note)}${note ? ` ${escape(note)}` : ""}</dd>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${checkedLabel(d.checked)}</dd>
    <dt>Where the price was read</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="go"><a href="${escape(d.url)}" target="_blank" rel="noopener">View this deal at ${escape(d.store)} ↗</a></p>
  ${others.length > 0 ? `<h2>Same product at another store</h2>
  <table class="compare">
    <thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead>
    <tbody>
      <tr class="here"><td>${escape(d.store)} (this deal)</td><td>${usd(d.price)}</td><td>${percentOff(d)}% off</td><td></td></tr>
      ${rows}
    </tbody>
  </table>` : ""}
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
