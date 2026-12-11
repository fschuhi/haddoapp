import { describe, expect, test } from 'vitest'
import {
  keepKnownLocations,
  locationKey,
  locationTree,
  matchesLocation,
  roomTickState,
  toggleRoom,
  toggleSpace,
} from './locationFilter.js'

// Invented books only: this repo is public. Only the fields the location filter reads.
const rack1a = { room: 'Magazin', space_label: 'rack 01', bin_label: 'box 01' }
const rack1b = { room: 'Magazin', space_label: 'rack 01', bin_label: 'box 02' }
const rack2 = { room: 'Magazin', space_label: 'rack 02', bin_label: 'box 01' }
const tisch = { room: 'Wohnzimmer', space_label: 'Tisch', bin_label: null }
const regal = { room: 'Wohnzimmer', space_label: 'Regal', bin_label: 'oben' }

const RACK_1 = 'Magazin\nrack 01'
const RACK_2 = 'Magazin\nrack 02'
const TISCH = 'Wohnzimmer\nTisch'
const REGAL = 'Wohnzimmer\nRegal'

describe('locationKey', () => {
  test('joins room and space, without the bin', () => {
    expect(locationKey(rack1a)).toBe(RACK_1)
    expect(locationKey(rack1b)).toBe(RACK_1)
    expect(locationKey(tisch)).toBe(TISCH)
  })
})

describe('locationTree', () => {
  test('groups the books by room and space, in the order of the books, with counts', () => {
    expect(locationTree([rack1a, rack1b, rack2, tisch, regal])).toEqual([
      {
        room: 'Magazin',
        count: 3,
        spaces: [
          { space: 'rack 01', key: RACK_1, count: 2 },
          { space: 'rack 02', key: RACK_2, count: 1 },
        ],
      },
      {
        room: 'Wohnzimmer',
        count: 2,
        spaces: [
          { space: 'Tisch', key: TISCH, count: 1 },
          { space: 'Regal', key: REGAL, count: 1 },
        ],
      },
    ])
  })

  test('a room whose books are not next to each other gives one entry', () => {
    const tree = locationTree([rack1a, tisch, rack2])
    expect(tree.map((room) => room.room)).toEqual(['Magazin', 'Wohnzimmer'])
    expect(tree[0].count).toBe(2)
  })

  test('no books, no rooms', () => {
    expect(locationTree([])).toEqual([])
  })
})

describe('matchesLocation', () => {
  test('nothing ticked matches every book', () => {
    expect(matchesLocation(rack1a, [])).toBe(true)
    expect(matchesLocation(tisch, [])).toBe(true)
  })

  test('with one space ticked, only its books match', () => {
    expect(matchesLocation(rack1a, [RACK_1])).toBe(true)
    expect(matchesLocation(rack1b, [RACK_1])).toBe(true)
    expect(matchesLocation(rack2, [RACK_1])).toBe(false)
    expect(matchesLocation(tisch, [RACK_1])).toBe(false)
  })

  test('spaces in different rooms can be ticked together', () => {
    expect(matchesLocation(rack2, [RACK_2, TISCH])).toBe(true)
    expect(matchesLocation(tisch, [RACK_2, TISCH])).toBe(true)
    expect(matchesLocation(regal, [RACK_2, TISCH])).toBe(false)
  })
})

describe('roomTickState', () => {
  const [magazin] = locationTree([rack1a, rack2])

  test('none, some or all of its spaces ticked', () => {
    expect(roomTickState(magazin, [])).toBe('none')
    expect(roomTickState(magazin, [TISCH])).toBe('none')
    expect(roomTickState(magazin, [RACK_1])).toBe('some')
    expect(roomTickState(magazin, [RACK_1, RACK_2])).toBe('all')
  })
})

describe('toggleRoom', () => {
  const [magazin] = locationTree([rack1a, rack2])

  test('from none ticked, ticks all its spaces', () => {
    expect(toggleRoom(magazin, [])).toEqual([RACK_1, RACK_2])
  })

  test('from some ticked, ticks all its spaces', () => {
    expect(toggleRoom(magazin, [RACK_1])).toEqual([RACK_1, RACK_2])
  })

  test('from all ticked, unticks all its spaces', () => {
    expect(toggleRoom(magazin, [RACK_1, RACK_2])).toEqual([])
  })

  test('the ticks in other rooms stay as they are', () => {
    expect(toggleRoom(magazin, [TISCH])).toEqual([TISCH, RACK_1, RACK_2])
    expect(toggleRoom(magazin, [TISCH, RACK_1, RACK_2])).toEqual([TISCH])
  })
})

describe('toggleSpace', () => {
  test('ticks a space, and unticks it again', () => {
    expect(toggleSpace(RACK_1, [])).toEqual([RACK_1])
    expect(toggleSpace(RACK_1, [RACK_1])).toEqual([])
  })

  test('leaves the other ticks alone', () => {
    expect(toggleSpace(TISCH, [RACK_1])).toEqual([RACK_1, TISCH])
    expect(toggleSpace(RACK_1, [RACK_1, TISCH])).toEqual([TISCH])
  })
})

describe('keepKnownLocations', () => {
  const tree = locationTree([rack1a, tisch])

  test('keeps the ticks whose space is in the tree', () => {
    expect(keepKnownLocations([RACK_1, TISCH], tree)).toEqual([RACK_1, TISCH])
  })

  test('drops the ticks whose space is no longer in the tree', () => {
    expect(keepKnownLocations([RACK_1, RACK_2, REGAL], tree)).toEqual([RACK_1])
  })
})
