# haddoapp -- Goals and Roadmap

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

**Charter:** This file answers: where is the project going, in what order, and what happens next. It holds the strategic vision, the phased roadmap, and goals that need a strategy discussion before they are actionable. The _Current Session Pointer_ below is the single canonical "where we are / what's next" -- keep it to a few lines, update it, don't grow it; `FIRST_PROMPT.md` sends the reader here first. Concrete, startable work lives in `TODO.md`; the resolved-work record lives in `HISTORY.md` (on the heap, out of the per-session dump); architecture and contracts live in `README.md`.

---

## 📍 Current Session Pointer

**Where we are:** Roadmap step 5 is done (2026-12-08): tags ticked on the iPhone go into `haddolib.db` on the NAS and come home to Excel with `make sync` in `haddolib`. Since 2026-12-09 the app loads its books only from `api/books` (`books.json` is gone), and the README and the comments name every server and database as `GLOSSARY.md` does. All tests green.

**What's next:** Roadmap step 6, "Easier to use": the location filter, the remembered start position and a clear button in the filter field (`TODO.md`). Then the final `make sync` and a check on both phones, with my wife's first tag (step 7).

---

## 🎯 Strategic vision

A browser for the home library on the phone: browse the shelves by cover, narrow them down by tag, author or title, and see where a book stands. The data stays in `haddolib`; haddoapp reads it through `server.py` on the NAS. Tags are the first thing written from the phone, through `server.py`, before the deadline.

**Deadlines:** target Tuesday, 22 December 2026; hard deadline Thursday, 24 December 2026.

---

## Roadmap

1. **Mac prototype** -- done, 22-23 November 2026: export, grid of covers, information line below each cover.
2. **On the NAS** -- done, 23-24 November 2026: `make deploy`, the nginx container `haddoapp` with covers and photos as read-only mounts, the icon on the iPhone home screen.
3. **Filtering** -- done, 24 November 2026: one filter field for title, authors and tags.
4. **Book details** -- done, 24 and 29 November 2026: tap a book to see the cover, publisher, pages, binding, language, the location spelled out, tags, note, unusual workflow values and the synopsis.
5. **Tagging from the phone** -- done, 6 and 8 December 2026: the app loads its books from `server.py` (`/api/books`), and the tag sheet on the book page writes tags back through it (`PUT /api/book-tags`). On the Mac on 6 December, on the NAS on 8 December, with the tags home in Excel after `make sync`.
6. **Easier to use** -- open, before the deadline: a location filter (room, and also space and bin) and a start position that each phone remembers. Details in `TODO.md`.
7. **Ready by the deadline:** a final `make sync` that brings the books added in the meantime to the NAS, and a check on both phones.
8. **After the deadline:** more rooms. Better cover images, to be worked out between `haddolib` and haddoapp.
