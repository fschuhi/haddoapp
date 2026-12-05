# haddoapp -- Goals and Roadmap

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

**Charter:** This file answers: where is the project going, in what order, and what happens next. It holds the strategic vision, the phased roadmap, and goals that need a strategy discussion before they are actionable. The _Current Session Pointer_ below is the single canonical "where we are / what's next" -- keep it to a few lines, update it, don't grow it; `FIRST_PROMPT.md` sends the reader here first. Concrete, startable work lives in `TODO.md`; the resolved-work record lives in `HISTORY.md` (on the heap, out of the per-session dump); architecture and contracts live in `README.md`.

---

## 📍 Current Session Pointer

**Where we are:** The app on the iPhone reads its books from the database on the NAS (2026-12-03): it loads `api/books` from the nginx container `haddoapp` (port 8080), which passes the request on to `haddolib`'s server; both containers belong to `haddolib`'s Container Manager project. The app reloads the books each time it comes back to the front. `?from=file` loads `books.json` instead. On the Mac, `make dev` passes `/api/` on to `make serve` in `haddolib`. A filter field narrows the shelves down by words from title, authors and tags; tapping a book opens its book page with cover, bibliographic fields, location, tags, note and synopsis. `haddolib`'s server writes tags (2026-12-04): `PUT /api/book-tags` takes the book's `isbn13` (or, for a book without one, its `cover_ref`, now in `/api/books`), `tags_before` and `tags`, and answers 409 if the tags changed in the meantime; the first tag set through it, from the server's `/docs` page, showed on the iPhone. The phone must be in the home Wi-Fi, not the guest network (README, Running). All tests green.

**What's next:** Tag editing on the book page (roadmap step 5), against `PUT /api/book-tags`, before the deadline. `haddolib` finished step 4 (2026-12-05): tags set through the server come home to Excel with `make sync`, and nothing in `haddolib` overwrites them on the way. The app needs nothing from those guards: the server checks `tags_before` itself and answers 409. Filter by room stays open (roadmap step 3).

---

## 🎯 Strategic vision

A browser for the home library on the phone: browse the shelves by cover, narrow them down by tag, author or title, and see where a book stands. The data stays in `haddolib`; haddoapp reads it through the export, and soon through `haddolib`'s server on the NAS. Tags are the first thing written from the phone, through that server, before the deadline.

**Deadlines:** target Tuesday, 22 December 2026; hard deadline Thursday, 24 December 2026.

---

## Roadmap

1. **Mac prototype** -- done, 22-23 November 2026: export, grid of covers, information line below each cover.
2. **On the NAS** -- done, 23-24 November 2026: `make deploy`, the nginx container `haddoapp` with covers and photos as read-only mounts, the icon on the iPhone home screen.
3. **Filtering** -- done, 24 November 2026: one filter field for title, authors and tags. Still open: filtering by room.
4. **Book details** -- done, 24 and 29 November 2026: tap a book to see the cover, publisher, pages, binding, language, the location spelled out, tags, note, unusual workflow values and the synopsis.
5. **Tagging from the phone** -- before the deadline: the app loads its books from `haddolib`'s server (`/api/books`), and tags are edited on the book page and written back through the server. The server side is in `haddolib` (`TODO.md`, _Database on the NAS_).
6. **Ready by the deadline:** a final export that includes the books added in the meantime, and a check on both phones.
7. **After the deadline:** more rooms. Better cover images, to be worked out between `haddolib` and haddoapp.
