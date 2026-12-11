import { describe, expect, test } from 'vitest'
import { parseLastView } from './lastView.js'

const EMPTY = { filterText: '', tickedLocations: [] }

describe('parseLastView', () => {
  test('reads the filter text and the ticked locations', () => {
    const text = JSON.stringify({ filterText: 'krimi', tickedLocations: ['Magazin\nrack 01'] })
    expect(parseLastView(text)).toEqual({
      filterText: 'krimi',
      tickedLocations: ['Magazin\nrack 01'],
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
      filterText: 'krimi',
      tickedLocations: [],
    })
    expect(parseLastView(JSON.stringify({ filterText: 7, tickedLocations: 'Magazin' }))).toEqual(
      EMPTY
    )
  })

  test('drops ticked locations that are not text', () => {
    const text = JSON.stringify({ tickedLocations: ['Magazin\nrack 01', 3, null] })
    expect(parseLastView(text).tickedLocations).toEqual(['Magazin\nrack 01'])
  })
})
