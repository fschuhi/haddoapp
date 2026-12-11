// The last view: what the user last saw, so the app opens the same way after iOS has unloaded
// it in the background. For now the filter field's text and the ticked locations.
// Kept as one entry in localStorage, as JSON: the browser keeps it per website, on this phone.
const STORAGE_KEY = 'haddoapp-last-view'

// The stored text as { filterText, tickedLocations }. Missing or unreadable text, or a field
// that is missing or of the wrong kind, gives the empty value, as on a first start.
export function parseLastView(text) {
  let stored = null
  try {
    stored = JSON.parse(text)
  } catch {
    // unreadable: start with empty filters
  }
  if (stored === null || typeof stored !== 'object') stored = {}
  return {
    filterText: typeof stored.filterText === 'string' ? stored.filterText : '',
    tickedLocations: Array.isArray(stored.tickedLocations)
      ? stored.tickedLocations.filter((key) => typeof key === 'string')
      : [],
  }
}

// localStorage can throw, e.g. when the browser blocks it; then the app starts with empty filters.
export function loadLastView() {
  try {
    return parseLastView(localStorage.getItem(STORAGE_KEY))
  } catch {
    return parseLastView(null)
  }
}

// If saving fails, the app goes on as before; it only opens with empty filters next time.
export function saveLastView(view) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(view))
  } catch {
    // nothing to do
  }
}
