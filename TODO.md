# haddoapp -- TODO

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

## Charter

- Forward-looking only -- concrete, startable work: tasks specified well enough that next-session-me can begin within ten minutes, plus investigation items, test specs, and scratchpad ideas awaiting promotion or deletion.
- Items are unordered within their theme sections; open questions are marked _Needs investigation_ in the bullet.
- When an item is completed, record its durable outcome in `HISTORY.md` during the same session while the evidence and rationale are fresh, then strike it through in `TODO.md` with a concise handover note.
- Retain struck-through items through the next session because `TODO.md` is included in the standard filesdump while `HISTORY.md` normally is not; at the end of that next session, remove the already-archived items from `TODO.md`. Strategic direction, ordering, and milestones live in `GOALS.md` -- anything that needs a strategy discussion before it is actionable goes there.
- Architecture and contracts live in `README.md`.

---

## On the NAS (roadmap step 2)

- A name instead of the address in Safari's address bar, e.g. `haddolib` or `haddolib:8080`. _Needs investigation_

## Browsing (roadmap step 3)

- **A random start.** When the app opens, show a random part of the shelves instead of rack 01, box 01, position 1: the first boxes are a bit boring, and opening the app should be a small adventure. _Needs investigation_: a random book or a random box at the top; only on a fresh start, or also when the app comes back to the front (it reloads then, and remembers an open book page).
- Filter by room, working like the filter field does for title, authors and tags. Next up: the Wohnzimmer is the second room, with the books on its Tisch scanned on 2026-11-29 and waiting for their import into `haddolib`.
- Sort with German rules, umlauts with their base letters. Tags are sorted by character code now, so "Ästhetik" comes after "Zoologie". Probably in the app with `Intl.Collator('de')`, together with sorting by title and author.
- Filter controls that leave the screen to the covers: research and brainstorm patterns (field hidden above the top that a pull-down reveals, a bar that hides on scroll-down and comes back on scroll-up, a floating button that opens the filters, a see-through "glass" bar). _Needs investigation_

## Book details

- The order of the rows on the book page, and where the synopsis goes (now below all rows): to be decided while using the app.
- A free-text field per book, for both of us: anything worth knowing about the book. First from the Excel workbench to the app, later also from the app back to the database. Whether this is `book_note` (on the book page as "Notiz" since 2026-11-29) or a new field, and the architecture: _Needs investigation_

## Display

- Revisit the grey 2:3 frames around the covers (low priority): rows line up nicely, but oddly shaped books are memorable exactly because they are odd.
- A cover file missing on disk shows the browser's broken-image icon. How many are missing, and should the empty frame show instead? _Needs investigation_

## Covers (`haddolib` or haddoapp?)

- ISBNdb covers are often missing or wrong. Own photos stand in for some of them, but their quality is poor; better covers from other sources should replace them one by one. The file names of own photos contain the rack number, which can change. Where do sourcing and naming of covers belong, in `haddolib` or in haddoapp? _Needs investigation_
- Naming of covers: "covers" come from ISBNdb, "photos" are mostly own photos of the cover, but more and more images from other providers. Both end up in `cover_file`, "cover" names two things, and "photo" no longer means what it says. Needs a refactoring; no solution yet. _Needs investigation_
- In the Excel sheet, a book whose cover is not a URL shows its photo name instead of the ISBN. That rule breaks once ISBNs come from sources other than ISBNdb (a `haddolib` matter).

## Tagging from the phone (roadmap step 5)

- **Tag editing on the book page.** Designed on 2026-12-06 with a clickable prototype. A button "Tags bearbeiten" on the book page, shown for every book, opens the tag sheet: a panel that slides up over the book page.
  - Prototype: https://claude.ai/artifact/PwXeDNi1Mm521DgsVwLN7o (private to the owner)
  - Top bar: "Abbrechen" on the left, the title "Tags", "Fertig" on the right; below it the book's title.
  - The tag tokens: the ticked tags at the top of the tag sheet, each with an x that unticks it.
  - The search field "Tag suchen", with an x at its right end while it holds text; the x empties it and keeps the keyboard open. A tag matches if every typed word appears in its name, upper and lower case ignored, as in `filter.js`.
  - A switch "A-Z" / "Anzahl": tags sorted by name with German rules (`Intl.Collator('de')`), or by number of books, most first.
  - The list: one row per tag, at least 56 px high, the whole row the tap target; the name on the left, the number of books in grey, the tick on the right. A tap ticks or unticks, and the row stays where it is. The numbers are counted from the books the app has loaded.
  - Hash tags (tags starting with "#", up to about five) come first, in both orders.
  - "A-Z" without search text: letter headings that stay pinned at the top while their letter scrolls by ("#" for the hash tags, Ä under A, Ü under U), and the A-Z strip on the right edge: a finger sliding along it shows the letter large in the middle and makes the list jump to it.
  - The new-tag row "+ Neuer Tag: ..." at the end of the list whenever no tag equals the search text (upper and lower case ignored), in a colour of its own. The first tap asks again ("Nochmal tippen zum Anlegen"), the second creates the tag, ticks it and empties the search field. With a comma in the search text the row says "Ein Tag darf kein Komma enthalten" and creates nothing.
  - "Fertig" closes the tag sheet and, if the ticks changed, sends `PUT /api/book-tags` once: `isbn13` (or `cover_ref`), `tags_before` (the tags when the tag sheet opened) and `tags`. "Abbrechen" closes it; if the ticks changed, it first asks "Änderungen verwerfen" / "Weiter bearbeiten".
  - The tag sheet keeps its list position from one book to the next.
  - Errors: without a connection the tag sheet stays open with its ticks and says "Nicht gespeichert: keine Verbindung zum Server"; "Fertig" tries again. On 409 it says the tags were changed in the meantime, reloads the books and shows the book's current tags, to be ticked again.
- **Last used tags on top.** After Christmas.
