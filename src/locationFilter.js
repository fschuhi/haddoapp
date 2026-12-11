// The location filter: which books stay in the grid, by room and space.
// Every book has a room and a space (haddolib makes sure of that); the bin plays no part here.
// What the user ticks is a list of location keys, one per space: tickedLocations.
// Nothing ticked means no location filter: every book stays.

// Room and space as one text, e.g. "Magazin\nrack 01". Joined with a line break, as in
// filter.js, because no label contains one, so two different locations never give the same key.
export function locationKey(book) {
  return `${book.room}\n${book.space_label}`
}

// The rooms, each with its spaces and the number of books in each:
//   [{ room: 'Magazin', count: 820, spaces: [{ space: 'rack 01', key: '...', count: 410 }, ...] }]
// Rooms and spaces come in the order of their first book. api/books sends the books in shelf
// order, so the tree is in shelf order too, without sorting code of its own.
// A room whose books are not next to each other in the list still gives one entry.
export function locationTree(books) {
  const rooms = new Map()
  for (const book of books) {
    let room = rooms.get(book.room)
    if (!room) {
      room = { room: book.room, count: 0, spaces: new Map() }
      rooms.set(book.room, room)
    }
    let space = room.spaces.get(book.space_label)
    if (!space) {
      space = { space: book.space_label, key: locationKey(book), count: 0 }
      room.spaces.set(book.space_label, space)
    }
    room.count += 1
    space.count += 1
  }
  return [...rooms.values()].map((room) => ({ ...room, spaces: [...room.spaces.values()] }))
}

// How much of a room is ticked: 'all', 'some' or 'none' of its spaces.
// The sheet shows this as a tick, a dash or an empty box.
export function roomTickState(room, tickedLocations) {
  const ticked = room.spaces.filter((space) => tickedLocations.includes(space.key)).length
  if (ticked === 0) return 'none'
  return ticked === room.spaces.length ? 'all' : 'some'
}

// A tap on a room, as in Excel's filter: if all its spaces are ticked, untick them all;
// otherwise tick them all. The ticks in other rooms stay as they are.
export function toggleRoom(room, tickedLocations) {
  const keys = room.spaces.map((space) => space.key)
  if (roomTickState(room, tickedLocations) === 'all') {
    return tickedLocations.filter((key) => !keys.includes(key))
  }
  return [...tickedLocations, ...keys.filter((key) => !tickedLocations.includes(key))]
}

// A tap on a space: tick it, or untick it if it was ticked.
export function toggleSpace(key, tickedLocations) {
  return tickedLocations.includes(key)
    ? tickedLocations.filter((other) => other !== key)
    : [...tickedLocations, key]
}

// The ticked locations without those whose space is no longer in the tree, e.g. after all its
// books moved elsewhere. Otherwise a remembered tick (lastView.js) could keep the grid empty,
// with no row left in the location sheet to untick it.
export function keepKnownLocations(tickedLocations, tree) {
  const known = tree.flatMap((room) => room.spaces.map((space) => space.key))
  return tickedLocations.filter((key) => known.includes(key))
}

// True if the book stays in the grid: nothing ticked, or the book's space is ticked.
export function matchesLocation(book, tickedLocations) {
  return tickedLocations.length === 0 || tickedLocations.includes(locationKey(book))
}
