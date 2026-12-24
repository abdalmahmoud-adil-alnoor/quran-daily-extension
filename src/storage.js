// Settings storage with a graceful fallback.
//
// Inside the extension this uses chrome.storage.local. When the popup or
// options page is opened as a plain web page for preview, it falls back to
// localStorage so the interface still works. Nothing leaves the device.

export const DEFAULT_SETTINGS = {
  notificationsEnabled: false,
  notificationTime: "08:00",
  showReflection: true,
  includeCustomEntries: true,
  customEntries: [],
  favourites: []
};

const hasChromeStorage =
  typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);

export async function loadSettings() {
  if (hasChromeStorage) {
    const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...stored };
  }
  try {
    const raw = localStorage.getItem("quranDailySettings");
    return { ...DEFAULT_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings) {
  const merged = { ...DEFAULT_SETTINGS, ...settings };
  if (hasChromeStorage) {
    await chrome.storage.local.set(merged);
  } else {
    try {
      localStorage.setItem("quranDailySettings", JSON.stringify(merged));
    } catch {
      // Preview mode without storage access. Settings simply do not persist.
    }
  }
  return merged;
}

export function buildPool(sampleEntries, settings) {
  const custom = settings && settings.includeCustomEntries ? settings.customEntries || [] : [];
  return [...sampleEntries, ...custom];
}
