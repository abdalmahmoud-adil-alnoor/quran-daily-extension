import { SAMPLE_ENTRIES, SAMPLE_NOTICE, referenceLabel } from "./data.js";
import { entryForOffset } from "./rotation.js";
import { loadSettings, saveSettings, buildPool } from "./storage.js";

const els = Object.fromEntries(
  ["reference", "date", "badge", "theme", "userText", "source", "reflection",
   "prev", "today", "next", "copy", "favourite", "options", "status", "notice"]
    .map((id) => [id, document.getElementById(id)])
);

let settings;
let pool;
let offset = 0;
let current;

function render() {
  current = entryForOffset(new Date(), pool, offset);
  const shownDate = new Date();
  shownDate.setDate(shownDate.getDate() + offset);

  els.reference.textContent = referenceLabel(current);
  els.date.textContent = shownDate.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  }) + (offset === 0 ? "" : " (preview)");
  els.badge.textContent = current.custom ? "Your entry" : "Sample data";
  els.theme.textContent = current.theme || "";
  els.theme.hidden = !current.theme;

  // Only text the user added themselves is ever shown as verse text.
  els.userText.hidden = !current.text;
  els.userText.textContent = current.text || "";
  els.source.hidden = !current.source;
  els.source.textContent = current.source ? `Source you recorded: ${current.source}` : "";

  els.reflection.hidden = !settings.showReflection || !current.reflection;
  els.reflection.textContent = current.reflection || "";

  els.today.hidden = offset === 0;
  const isFavourite = settings.favourites.includes(current.id);
  els.favourite.setAttribute("aria-pressed", String(isFavourite));
  els.favourite.textContent = isFavourite ? "Favourited" : "Favourite";
  els.notice.textContent = SAMPLE_NOTICE;
}

els.prev.addEventListener("click", () => { offset -= 1; render(); });
els.next.addEventListener("click", () => { offset += 1; render(); });
els.today.addEventListener("click", () => { offset = 0; render(); });

els.copy.addEventListener("click", async () => {
  const text = referenceLabel(current);
  try {
    await navigator.clipboard.writeText(text);
    els.status.textContent = `Copied ${text}`;
  } catch {
    els.status.textContent = text;
  }
});

els.favourite.addEventListener("click", async () => {
  const favourites = settings.favourites.includes(current.id)
    ? settings.favourites.filter((id) => id !== current.id)
    : [...settings.favourites, current.id];
  settings = await saveSettings({ ...settings, favourites });
  render();
});

els.options.addEventListener("click", () => {
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    window.open("options.html", "_blank");
  }
});

settings = await loadSettings();
pool = buildPool(SAMPLE_ENTRIES, settings);
render();
