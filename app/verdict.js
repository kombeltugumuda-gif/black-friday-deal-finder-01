// Verdicts and price formatting. A verdict is the site's honest answer to "is
// this really a deal?" — computed from the discount and from the evidence in the
// deal's own note. Only a deal whose source explicitly called it an all-time or
// record low gets the "Record low" badge; everything else is graded on how deep
// the cut is, so a shallow 10% cut can never dress up as a bargain.

export const usd = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// Verdict ranks: higher is a better deal. Used as the default sort.
export function verdict(d) {
  if (d.low) return { rank: 4, label: "Record low", cls: "v-low" };
  const pct = percentOff(d);
  if (pct >= 50) return { rank: 3, label: "Deep cut", cls: "v-deep" };
  if (pct >= 30) return { rank: 2, label: "Great price", cls: "v-great" };
  if (pct >= 20) return { rank: 1, label: "Solid saving", cls: "v-solid" };
  return { rank: 0, label: "Small saving", cls: "v-small" };
}

// "27 Nov 2026, 06:35 UTC" — short, readable, and the same for every deal.
export function checkedLabel(iso) {
  const date = new Date(iso);
  const day = date.toLocaleString("en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  const time = date.toLocaleString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
  return `${day}, ${time} UTC`;
}
