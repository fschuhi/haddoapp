import { describe, expect, test } from 'vitest'
import {
  compareTags,
  countTags,
  headingLetter,
  matchesTagSearch,
  newTagRow,
  sameTags,
  sortTagCounts,
  withNewTags,
} from './tagSheet.js'

// Invented books and tags only: this repo is public.

describe('countTags', () => {
  test('counts each tag once for every book that has it', () => {
    const books = [
      { title: 'Erstes Buch', tags: ['Krimi', 'Historischer Roman'] },
      { title: 'Zweites Buch', tags: ['Krimi'] },
      { title: 'Drittes Buch', tags: [] },
    ]
    const tagCounts = countTags(books)
    expect(tagCounts).toHaveLength(2)
    expect(tagCounts).toContainEqual({ tag: 'Krimi', count: 2 })
    expect(tagCounts).toContainEqual({ tag: 'Historischer Roman', count: 1 })
  })

  test('no books, no tag counts', () => {
    expect(countTags([])).toEqual([])
  })
})

describe('withNewTags', () => {
  const tagCounts = [{ tag: 'Krimi', count: 58 }]

  test('adds a ticked tag that no book has, with count 0', () => {
    expect(withNewTags(tagCounts, ['Krimi', 'Seefahrt'])).toEqual([
      { tag: 'Krimi', count: 58 },
      { tag: 'Seefahrt', count: 0 },
    ])
  })

  test('adds nothing when every ticked tag is counted', () => {
    expect(withNewTags(tagCounts, ['Krimi'])).toEqual(tagCounts)
  })

  test('returns a new list; the original stays as it is', () => {
    withNewTags(tagCounts, ['Seefahrt'])
    expect(tagCounts).toEqual([{ tag: 'Krimi', count: 58 }])
  })
})

describe('sameTags', () => {
  test('the same tags, in any order', () => {
    expect(sameTags(['Krimi', 'Ägypten'], ['Ägypten', 'Krimi'])).toBe(true)
    expect(sameTags([], [])).toBe(true)
  })

  test('a tag more, or a different tag', () => {
    expect(sameTags(['Krimi'], ['Krimi', 'Ägypten'])).toBe(false)
    expect(sameTags(['Krimi'], ['Ägypten'])).toBe(false)
  })
})

describe('compareTags', () => {
  test('hash tags first, then German rules', () => {
    const tags = ['Zoologie', 'Ästhetik', '#prüfen', 'Alltag', '#alle', 'Abenteuer']
    expect(tags.sort(compareTags)).toEqual([
      '#alle',
      '#prüfen',
      'Abenteuer',
      'Alltag',
      'Ästhetik',
      'Zoologie',
    ])
  })

  test('upper and lower case do not split the order', () => {
    expect(['Bühne', 'blau', 'Biografie'].sort(compareTags)).toEqual(['Biografie', 'blau', 'Bühne'])
  })

  test('a tag starting with a digit comes after the hash tags, before the letters', () => {
    expect(['Abenteuer', '2. Weltkrieg', '#alle'].sort(compareTags)).toEqual([
      '#alle',
      '2. Weltkrieg',
      'Abenteuer',
    ])
  })
})

describe('sortTagCounts', () => {
  const tagCounts = [
    { tag: 'Krimi', count: 58 },
    { tag: 'Ägypten', count: 3 },
    { tag: '#alle', count: 2 },
    { tag: 'Biografie', count: 31 },
    { tag: 'Alltag', count: 31 },
  ]
  const tagsOf = (sorted) => sorted.map((tagCount) => tagCount.tag)

  test("'name': hash tags first, then A-Z", () => {
    expect(tagsOf(sortTagCounts(tagCounts, 'name'))).toEqual([
      '#alle',
      'Ägypten',
      'Alltag',
      'Biografie',
      'Krimi',
    ])
  })

  test("'count': hash tags first, then most books first, equal counts A-Z", () => {
    expect(tagsOf(sortTagCounts(tagCounts, 'count'))).toEqual([
      '#alle',
      'Krimi',
      'Alltag',
      'Biografie',
      'Ägypten',
    ])
  })

  test('returns a copy; the original keeps its order', () => {
    sortTagCounts(tagCounts, 'name')
    expect(tagsOf(tagCounts)).toEqual(['Krimi', 'Ägypten', '#alle', 'Biografie', 'Alltag'])
  })
})

describe('headingLetter', () => {
  test('the first letter, in upper case', () => {
    expect(headingLetter('Abenteuer')).toBe('A')
    expect(headingLetter('blau')).toBe('B')
  })

  test('a letter with an accent stands under its plain letter', () => {
    expect(headingLetter('Ägypten')).toBe('A')
    expect(headingLetter('Übersetzung')).toBe('U')
  })

  test("hash tags and tags starting with a digit stand under '#'", () => {
    expect(headingLetter('#alle')).toBe('#')
    expect(headingLetter('2. Weltkrieg')).toBe('#')
  })
})

describe('matchesTagSearch', () => {
  test('an empty search text matches every tag', () => {
    expect(matchesTagSearch('Krimi', '')).toBe(true)
    expect(matchesTagSearch('Krimi', '   ')).toBe(true)
  })

  test('finds part of a word, ignoring upper and lower case', () => {
    expect(matchesTagSearch('Historischer Roman', 'histo')).toBe(true)
    expect(matchesTagSearch('Historischer Roman', 'HISTO')).toBe(true)
    expect(matchesTagSearch('Ägypten', 'ägypten')).toBe(true)
  })

  test('every word must appear, in any order', () => {
    expect(matchesTagSearch('Historischer Roman', 'roman histo')).toBe(true)
    expect(matchesTagSearch('Historischer Roman', 'roman krimi')).toBe(false)
  })

  test('a tag without the word does not match', () => {
    expect(matchesTagSearch('Krimi', 'histo')).toBe(false)
  })
})

describe('newTagRow', () => {
  const tags = ['Krimi', 'Historie', 'Ägypten']

  test('no row for an empty search text', () => {
    expect(newTagRow('', tags)).toBeNull()
    expect(newTagRow('   ', tags)).toBeNull()
  })

  test('no row if a tag equals the search text apart from upper and lower case', () => {
    expect(newTagRow('krimi', tags)).toBeNull()
    expect(newTagRow('ÄGYPTEN', tags)).toBeNull()
  })

  test('a row even if a tag contains the search text', () => {
    expect(newTagRow('Histo', tags)).toEqual({ tag: 'Histo', hasComma: false })
  })

  test('the new tag has no spaces at either end', () => {
    expect(newTagRow('  Seefahrt ', tags)).toEqual({ tag: 'Seefahrt', hasComma: false })
  })

  test('a comma in the search text is reported', () => {
    expect(newTagRow('Krimi, Thriller', tags)).toEqual({ tag: 'Krimi, Thriller', hasComma: true })
  })
})
