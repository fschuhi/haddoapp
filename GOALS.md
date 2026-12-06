# haddoapp -- Goals and Roadmap

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

**Charter:** This file answers: where is the project going, in what order, and what happens next. It holds the strategic vision, the phased roadmap, and goals that need a strategy discussion before they are actionable. The _Current Session Pointer_ below is the single canonical "where we are / what's next" -- keep it to a few lines, update it, don't grow it; `FIRST_PROMPT.md` sends the reader here first. Concrete, startable work lives in `TODO.md`; the resolved-work record lives in `HISTORY.md` (on the heap, out of the per-session dump); architecture and contracts live in `README.md`.

---

## 📍 Current Session Pointer

**Where we are:** The app on the iPhone reads its books from the database on the NAS (`api/books` through the nginx container `haddoapp`, port 8080) and reloads them each time it comes back to the front; `?from=file` loads `books.json` instead. A filter field narrows the shelves down; tapping a book opens its book page. Tagging from the phone works (2026-12-06): "Tags bearbeiten" on the book page opens the tag sheet, and "Fertig" sends the tags to `PUT /api/book-tags`. Tried on the Mac only so far: `make dev` passes `/api/` on to `make serve` in `haddolib`, which writes into `data/haddolib-copy.db`, so tags set there never reach the live database. The phone must be in the home Wi-Fi, not the guest network (README, Running). All tests green.

**What's next:** With the NAS reachable again: `make deploy`, tag on the iPhone for real, and bring the tags home to Excel with `make sync` in `haddolib`. The tag sheet's error messages in action, and long tags in the grid (`TODO.md`). Then the final export and a check on both phones (roadmap step 6). Filter by room stays open (roadmap step 3).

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
5. **Tagging from the phone** -- done on the Mac, 6 December 2026: the app loads its books from `haddolib`'s server (`/api/books`), and the tag sheet on the book page writes tags back through it (`PUT /api/book-tags`). Still open: the same on the NAS, after the next `make deploy`.
6. **Ready by the deadline:** a final export that includes the books added in the meantime, and a check on both phones.
7. **After the deadline:** more rooms. Better cover images, to be worked out between `haddolib` and haddoapp.
