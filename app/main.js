// Deal Lantern: routing and wiring. Two pages on hash routes, with the list's
// search, filters and sort carried in the hash so any view can be linked to:
//
//   #/                              the board, best deals first
//   #/?q=tv&cat=TVs&store=Best+Buy&min=40&sort=pct
//   #/deal/<id>                     one deal, with its cross-store comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_AT, SOURCES, deals } from "./data.js";
import { applyFilters, boardStats, categories, stores } from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";
import { checkedLabel } from "./verdict.js";

const app = document.getElementById("app");
const stamp = document.getElementById("checked-stamp");

stamp.textContent = `All ${deals.length} prices checked ${checkedLabel(CHECKED_AT)} · Sources: ${SOURCES.join("; ")}`;

function readState() {
  const query = location.hash.startsWith("#/?") ? location.hash.slice(3) : "";
  const params = new URLSearchParams(query);
  return {
    q: params.get("q") ?? "",
    cat: params.get("cat") ?? "",
    store: params.get("store") ?? "",
    min: params.get("min") ?? "0",
    sort: params.get("sort") ?? "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.min && state.min !== "0") params.set("min", state.min);
  if (state.sort && state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? `#/?${query}` : "#/");
}

function renderList() {
  const state = readState();
  const shown = applyFilters(deals, state);
  app.innerHTML = listPage(deals, shown, state, categories(deals), stores(deals), boardStats(deals));
  const form = document.getElementById("filters");
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", () => {
    const data = new FormData(form);
    writeState({
      q: data.get("q") ?? "",
      cat: data.get("cat") ?? "",
      store: data.get("store") ?? "",
      min: data.get("min") ?? "0",
      sort: data.get("sort") ?? "best",
    });
    renderList();
    const again = document.getElementById("filters");
    const search = again.querySelector('input[name="q"]');
    search.focus();
    search.setSelectionRange(search.value.length, search.value.length);
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Lantern`;
    app.innerHTML = found ? dealPage(deals, found) : missingPage();
  } else {
    document.title = "Deal Lantern — Black Friday deals, checked";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
