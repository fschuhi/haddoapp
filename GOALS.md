# haddoapp -- Goals and Roadmap

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

**Charter:** This file answers: where is the project going, in what order, and what happens next. It holds the strategic vision, the phased roadmap, and goals that need a strategy discussion before they are actionable. The _Current Session Pointer_ below is the single canonical "where we are / what's next" -- keep it to a few lines, update it, don't grow it; `FIRST_PROMPT.md` sends the reader here first. Concrete, startable work lives in `TODO.md`; the resolved-work record lives in `HISTORY.md` (on the heap, out of the per-session dump); architecture and contracts live in `README.md`.

---

## 📍 Current Session Pointer

**Where we are:** `make deploy` brings the app and `books.json` to the NAS. The nginx container `haddoapp` serves it in the home network on port 8080, with covers, photos and synopses straight from the NAS folders; after a deploy, swiping the app away and opening it again shows the new version. A filter field above the grid narrows the shelves down by words from title, authors and tags. Tapping a book opens its book page: the cover, the bibliographic fields, the location spelled out, tags, note, unusual workflow values, and the synopsis. The app is presentable. Since 2026-11-30 `haddolib` writes `books.json` (`make export-books` there), haddoapp is JavaScript only, and `haddolib`'s server on the NAS answers `/api/books` on port 8081. All tests green.

**What's next:** Tagging from the phone before the deadline (roadmap step 5). First the app loads its books from `haddolib`'s server instead of `books.json`; the steps on both sides are in `haddolib`'s `TODO.md`, _Database on the NAS_. Filter by room stays open (roadmap step 3); the Wohnzimmer books wait for their import into `haddolib`.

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
