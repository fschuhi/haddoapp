// Saving a book's tags: PUT api/book-tags on haddolib's server, which stores them and records the
// change in its tag log. A relative address, like api/books (booksUrl.js).
export const BOOK_TAGS_URL = 'api/book-tags'

// Why saving failed, with the message the tag sheet shows. kind is one of:
// - 'offline': no answer at all (no connection to the Mac or the NAS)
// - 'changed': the book's tags changed since the tag sheet opened (409): reload, tick again
// - 'refused': any other refusal, e.g. a comma in a tag (400), with the server's reason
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

// Sends the tags. Returns the book's tags as the server stored them (an existing tag keeps its
// first spelling); throws a SaveTagsError if they were not saved.
export async function saveBookTags(book, tagsBefore, tags) {
  let response
  try {
    response = await fetch(BOOK_TAGS_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookTagsRequest(book, tagsBefore, tags)),
    })
  } catch {
    throw new SaveTagsError('offline', 'Nicht gespeichert: keine Verbindung zum Server')
  }
  if (response.status === 409) {
    throw new SaveTagsError(
      'changed',
      'Die Tags wurden inzwischen geändert. Hier sind die aktuellen, bitte nochmal ankreuzen.'
    )
  }
  if (!response.ok) {
    // haddolib's refusals carry their reason as JSON { detail }; a proxy's error page does not.
    const detail = await response
      .json()
      .then((body) => body.detail)
      .catch(() => null)
    throw new SaveTagsError(
      'refused',
      `Nicht gespeichert: ${detail ?? `Fehler ${response.status}`}`
    )
  }
  return (await response.json()).tags
}
