// The last view: what the user last saw, so the app opens the same way after iOS has unloaded
// it in the background: the filter field's text, the ticked locations, and the scroll position
// as the top left book plus its distance from the top of the screen.
// Kept as one entry in localStorage, as JSON: the browser keeps it per website, on this phone.
const STORAGE_KEY = 'haddoapp-last-view'

// The stored text as { filterText, tickedLocations, topLeftBookId, topLeftOffset }. Missing or
// unreadable text, or a field that is missing or of the wrong kind, gives the empty value, as on
// a first start.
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
    topLeftBookId: typeof stored.topLeftBookId === 'string' ? stored.topLeftBookId : null,
    topLeftOffset: Number.isFinite(stored.topLeftOffset) ? stored.topLeftOffset : 0,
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

// Saves the given fields and keeps the others as stored: the filters and the scroll position
// are saved at different moments. If saving fails, the app goes on as before.
export function saveLastView(changes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...loadLastView(), ...changes }))
  } catch {
    // nothing to do
  }
}

// The book at the top left of the screen: the first book in the grid whose bottom edge is still
// on screen, with the distance of its top edge from the top of the screen (negative when it is
// partly scrolled out). Read from the grid's data-book-id attributes. No book: topLeftBookId null.
export function topLeftBook() {
  for (const item of document.querySelectorAll('[data-book-id]')) {
    const box = item.getBoundingClientRect()
    if (box.bottom > 0) return { topLeftBookId: item.dataset.bookId, topLeftOffset: box.top }
  }
  return { topLeftBookId: null, topLeftOffset: 0 }
}

// Scrolls so that the top left book is again at the same distance from the top of the screen.
// If the book is not in the grid (deleted, or filtered out after a data change), the page stays
// at the top.
export function scrollToTopLeftBook({ topLeftBookId, topLeftOffset }) {
  if (topLeftBookId === null) return
  const item = document.querySelector(`[data-book-id="${CSS.escape(topLeftBookId)}"]`)
  if (!item) return
  window.scrollTo(0, window.scrollY + item.getBoundingClientRect().top - topLeftOffset)
}
