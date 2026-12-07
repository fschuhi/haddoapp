# haddoapp -- Goals and Roadmap

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

**Charter:** This file answers: where is the project going, in what order, and what happens next. It holds the strategic vision, the phased roadmap, and goals that need a strategy discussion before they are actionable. The _Current Session Pointer_ below is the single canonical "where we are / what's next" -- keep it to a few lines, update it, don't grow it; `FIRST_PROMPT.md` sends the reader here first. Concrete, startable work lives in `TODO.md`; the resolved-work record lives in `HISTORY.md` (on the heap, out of the per-session dump); architecture and contracts live in `README.md`.

---

## 📍 Current Session Pointer

**Where we are:** The app on the iPhone reads its books from the database on the NAS and reloads them each time it comes back to the front. A filter field narrows the shelves down; tapping a book opens its book page. Tagging works from the phone: "Tags bearbeiten" opens the tag sheet, "Fertig" sends the tags to `haddolib`'s server. That has worked against the Mac's server (a copy of the database), but not yet on the NAS. All tests green.

**What's next:** The rest of roadmap step 5: `make deploy`, tag on the iPhone against the NAS, and bring the tags home to Excel with `make sync` in `haddolib`; also the tag sheet's error messages in action (`TODO.md`). Then step 6, "Easier to use": the location filter and the remembered start position. Then the final export and a check on both phones (step 7).

---

## 🎯 Strategic vision

A browser for the home library on the phone: browse the shelves by cover, narrow them down by tag, author or title, and see where a book stands. The data stays in `haddolib`; haddoapp reads it through the export, and soon through `haddolib`'s server on the NAS. Tags are the first thing written from the phone, through that server, before the deadline.

**Deadlines:** target Tuesday, 22 December 2026; hard deadline Thursday, 24 December 2026.

---

## Roadmap

1. **Mac prototype** -- done, 22-23 November 2026: export, grid of covers, information line below each cover.
2. **On the NAS** -- done, 23-24 November 2026: `make deploy`, the nginx container `haddoapp` with covers and photos as read-only mounts, the icon on the iPhone home screen.
3. **Filtering** -- done, 24 November 2026: one filter field for title, authors and tags.
4. **Book details** -- done, 24 and 29 November 2026: tap a book to see the cover, publisher, pages, binding, language, the location spelled out, tags, note, unusual workflow values and the synopsis.
5. **Tagging from the phone** -- in progress. Done on the Mac, 6 December 2026: the app loads its books from `haddolib`'s server (`/api/books`), and the tag sheet on the book page writes tags back through it (`PUT /api/book-tags`). Still open: the same on the NAS, after the next `make deploy`.
6. **Easier to use** -- open, before the deadline: a location filter (room, and also space and bin) and a start position that each phone remembers. Details in `TODO.md`.
7. **Ready by the deadline:** a final export that includes the books added in the meantime, and a check on both phones.
8. **After the deadline:** more rooms. Better cover images, to be worked out between `haddolib` and haddoapp.
