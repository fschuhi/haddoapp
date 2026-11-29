// The rows of the book page: one book from books.json as a list of rows, each with a caption:
// German for the book itself, the field name for the workflow fields. ROW_DEFINITIONS below
// decides which rows there are and in which order: a field of books.json shows on the book
// page only if a row definition uses it.

// True if a value has nothing to show: null, empty text, or no tags.
function isEmpty(value) {
  return value == null || value === '' || (Array.isArray(value) && value.length === 0)
}

// The usual values of the workflow fields, as about 3,000 books have them. A workflow row shows
// only when its value is something else, so the book page shows only what is out of the ordinary.
// An empty value leaves the row out anyway, like any empty row.
export const DEFAULT_VALUES = {
  book_status: ['ready'],
  revision_source: ['isbndb', 'manual'],
  revision_comment: ['bulk import'],
  cover_source: ['isbndb'],
  cover_status: ['beautiful'],
}

// The row of one workflow field: the field name as caption, no row at a default value.
function workflowRow(field) {
  return {
    caption: field,
    value: (book) => (DEFAULT_VALUES[field].includes(book[field]) ? null : book[field]),
  }
}

// One definition per row, in the order of the book page:
// - caption: the German caption in front of the value
// - value(book): the text of the row; empty (null, '') leaves the row out
// - warning(book), optional: true if the row points to a data error; the book page shows it in red
export const ROW_DEFINITIONS = [
  { caption: 'Titel', value: (book) => book.title },
  { caption: 'Autoren', value: (book) => book.authors },
  {
    // "Musterverlag, 2020-09"; without one of the two, just the other, without a comma.
    caption: 'Verlag',
    value: (book) =>
      [book.publisher, book.date_published].filter((part) => !isEmpty(part)).join(', '),
  },
  { caption: 'Seiten', value: (book) => (book.pages == null ? null : String(book.pages)) },
  { caption: 'Einband', value: (book) => book.binding },
  { caption: 'Sprache', value: (book) => book.language },
  { caption: 'ISBN', value: (book) => book.isbn13 },
  {
    // Spelled out, with every label as it is in the database: "Magazin, rack 01, box 03 (7)".
    // The grid shortens it (formatLocation in format.js); here nothing is shortened.
    // A missing label is left out, e.g. "Wohnzimmer, Tisch (3)" for a space without bins.
    caption: 'Ort',
    value: (book) => {
      const labels = [book.room, book.space_label, book.bin_label].filter(
        (label) => !isEmpty(label)
      )
      const position = book.position == null ? '' : ` (${book.position})`
      const location = labels.join(', ') + position
      // Every book should have a room; one without is a data error that must not go unnoticed.
      return isEmpty(book.room) ? `room missing! ${location}`.trim() : location
    },
    warning: (book) => isEmpty(book.room),
  },
  { caption: 'Tags', value: (book) => book.tags.join(', ') },
  { caption: 'Notiz', value: (book) => book.book_note },
  workflowRow('book_status'),
  workflowRow('revision_source'),
  workflowRow('revision_comment'),
  workflowRow('cover_source'),
  workflowRow('cover_status'),
]

// The rows for one book, as { caption, value }, plus warning: true for a row in red.
// Empty rows are left out, so a book with little information gets few rows.
export function bookPageRows(book) {
  return ROW_DEFINITIONS.flatMap((definition) => {
    const value = definition.value(book)
    if (isEmpty(value)) return []
    const row = { caption: definition.caption, value }
    if (definition.warning?.(book)) row.warning = true
    return [row]
  })
}
