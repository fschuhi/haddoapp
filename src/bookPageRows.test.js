import { describe, expect, test } from 'vitest'
import { bookPageRows } from './bookPageRows.js'

// Invented books only: this repo is public.
// Read through JSON.parse, as the app reads books.json, so "position": 2.0 becomes the number 2.
const ueberBuecher = JSON.parse(`{
  "book_id": 1,
  "isbn13": "9780000000002",
  "title": "Über Bücher",
  "authors": "Erika Mustermann",
  "publisher": "Musterverlag",
  "date_published": "2020-09",
  "pages": 312,
  "binding": "Taschenbuch",
  "language": "deu",
  "room": "Magazin",
  "space_label": "rack 02",
  "bin_label": "box 01",
  "position": 2.0,
  "tags": ["Mathematik", "Physik"],
  "cover_file": "covers/1234567890.jpg",
  "book_note": "annotated",
  "book_status": "ready",
  "revision_source": "isbndb",
  "revision_comment": "bulk import",
  "cover_source": "isbndb",
  "cover_status": "beautiful"
}`)

describe('bookPageRows', () => {
  test('a full book: location spelled out, tags joined with ", "', () => {
    // the workflow fields have their default values, so they get no row
    expect(bookPageRows(ueberBuecher)).toEqual([
      { caption: 'Titel', value: 'Über Bücher' },
      { caption: 'Autoren', value: 'Erika Mustermann' },
      { caption: 'Verlag', value: 'Musterverlag, 2020-09' },
      { caption: 'Seiten', value: '312' },
      { caption: 'Einband', value: 'Taschenbuch' },
      { caption: 'Sprache', value: 'deu' },
      { caption: 'ISBN', value: '9780000000002' },
      { caption: 'Ort', value: 'Magazin, rack 02, box 01 (2)' },
      { caption: 'Tags', value: 'Mathematik, Physik' },
      { caption: 'Notiz', value: 'annotated' },
    ])
  })

  test('workflow fields show only when they are not at their default value', () => {
    const book = { ...ueberBuecher, cover_source: 'own_photo', cover_status: 'unreviewed' }
    expect(bookPageRows(book).slice(-2)).toEqual([
      { caption: 'cover_source', value: 'own_photo' },
      { caption: 'cover_status', value: 'unreviewed' },
    ])
  })

  test('empty fields are left out', () => {
    // freshly scanned: an ISBN and a location, but nothing from ISBNdb, no tags, no cover
    const scannedBook = {
      book_id: 3,
      isbn13: '9780000000019',
      title: null,
      authors: '',
      room: 'Magazin',
      space_label: 'rack 01',
      bin_label: 'box 01',
      position: 1,
      tags: [],
      cover_file: null,
    }
    expect(bookPageRows(scannedBook)).toEqual([
      { caption: 'ISBN', value: '9780000000019' },
      { caption: 'Ort', value: 'Magazin, rack 01, box 01 (1)' },
    ])
  })

  test('a space without bins: the missing bin is left out of the location', () => {
    const book = {
      room: 'Wohnzimmer',
      space_label: 'Tisch',
      bin_label: null,
      position: 3,
      tags: [],
    }
    expect(bookPageRows(book)).toEqual([{ caption: 'Ort', value: 'Wohnzimmer, Tisch (3)' }])
  })

  test('a book without a room: the location is a warning', () => {
    const book = { room: null, space_label: 'rack 01', bin_label: 'box 03', position: 7, tags: [] }
    expect(bookPageRows(book)).toEqual([
      { caption: 'Ort', value: 'room missing! rack 01, box 03 (7)', warning: true },
    ])
  })
})
