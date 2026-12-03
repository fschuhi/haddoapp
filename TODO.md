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

- ~~**Load the books from the server.**~~ -- done 2026-12-03: `src/booksUrl.js` picks `api/books`, or `books.json` with `?from=file`; `App.jsx` reloads when the app comes back to the front (`visibilitychange`), keeps the books it has if a reload fails, and remembers the open book page by `selectedBookId`; `vite.config.js` passes `/api/` on to `make serve`.
- **Tag editing on the book page.** Edit a book's tags and send them to the server (`haddolib` step 5). First ideas for the screen: every tag with a checkbox, the book's tags ticked; a tap ticks or unticks, and the tag stays in the list. A filter field narrows the list down (the umlaut-aware matching of `filter.js`); if nothing matches, one line "New tag: ..." creates it. For getting to know the tags, browsing the whole list matters as much: letter headings with an A-Z strip to jump, the number of books per tag, and a switch between alphabetical and by number of books (`haddolib`'s `tag_stats` has the counts). _Needs investigation_
- **Last used tags on top.** After Christmas.

## Done this session

- ~~Export moves to `haddolib`~~ -- `make export-books` in `haddolib` writes `public/books.json` here; `scripts/`, `tests/` (Python), `docs/` (schema copies), `make export`, `make schema`, `setup-python` and `test-py` are gone, and `.gitignore` lost its Python and Yarn entries. The field table of `books.json` is in `haddolib`'s README, section 5.5.
