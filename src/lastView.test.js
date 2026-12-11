import { describe, expect, test } from 'vitest'
import { parseLastView } from './lastView.js'

const EMPTY = { filterText: '', tickedLocations: [], topLeftBookId: null, topLeftOffset: 0 }

describe('parseLastView', () => {
  test('reads the filters and the top left book', () => {
    const text = JSON.stringify({
      filterText: 'krimi',
      tickedLocations: ['Magazin\nrack 01'],
      topLeftBookId: '1234',
      topLeftOffset: -85.5,
    })
    expect(parseLastView(text)).toEqual({
      filterText: 'krimi',
      tickedLocations: ['Magazin\nrack 01'],
      topLeftBookId: '1234',
      topLeftOffset: -85.5,
    })
  })

  test('nothing stored yet gives empty filters', () => {
    expect(parseLastView(null)).toEqual(EMPTY)
  })

  test('unreadable text gives empty filters', () => {
    expect(parseLastView('{not json')).toEqual(EMPTY)
    expect(parseLastView('"just a string"')).toEqual(EMPTY)
  })

  test('a missing field, or one of the wrong kind, gives its empty value', () => {
    expect(parseLastView(JSON.stringify({ filterText: 'krimi' }))).toEqual({
      ...EMPTY,
      filterText: 'krimi',
    })
    expect(parseLastView(JSON.stringify({ filterText: 7, tickedLocations: 'Magazin' }))).toEqual(
      EMPTY
    )
    expect(parseLastView(JSON.stringify({ topLeftBookId: 1234, topLeftOffset: 'x' }))).toEqual(
      EMPTY
    )
  })

  test('drops ticked locations that are not text', () => {
    const text = JSON.stringify({ tickedLocations: ['Magazin\nrack 01', 3, null] })
    expect(parseLastView(text).tickedLocations).toEqual(['Magazin\nrack 01'])
  })
})
