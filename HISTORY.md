# haddoapp -- History

(Note: "I" in the following paragraphs refer to the user, "you" to you as the AI model.)

- The resolved-work record: what was built and when (note date, or have the points in roughly reverse-chronological order).
- This is the trophy case -- kept in the repo, **out of the per-session filesdump** (so it no longer rides along every session).
- For _forward_ work see `TODO.md`; for direction see `GOALS.md`; for the architecture as it stands see `README.md`.
- See "Workflow for the Whole Session (CRITICAL)" in `LLM_INSTRUCTIONS.md` for the interplay between `TODO.md` and this file.

---

- **2026-12-11:** Easier to use: an x in the filter field, the "Ort" button with the location sheet (rooms and spaces, ticked as in Excel's filter), and the app opens where it was left: same filters, same books on the screen.
- **2026-12-09:** One way for the books to reach the phone: `api/books`. `books.json`, `?from=file` and `src/booksUrl.js` are gone, and `make deploy` copies only the app.
- **2026-12-09:** The README, the comments and `make help` name every server and database as `GLOSSARY.md` does, e.g. `server.py` on the NAS and `haddolib-copy.db` on the Mac.
- **2026-12-08:** Tags from the iPhone, for real: ticked on the phone, stored in `haddolib.db` on the NAS, home on the Excel shelf after one `make sync`, and a change made in Excel back on the phone the same way.
- **2026-12-08:** Error messages that say where the problem is. The table of all codes is in the README.
- **2026-12-08:** `GLOSSARY.md`, the same file in both projects: every database and every server, named by its file or program and its place.
- **2026-12-06:** Tagging from the phone: "Tags bearbeiten" on the book page opens the tag sheet, with my real tags and their counts, a search field, A-Z or by count, the A-Z strip for the thumb, and new tags on a second tap. "Fertig" stores the tags in `haddolib`'s database through its server, and in the evening the first tag ticked on the iPhone landed there.
- **2026-12-06:** The tag sheet designed in one morning: an inventory of the ideas, a sketch, then a clickable prototype on the iPhone (https://claude.ai/artifact/PwXeDNi1Mm521DgsVwLN7o), where the wheel picker lost to a plain list with big rows.
- **2026-12-03:** The app reads its books from the database on the NAS: it loads `api/books`, which nginx passes on to `haddolib`'s server, and reloads them each time it comes back to the front, so the home-screen app no longer has to be swiped away after an update.
- **2026-11-30:** haddoapp is pure JavaScript: `books.json` now comes from `haddolib` (`make export-books` there), and the app's Python, its tests and the schema copies are gone. On the same evening `haddolib`'s server on the NAS answered `/api/books` to the iPhone for the first time.
- **2026-11-29:** The synopses on the book page: about 1,400 books now come with their description from ISBNdb, formatted the way ISBNdb sends it, loaded only when the book page opens.
- **2026-11-29:** A deploy now really reaches the iPhone: nginx tells Safari to ask for `index.html`, `books.json` and the synopses every time. Swipe the app away, open it, and the new version is there.
- **2026-11-29:** The book page grew: Verlag, Seiten, Einband, Sprache and Notiz, and the workflow fields whenever one of them is out of the ordinary, e.g. a cover still `unreviewed`.
- **2026-11-29:** The grid makes room: no ISBN any more, the location on a line of its own. Racks keep their short `01 / 03 (7)`; the Tisch in the Wohnzimmer and other places without racks show their own label.
- **2026-11-24:** The book page: tap a book, and haddoapp shows everything it knows about it. A swipe to the right brings back the shelf, exactly where it was.
- **2026-11-24:** No more sideways sway: the grid scrolls straight up and down, and a swipe on the book page no longer pushes it aside.
- **2026-11-24:** The filter field: a few words, and the shelves narrow down to the books that have all of them in title, authors or tags. "physik" finds Astrophysik too.
- **2026-11-24:** The Kallax box on the home screen: haddoapp opens from its own icon, at its final address.
- **2026-11-23:** The library on the iPhone, served by the NAS for the first time. An nginx container shows the app; covers and photos come straight from the NAS folders, read-only.
- **2026-11-23:** `make deploy`: one command builds the app, copies it with `books.json` to the NAS, and checks every file byte by byte. The covers stay where they are.
- **2026-11-23:** The README tells how haddoapp hangs together, in three diagrams: from the database copy to the page, one app in two places, and the files inside the app.
- **2026-11-23:** Below each cover, the line I know from Excel: ISBN, rack / box (position), tags. And the first JavaScript test of the project.
- **2026-11-23:** The whole library in the browser: covers side by side, in shelf order, rack 01 first. Flipping through all of it takes a few minutes, and it doesn't look so big after all.
- **2026-11-22:** `make export`: the library leaves Excel. One file with every book, its location, tags and cover, read from a copy of the database that the script cannot change, and tested on an invented library, so no real book ever lands in this repo.
- **2026-11-22:** haddoapp begins: a read-only browser for the home library, on the iPhone. The covers reach the app through two symlinks, without copying a single file.
