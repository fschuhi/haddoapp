import { describe, expect, test } from 'vitest'
import { bookPageRows } from './bookPageRows.js'

// Invented books only: this repo is public.
// Read through JSON.parse, as the app reads books.json, so "position": 2.0 becomes the number 2.
const ueberBuecher = JSON.parse(`{
  "book_id": 1,
  "isbn13": "9780000000002",
  "title": "Über Bücher",
  "authors": "Erika Mustermann",
  "room": "Magazin",
  "space_label": "rack 02",
  "bin_label": "box 01",
  "position": 2.0,
  "tags": ["Mathematik", "Physik"],
  "cover_file": "covers/1234567890.jpg"
}`)

describe('bookPageRows', () => {
  test('a full book: location spelled out, tags joined with ", "', () => {
    expect(bookPageRows(ueberBuecher)).toEqual([
      { caption: 'Titel', value: 'Über Bücher' },
      { caption: 'Autoren', value: 'Erika Mustermann' },
      { caption: 'ISBN', value: '9780000000002' },
      { caption: 'Ort', value: 'Magazin, rack 02, box 01 (2)' },
      { caption: 'Tags', value: 'Mathematik, Physik' },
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
