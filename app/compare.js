// Cross-store comparison. Deals that share a `group` are the same product at
// another store. The cheapest listing in a group is the one to buy; the others
// are shown on the deal page so a shopper can see the gap at a glance.

import { usd } from "./verdict.js";

export function othersInGroup(deals, deal) {
  if (!deal.group) return [];
  return deals.filter((d) => d.group === deal.group && d.id !== deal.id);
}

// "Cheapest here — beats Best Buy by $50" or null when this listing is not the cheapest.
export function cheapestNote(deals, deal) {
  const others = othersInGroup(deals, deal);
  if (others.length === 0) return null;
  const cheapestOther = Math.min(...others.map((d) => d.price));
  if (deal.price < cheapestOther) {
    const beaten = others.filter((d) => d.price === cheapestOther)[0];
    return `Cheapest here — beats ${beaten.store} by ${usd(cheapestOther - deal.price)}.`;
  }
  if (deal.price === cheapestOther) return "Tied for cheapest — the same price elsewhere.";
  const cheapest = others.filter((d) => d.price === cheapestOther)[0];
  return `${cheapest.store} has it for ${usd(cheapestOther)} — ${usd(deal.price - cheapestOther)} less.`;
}
