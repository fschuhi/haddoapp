// Display helpers: turn values from books.json into the text the page shows.

// Shown in place of a missing part, so "01 / - (3)" still reads as rack / box (position).
const MISSING = '-'

// The standard labels of the Magazin and the other rooms with racks: "rack 01", "box 03".
// The number group is what the grid shows of them.
const RACK_LABEL = /^rack ([0-9]+)$/
const BOX_LABEL = /^box ([0-9]+)$/

// The location line of the grid, short, because a column is narrow:
// - a rack, with a box or without one: "rack 01", "box 03", 7 -> "01 / 03 (7)";
//   a missing part shows as "-", e.g. "01 / - (7)"
// - anything else: one label and the position, the bin if there is one, else the space:
//   "Schrank 1", "Fach 1", 4 -> "Fach 1 (4)"; "Tisch", no bin, 5 -> "Tisch (5)".
//   Non-standard labels are kept unique by hand, so one label is enough to find the book.
// The room is never shown: it would not fit. The book page spells out everything.
// The position is only a hint: books get put back in a different order.
export function formatLocation(book) {
  const rack = book.space_label?.match(RACK_LABEL)
  const box = book.bin_label?.match(BOX_LABEL)
  const hasBin = book.bin_label != null && book.bin_label !== ''
  if (rack && (box || !hasBin)) {
    const position = book.position == null ? MISSING : String(book.position)
    return `${rack[1]} / ${box ? box[1] : MISSING} (${position})`
  }
  const label = (hasBin ? book.bin_label : book.space_label) || MISSING
  return book.position == null ? label : `${label} (${book.position})`
}

// The tags that occur in the synopses from ISBNdb (counted over all of them, November 2026).
const SYNOPSIS_TAGS = ['p', 'br', 'b', 'i', 'em', 'ul', 'li']

// A "<" that does not open or close one of these tags, e.g. in "<Erika Mustermann>" or "<<".
const STRAY_LESS_THAN = new RegExp(`<(?!/?(?:${SYNOPSIS_TAGS.join('|')})\\s*/?>)`, 'gi')

// A synopsis as HTML for the book page. Some synopses have a few of the tags above,
// most have none and use line breaks between paragraphs instead.
// - a "<" that is not part of one of the tags shows as "<"; otherwise the browser would
//   take "<Erika Mustermann>" for an unknown tag and the name would disappear
// - a line break becomes <br>; synopses with tags have no line breaks, so nothing doubles
// Entities such as &quot; stay as they are: the browser turns them into their characters.
export function synopsisHtml(text) {
  return text.trim().replace(STRAY_LESS_THAN, '&lt;').replace(/\r?\n/g, '<br>')
}
