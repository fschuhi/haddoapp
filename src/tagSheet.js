// The plain functions behind the tag sheet: which tags there are and how many books have each,
// their order, the letter heading each stands under, which ones match the search text, and when
// the new-tag row shows. A tag is a string, as in book.tags.

import { comparable } from './filter.js'

// German rules: "Ägypten" sorts as "Agypten", among the A tags, and not after Z.
const germanOrder = new Intl.Collator('de')

// Hash tags start with "#": messages to the sysadmin, such as "#alle". They come first in every
// order, so they are always at the top of the list.
function isHashTag(tag) {
  return tag.startsWith('#')
}

// The tag counts: one { tag, count } for each tag that at least one book has, where count is the
// number of those books. In no particular order. Tags no book has do not appear: the app knows
// the tags only through the books.
export function countTags(books) {
  const counts = new Map()
  for (const book of books) {
    for (const tag of book.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts].map(([tag, count]) => ({ tag, count }))
}

// The tag counts plus every ticked tag that no book has yet, with count 0: a tag just created in
// the tag sheet, so that it shows in the list until it is saved. Returns a new list.
export function withNewTags(tagCounts, tickedTags) {
  const counted = new Set(tagCounts.map(({ tag }) => tag))
  const newTags = tickedTags.filter((tag) => !counted.has(tag)).map((tag) => ({ tag, count: 0 }))
  return [...tagCounts, ...newTags]
}

// True if both lists hold the same tags, in any order: whether the ticks have changed.
export function sameTags(a, b) {
  return a.length === b.length && a.every((tag) => b.includes(tag))
}

// The order of two tags, for sort(): hash tags first, then German rules.
// Also the order of the tag tokens.
export function compareTags(a, b) {
  if (isHashTag(a) !== isHashTag(b)) return isHashTag(a) ? -1 : 1
  return germanOrder.compare(a, b)
}

// A sorted copy of the tag counts; the original keeps its order. sortOrder is the switch in the
// tag sheet: 'name' (A-Z) or 'count' (most books first; equal counts in A-Z order).
// Hash tags come first in both orders.
export function sortTagCounts(tagCounts, sortOrder) {
  return [...tagCounts].sort((a, b) => {
    const byName = compareTags(a.tag, b.tag)
    if (sortOrder !== 'count' || isHashTag(a.tag) !== isHashTag(b.tag)) return byName
    return b.count - a.count || byName
  })
}

// The letter heading a tag stands under in the A-Z order: the first letter in upper case and
// without its accent: "Ägypten" -> 'A', "blau" -> 'B', "Übersetzung" -> 'U'.
// NFD splits "Ä" into "A" plus a separate dots character, so the first character is the letter.
// Anything else stands under '#': the hash tags, and a tag starting with a digit, which sorts
// right after the hash tags anyway.
export function headingLetter(tag) {
  const first = tag.normalize('NFD').charAt(0).toUpperCase()
  return /^[A-Z]$/.test(first) ? first : '#'
}

// True if every word of searchText appears somewhere in the tag, also inside a longer word,
// the same way as the grid's filter (filter.js): "roman histo" finds "Historischer Roman".
// An empty searchText matches every tag.
export function matchesTagSearch(tag, searchText) {
  const words = comparable(searchText)
    .split(/\s+/)
    .filter((word) => word !== '')
  const searchable = comparable(tag)
  return words.every((word) => searchable.includes(word))
}

// The new-tag row for searchText, given all tags: null if no row shows, otherwise { tag, hasComma }.
// - tag: searchText without spaces at either end, as the server stores it
// - hasComma: true if tag holds a comma; the row then only says that a tag cannot have one,
//   because the server refuses it (haddolib passes a book's tags around as one comma-separated text)
// No row for an empty searchText, or if a tag equals it apart from upper and lower case: "krimi"
// means the existing "Krimi". A tag that only contains the text does not stop the row: "Histo"
// is still offered when "Historie" exists.
export function newTagRow(searchText, tags) {
  const tag = searchText.trim()
  if (tag === '') return null
  if (tags.some((existing) => comparable(existing) === comparable(tag))) return null
  return { tag, hasComma: tag.includes(',') }
}
