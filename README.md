# haddoapp

> ⚠️ **NO PORT FORWARDING -- DANGEROUS.** The server has no password: anyone who reaches port 8080 or 8081 can read the whole catalogue and replace the database (`PUT /api/database`). Never forward these ports in the router. From outside the home network, always connect through a VPN into the home network.

A browser for our home library, on the iPhone, in the home network only. The one thing it changes is a book's tags.

haddoapp shows the books catalogued in `haddolib` as a grid of covers in shelf order, with location and tags below each cover. It reads the books from `haddolib`'s server (or from an export).

---

## Contents

- [Vision and Core Philosophy](#vision-and-core-philosophy)
- [The app](#the-app)
- [Architecture](#architecture)
- [Relation to sibling projects](#relation-to-sibling-projects)
- [Testing strategy](#testing-strategy)
- [Data files](#data-files)
- [Running](#running)

---

## Vision and Core Philosophy

- Browse the library on the phone the way you walk along the shelves: covers side by side, in shelf order.
- Cataloguing (bulk import, scanning) happens in `haddolib`, with its Excel frontend. haddoapp shows the result; tags are the one thing set on the phone, see [What the app writes](#what-the-app-writes).
- An update is small: copy the database, export, copy one file.
- Home network only: no accounts, nothing exposed to the internet.
- This repo is public. It holds code, structure and invented examples, never data about the real library (see [Data files](#data-files)).

---

## The app

- One grid with all books, in shelf order: room, rack, box, position. On the iPhone three covers per row, more on wider screens.
- Below each cover:
  - the title, cut after two lines
  - the location, on a line of its own:
    - for a rack (`rack 01`, with `box 03` or without a bin): the numbers as `rack / box (position)`, e.g. `01 / 03 (7)`; a missing part shows as `-`
    - otherwise one label and the position: the bin if there is one, else the space, e.g. `Fach 1 (4)` or `Tisch (5)`. Non-standard labels are kept unique by hand.
    - the room is not shown; the book page spells out the whole location
  - the tags in bold, if any
- Above the grid, a filter field: every typed word must appear in the title, the authors or a tag, also inside a longer word ("physik" finds "Astrophysik"); upper and lower case are ignored. The heading shows how many books match. The field scrolls away with the heading.
- Covers are loaded lazily: the browser only fetches those near the visible part of the page.
- Tap a book to open its book page, over the grid:
  - the cover at the top, fitted into 60% of the screen height
  - one row for each entry of `ROW_DEFINITIONS` in `src/bookPageRows.js`: Titel, Autoren, Verlag (`publisher, date_published`), Seiten, Einband, Sprache, ISBN, Ort, Tags, Notiz (`book_note`), then the workflow fields `book_status`, `revision_source`, `revision_comment`, `cover_source` and `cover_status`, with the field name as caption.
    - A workflow field shows only when its value is not one of its usual values in `DEFAULT_VALUES` (e.g. `cover_status` other than `beautiful`).
    - Empty rows are left out, so a book with little information shows few rows.
    - The row "Ort" spells out room, rack, box and position as they are in the database, e.g. `Magazin, rack 01, box 03 (7)`; a book without a room shows it in red, as `room missing! rack 01, box 03 (7)`.
  - Below the rows, over the full width: the synopsis ("Beschreibung"), if the book has a `synopsis_file`.
    - It is loaded when the book page opens and shown as HTML: `synopsisHtml` in `src/format.js` keeps the few tags ISBNdb uses, shows any other `<` as text and turns line breaks into `<br>`.
  - Swipe right or tap "Schließen" to close it; the grid is back where it was.
- On the book page, "Tags bearbeiten" (right below the rows) opens the tag sheet (`src/TagSheet.jsx`), which slides up over the book page:
  - the ticked tags as tag tokens at the top (each with an x that unticks it), a search field with its own x, a switch "A-Z" / "Anzahl", and every tag as a row (44 px, the whole row the tap target) with its number of books and a tick on the right.
    - The numbers are counted from the loaded books.
  - Hash tags (starting with "#") come first in both orders.
  - In A-Z order without search text, letter headings stay pinned at the top while their letter scrolls by (Ä under A), and the A-Z strip on the right edge makes the list jump to the letter under the finger.
  - If no tag equals the search text (upper and lower case ignored), the new-tag row at the end creates it on a second tap; a comma is refused.
  - "Fertig" saves the changed tags (see [What the app writes](#what-the-app-writes)) and shows them as the server stored them; if that fails, the tag sheet stays open with its ticks and a message, and on 409 the ticks start again from the book's current tags.
  - "Abbrechen" asks before it throws changes away.
  - App draws the tag sheet all the time, hidden while closed, so it keeps its list position from one book to the next; after a search, the list returns to where it was.
- The page does not sway sideways: the grid scrolls straight up and down.
- The position is a hint, not a fact: books get put back into their box in a different order.

---

## Architecture

### Data flow

```mermaid
flowchart LR
    db[("haddolib database: on the NAS; on the Mac data/haddolib-copy.db")] --- server["haddolib's server"]
    server -- "GET api/books, at start and on coming back to the front" --> app["React app (src/App.jsx)"]
    app -- "PUT api/book-tags, from the tag sheet" --> server
    db -- "make export-books in haddolib, from the Mac's copy" --> json["public/books.json"]
    json -- "only with ?from=file" --> app
    images["cover images: covers/ and photos/"] -- "one img per book" --> app
```

### What the app writes

The app changes one thing: a book's tags. The tag sheet sends them with `PUT /api/book-tags` to `haddolib`'s server (`src/saveTags.js`), and the server stores them in the database. The app never touches the database itself, and it writes nothing else: no title, location or note. On the Mac, `make serve` in `haddolib` runs the server on `data/haddolib-copy.db`, a copy, so tags set during development never reach the live database.

### Error messages

The same table is in `haddolib`'s README (section 5.5); the two are kept the same. When saving fails, the tag sheet stays open with its ticks, and the message shows in red below its title. When loading the books fails, the message replaces the page, but only while the app has no books yet; otherwise the grid keeps the books it has. The messages are written in `src/saveTags.js` (`STATUS_MESSAGES`) and in `fetchBooks` in `src/App.jsx`.

Saving tags ("Fertig" in the tag sheet):

| Code      | Who answers     | Reason                                                                                                                            | Message on the phone                                                                                            |
| --------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| none      | nobody          | the phone reaches no server: airplane mode, guest Wi-Fi, NAS off                                                                  | Keine Verbindung zum Server                                                                                     |
| 409       | `server.py`     | the book's tags changed since the tag sheet opened (another device saved in between)                                              | Die Tags wurden inzwischen geändert, hier sind die aktuellen (409); the ticks start again from the current tags |
| 404       | `server.py`     | no book with this `isbn13` (or `cover_ref`) in the database, e.g. a book the last push did not include                            | Buch nicht (mehr?) gefunden (404)                                                                               |
| 500       | `server.py`     | a bug or an unexpected error in the server, e.g. a database it cannot open                                                        | Server-Fehler (500)                                                                                             |
| 500       | Vite (Mac only) | during development, `make serve` in `haddolib` is not running                                                                     | Server-Fehler (500)                                                                                             |
| 502       | nginx           | nginx is reached, `server.py` is not: stopped, crashed, or restarted at a new address (then restart the container `haddoapp` too) | Server antwortet nicht (502)                                                                                    |
| 504       | nginx           | `server.py` takes the request but does not answer within 60 seconds; it may still store the tags, which a second "Fertig" shows   | Server antwortet nicht schnell genug (504)                                                                      |
| 400       | `server.py`     | a tag name contains a comma; cannot happen from the app, which refuses the comma itself                                           | Unbekannter Fehler (400)                                                                                        |
| 422       | `server.py`     | the request body has the wrong shape; cannot happen from the app                                                                  | Unbekannter Fehler (422)                                                                                        |
| any other | --              | --                                                                                                                                | Unbekannter Fehler (code)                                                                                       |

Loading the books (the grid):

| Code     | Who answers                | Reason   | Message on the phone                       |
| -------- | -------------------------- | -------- | ------------------------------------------ |
| none     | nobody                     | as above | Bücher konnten nicht geladen werden        |
| any code | nginx, `server.py` or Vite | as above | Bücher konnten nicht geladen werden (code) |

A 4xx means `server.py` is running and refuses this one request. A 5xx means something between the phone and the database is broken: 502 and 504 come from nginx, 500 from `server.py` (or from Vite on the Mac).

### One app, two places

The app finds `books.json`, `covers/` and `photos/` in the folder it is served from: all its paths are relative. Each machine arranges that these three are there.

Where the books come from: by default from `haddolib`'s server at `api/books`, also a relative path (on the NAS, nginx passes it on to the server; on the Mac, `make dev` passes it on to `make serve`). With `?from=file` at the end of the address, the app loads `books.json` instead (`src/booksUrl.js`). It loads the books again each time it comes back to the front, so an app started from the home screen shows what the database holds now, without being swiped away.

```mermaid
flowchart TB
    subgraph mac ["Mac: development (make dev)"]
        vite["Vite dev server, port 3000"] --> src["src/ (the app code)"]
        vite --> pub["public/"]
        pub --> bj1["books.json"]
        pub --> c1["covers: symlink to the haddolib covers folder"]
        pub --> p1["photos: symlink to the haddolib photos folder"]
        pub --> s1["synopses: symlink to the haddolib synopses folder"]
    end
    subgraph nas ["NAS: home network (make deploy)"]
        nginx["nginx in the Docker container haddoapp, port 8080"] --> app["docker/haddoapp/"]
        app --> bj2["index.html, assets/, books.json"]
        nginx --> c2["covers: read-only mount of docker/haddolib/covers"]
        nginx --> p2["photos: read-only mount of docker/haddolib/photos"]
        nginx --> s2["synopses: read-only mount of docker/haddolib/synopses"]
        nginx --> conf["its config: haddolib's nginx/default.conf, which also passes /api/ on to haddolib's server"]
    end
```

On the Mac, `vite.config.js` sets `host: true`, so a phone on the same Wi-Fi can open the development server through the network address that `make dev` prints. It also passes every request for `/api/` on to `http://localhost:8000`, where `make serve` in `haddolib` runs the server.

### Inside the app

```mermaid
flowchart LR
    html["index.html (empty div#root)"] --> main["src/main.jsx (starts React)"]
    main --> app["src/App.jsx (loads the books, draws the grid)"]
    app --> fmt["src/format.js (formatLocation)"]
    app --> flt["src/filter.js (matchesFilter)"]
    app --> url["src/booksUrl.js (booksUrl)"]
    app --> page["src/BookPage.jsx (the book page)"]
    page --> rows["src/bookPageRows.js (bookPageRows)"]
    page --> swipe["src/swipe.js (isSwipeRight)"]
    app --> sheet["src/TagSheet.jsx (the tag sheet)"]
    sheet --> tags["src/tagSheet.js (countTags, sortTagCounts, headingLetter, ...)"]
    app --> save["src/saveTags.js (saveBookTags)"]
    app --> css["src/App.css"]
    html --> icon["src/assets/apple-touch-icon.png (home-screen icon)"]
```

### `books.json`

A list with one object per book, in shelf order. `haddolib` writes it into `public/` (`make export-books` there). `haddolib`'s server sends the same list at `api/books`. Its fields, the rule for `cover_file` and an invented example are in `haddolib`'s README, section 5.5: what `books.json` contains is `haddolib`'s promise to the app.

---

## Relation to sibling projects

- **`haddolib`**: catalogues the books in a SQLite database, with an Excel frontend (PyXLL). It owns the database and the cover images, and it writes `books.json` from a copy of the database, never the live one. haddoapp never reads or writes the database itself: it reads the books through `haddolib`'s server (or `books.json`); what it writes is described in [What the app writes](#what-the-app-writes).
- **`GLOSSARY.md`**: the databases and servers of both projects, each named by its file or program and its place. The same file is in `haddolib`.

---

## Testing strategy

- `make test` runs the JavaScript tests (Vitest). Test files sit next to the code they test, as `*.test.js`.
- The tests of what goes into `books.json` are in `haddolib` (`tests/test_app_books.py`).
- The pre-commit hook (husky) runs Prettier on the staged files and then the JavaScript tests.

---

## Data files

Private, all ignored by git:

- `data/haddolib-copy.db`: the copy of the `haddolib` database that `make export-books` in `haddolib` reads
- `public/books.json`: the export the app loads with `?from=file`, written by `haddolib`
- `public/covers`, `public/photos`, `public/synopses`: symlinks to these folders of `haddolib` on the Mac

The repo never holds the catalogue or any export of it. Tests and docs work with invented books.

---

## Running

First-time setup on the Mac:

```
make setup          # npm packages
mkdir -p public
ln -s ~/Projects/haddolib/data/covers public/covers
ln -s ~/Projects/haddolib/data/photos public/photos
ln -s ~/Projects/haddolib/data/synopses public/synopses
```

First-time setup on the NAS, in the shared folder `docker`:

- `haddolib/covers/`, `haddolib/photos/` and `haddolib/synopses/`: copies of these folders of `haddolib`, made from the Mac with `rsync -rt`, e.g. `rsync -rt ~/Projects/haddolib/data/covers/ /Volumes/docker/haddolib/covers/`. During big copies, no Finder window may be open on the destination folder.
- `haddoapp/`, with three empty folders `covers`, `photos` and `synopses` in it. The container shows the `haddolib` folders there, and it cannot create these folders itself, because it may only read `haddoapp/`.
- The nginx container `haddoapp` (port 8080) is part of `haddolib`'s Container Manager project: `haddolib`'s `compose.yaml` describes its read-only mounts, and its config `nginx/default.conf` lives in `haddolib` too. Besides serving the app's files, that config sends `Cache-Control: no-cache` for `index.html`, `books.json` and the synopses, so the iPhone picks up a deploy, and it passes every request for `/api/` on to `haddolib`'s server. Setting it up and rebuilding it: `haddolib`'s README, section 6.2.

Updating the data:

1. With Excel closed, copy the live `haddolib` database to `data/haddolib-copy.db`.
2. In `haddolib`: `make export-books` writes `public/books.json` here. A book gets a `synopsis_file` if `haddolib`'s `data/synopses/` holds a non-empty `<isbn13>.txt` for it.
3. With `docker` open in the Finder: `make deploy` builds the app and copies it with `books.json` to the NAS (`NAS_APP=...` for another folder). If haddolib has new covers, photos or synopses, copy them to the NAS first with `rsync -rt`, as in the first-time setup. Then, if the app code changed, swipe haddoapp away in the iPhone's app switcher and open it again (in Safari, pull the page down instead): without the swipe, iOS often just brings back the paused app with its old code. A change in the books alone needs no swipe, because the app asks the server again each time it comes back to the front.

On the iPhone: the phone must be in the home network (an address `192.168.178.x`, Settings -> WLAN -> (i) -> IP-Adresse). From the guest Wi-Fi the NAS cannot be reached: the home-screen app stays black, and Safari says the server no longer answers. iOS may join the guest network by itself, so switch off "Automatisch verbinden" for it there.

Day to day:

- `make dev`: the app on the Mac at `http://localhost:3000`. It loads the books from the server, so `make serve` in `haddolib` has to run too (or add `?from=file` to the address)
- `make test`: all tests once
- `make build`: build the app into `dist/`, without `public/`: no `books.json`, no covers.
- `make deploy`: build, copy to the NAS, check every file
- `make patch`: apply the patches from a session
- `make commit-hash`, `make filesdump`: start of a session with an LLM
- `make help`: all targets
