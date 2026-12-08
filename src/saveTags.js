// Saving a book's tags: PUT api/book-tags on haddolib's server, which stores them and records the
// change in its tag log. A relative address, like api/books (booksUrl.js).
export const BOOK_TAGS_URL = 'api/book-tags'

// Why saving failed, with the message the tag sheet shows. kind is one of:
// - 'offline': no answer at all (no connection to the Mac or the NAS)
// - 'changed': the book's tags changed since the tag sheet opened (409): reload, tick again
// - 'error-code': any other error code, from haddolib's server or from nginx (or Vite) in between
export class SaveTagsError extends Error {
  constructor(kind, message) {
    super(message)
    this.kind = kind
  }
}

// The request body: the book by its natural key (isbn13, or cover_ref for a book without an ISBN),
// the tags it had when the tag sheet opened, and the tags it should have now.
export function bookTagsRequest(book, tagsBefore, tags) {
  const key = book.isbn13 ? { isbn13: book.isbn13 } : { cover_ref: book.cover_ref }
  return { ...key, tags_before: tagsBefore, tags }
}

// The message for each error code that has one of its own; any other code is an unknown error.
// The server's own reason (JSON { detail }) is not shown: it is English, and the codes say enough.
const STATUS_MESSAGES = {
  404: 'Buch nicht (mehr?) gefunden (404)', // no book with this key in the server's database
  409: 'Die Tags wurden inzwischen geändert, hier sind die aktuellen (409)',
  500: 'Server-Fehler (500)', // a bug in the server; on the Mac also Vite while make serve is down
  502: 'Server antwortet nicht (502)', // nginx is reached, haddolib's server is not
  // nginx gave up waiting; the server may still have stored the tags, which a second "Fertig" shows
  504: 'Server antwortet nicht schnell genug (504)',
}

// Sends the tags. Returns the book's tags as the server stored them (an existing tag keeps its
// first spelling); throws a SaveTagsError if the server did not confirm them.
export async function saveBookTags(book, tagsBefore, tags) {
  let response
  try {
    response = await fetch(BOOK_TAGS_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookTagsRequest(book, tagsBefore, tags)),
    })
  } catch {
    throw new SaveTagsError('offline', 'Keine Verbindung zum Server')
  }
  if (!response.ok) {
    const message = STATUS_MESSAGES[response.status] ?? `Unbekannter Fehler (${response.status})`
    throw new SaveTagsError(response.status === 409 ? 'changed' : 'error-code', message)
  }
  return (await response.json()).tags
}
