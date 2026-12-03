// Where the app loads its books from: haddolib's server (api/books) by default,
// or the file books.json when the page address ends in ?from=file.
// Both addresses are relative, so they work wherever the app is served from:
// on the NAS, nginx passes api/ on to the server; on the Mac, make dev passes it
// on to make serve (vite.config.js).
export const BOOKS_API_URL = 'api/books'
export const BOOKS_FILE_URL = 'books.json'

// search: the part of the page address from "?" on (window.location.search),
// e.g. "?from=file", or "" when there is none.
export function booksUrl(search) {
  const from = new URLSearchParams(search).get('from')
  return from === 'file' ? BOOKS_FILE_URL : BOOKS_API_URL
}
