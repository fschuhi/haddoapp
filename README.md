# haddoapp

A read-only browser for our home library, on the iPhone, in the home network only.

haddoapp shows the books catalogued in `haddolib` as a grid of covers in shelf order, with location and tags below each cover. It reads an export of a copy of the `haddolib` database and never changes anything.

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
- Read-only. Cataloguing (bulk import, scanning, tagging) happens in `haddolib`, with its Excel frontend. haddoapp only shows the result.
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
- Tap a book to open its book page, over the grid: the cover at the top, fitted into 60% of the screen height, then one row for each entry of `ROW_DEFINITIONS` in `src/bookPageRows.js`: Titel, Autoren, Verlag (`publisher, date_published`), Seiten, Einband, Sprache, ISBN, Ort, Tags, Notiz (`book_note`), then the workflow fields `book_status`, `revision_source`, `revision_comment`, `cover_source` and `cover_status`, with the field name as caption. A workflow field shows only when its value is not one of its usual values in `DEFAULT_VALUES` (e.g. `cover_status` other than `beautiful`). Empty rows are left out, so a book with little information shows few rows. Below the rows, over the full width: the synopsis ("Beschreibung"), if the book has a `synopsis_file`. It is loaded when the book page opens and shown as HTML: `synopsisHtml` in `src/format.js` keeps the few tags ISBNdb uses, shows any other `<` as text and turns line breaks into `<br>`. The row "Ort" spells out room, rack, box and position as they are in the database, e.g. `Magazin, rack 01, box 03 (7)`; a book without a room shows it in red, as `room missing! rack 01, box 03 (7)`. Swipe right or tap "Schließen" to close it; the grid is back where it was.
- The page does not sway sideways: the grid scrolls straight up and down.
- The position is a hint, not a fact: books get put back into their box in a different order.

---

## Architecture

### Data flow

```mermaid
flowchart LR
    live[("haddolib database (live)")] -- "manual copy" --> copy[("data/haddolib-copy.db")]
    copy -- "make export (scripts/export_books.py)" --> json["public/books.json"]
    json -- "loaded when the page opens" --> app["React app (src/App.jsx)"]
    images["cover images: covers/ and photos/"] -- "one img per book" --> app
```

### One app, two places

The app finds `books.json`, `covers/` and `photos/` in the folder it is served from: all its paths are relative. Each machine arranges that these three are there.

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
        nginx --> conf["its config: read-only mount of docker/haddoapp-nginx (nas/default.conf)"]
    end
```

On the Mac, `vite.config.js` sets `host: true`, so a phone on the same Wi-Fi can open the development server through the network address that `make dev` prints.

### Inside the app

```mermaid
flowchart LR
    html["index.html (empty div#root)"] --> main["src/main.jsx (starts React)"]
    main --> app["src/App.jsx (loads books.json, draws the grid)"]
    app --> fmt["src/format.js (formatLocation)"]
    app --> flt["src/filter.js (matchesFilter)"]
    app --> page["src/BookPage.jsx (the book page)"]
    page --> rows["src/bookPageRows.js (bookPageRows)"]
    page --> swipe["src/swipe.js (isSwipeRight)"]
    app --> css["src/App.css"]
    html --> icon["src/assets/apple-touch-icon.png (home-screen icon)"]
```

### `books.json`

A list with one object per book, in shelf order (`room`, `space_label`, `bin_label`, `position`, then `book_id`). Written by `scripts/export_books.py` from the view `book_current` and the tables `book_tag` and `tag`.

| Field              | Type            | Content                                                                                                 |
| ------------------ | --------------- | ------------------------------------------------------------------------------------------------------- |
| `book_id`          | number          | identity of the book in `haddolib`                                                                      |
| `isbn13`           | string or null  | ISBN-13, if known                                                                                       |
| `title`            | string or null  | from the newest revision; null if the book has none                                                     |
| `authors`          | string or null  | from the newest revision, as stored: older entries comma-separated, newer ones as `Author 1 / Author 2` |
| `publisher`        | string or null  | from the newest revision                                                                                |
| `date_published`   | string or null  | from the newest revision, in mixed forms, e.g. `2020-09` or `2025`                                      |
| `pages`            | number or null  | from the newest revision                                                                                |
| `binding`          | string or null  | from the newest revision                                                                                |
| `language`         | string or null  | from the newest revision; older entries two letters (`de`), newer ones three (`deu`)                    |
| `room`             | string or null  | e.g. `Magazin`                                                                                          |
| `space_label`      | string or null  | e.g. `rack 01`                                                                                          |
| `bin_label`        | string or null  | e.g. `box 01`                                                                                           |
| `position`         | number or null  | order within the box                                                                                    |
| `tags`             | list of strings | sorted by name, ignoring upper/lower case; empty if no tags                                             |
| `cover_file`       | string or null  | path of the cover image, relative to the app (see below)                                                |
| `synopsis_file`    | string or null  | path of the synopsis, relative to the app, e.g. `synopses/9780000000002.txt`; null if the book has none |
| `book_note`        | string or null  | free note on the book                                                                                   |
| `book_status`      | string or null  | workflow state of the book, e.g. `ready`                                                                |
| `revision_source`  | string or null  | source of the newest revision, e.g. `isbndb`, `manual`                                                  |
| `revision_comment` | string or null  | why the newest revision exists, e.g. `bulk import`                                                      |
| `cover_source`     | string or null  | source of the preferred cover, e.g. `isbndb`, `own_photo`; null if the book has no cover                |
| `cover_status`     | string or null  | workflow state of the preferred cover, e.g. `beautiful`; null if the book has no cover                  |

The workflow fields (`book_status` to `cover_status`) come with their default values; the app decides which values the book page shows.

`cover_file` is made from `cover_ref` of the preferred cover:

- a URL (from ISBNdb) -> `covers/` + the last part of the URL
- anything else (an own photo) -> `photos/` + `cover_ref`, spaces unchanged; the app encodes them
- no cover -> `null`

An invented example:

```json
{
  "book_id": 1,
  "isbn13": "9780000000002",
  "title": "Über Bücher",
  "authors": "Erika Mustermann",
  "publisher": "Musterverlag",
  "date_published": "2020-09",
  "pages": 312,
  "binding": "Taschenbuch",
  "language": "deu",
  "room": "Magazin",
  "space_label": "rack 02",
  "bin_label": "box 01",
  "position": 2.0,
  "tags": ["Mathematik", "Physik"],
  "cover_file": "covers/1234567890.jpg",
  "book_note": "annotated",
  "book_status": "ready",
  "revision_source": "isbndb",
  "revision_comment": "bulk import",
  "cover_source": "isbndb",
  "cover_status": "beautiful"
}
```

---

## Relation to sibling projects

- **`haddolib`** (private): catalogues the books in a SQLite database, with an Excel frontend (PyXLL). It owns the database and the cover images. haddoapp reads a copy of the database, never the live one, and never writes.
- The database structure is in `docs/schema.sql` (generated from the copy with `make schema`; it wins if the two schema files differ) and in `docs/haddolib_default_schema.sql` (from `haddolib`, with comments). The read layer is the view `book_current`, one row per book; tags are not in it, because a book has zero to many.

---

## Testing strategy

- `make test` runs both suites.
- Python (pytest, in `tests/`): `make test-py`. The tests build a small invented library from `docs/schema.sql` in a temporary database.
- JavaScript (Vitest): `make test-js`. Test files sit next to the code they test, as `*.test.js`.
- The pre-commit hook (husky) runs Prettier on the staged files and then the JavaScript tests.

---

## Data files

Private, all ignored by git:

- `data/haddolib-copy.db`: the copy of the `haddolib` database that `make export` reads
- `public/books.json`: the export the app loads
- `public/covers`, `public/photos`, `public/synopses`: symlinks to these folders of `haddolib` on the Mac

Committed: `docs/schema.sql`, the table structure only.

The repo never holds the catalogue or any export of it. Tests and docs work with invented books.

---

## Running

First-time setup on the Mac:

```
make setup          # npm packages
make setup-python   # .venv with pytest
mkdir -p public
ln -s ~/Projects/haddolib/data/covers public/covers
ln -s ~/Projects/haddolib/data/photos public/photos
ln -s ~/Projects/haddolib/data/synopses public/synopses
```

First-time setup on the NAS, in the shared folder `docker`:

- `haddolib/covers/`, `haddolib/photos/` and `haddolib/synopses/`: copies of these folders of `haddolib`, made from the Mac with `rsync -rt`, e.g. `rsync -rt ~/Projects/haddolib/data/covers/ /Volumes/docker/haddolib/covers/`. During big copies, no Finder window may be open on the destination folder.
- `haddoapp/`, with three empty folders `covers`, `photos` and `synopses` in it. The container shows the `haddolib` folders there, and it cannot create these folders itself, because it may only read `haddoapp/`.
- `haddoapp-nginx/`, with a copy of `nas/default.conf` from this repo, e.g. `cp nas/default.conf /Volumes/docker/haddoapp-nginx/`. It makes nginx send `Cache-Control: no-cache` for `index.html`, `books.json` and the synopses, so the iPhone asks the NAS each time whether they changed and picks up a deploy. nginx reads it when the container starts: after changing it, restart the container.
- In Container Manager, a container from the image `nginx`:
  - name `haddoapp`, automatic restart on
  - port 8080 on the NAS -> port 80 in the container
  - five mounts, all read-only ("Schreibgeschützt"):

| NAS folder                 | Path in the container            |
| -------------------------- | -------------------------------- |
| `docker/haddoapp`          | `/usr/share/nginx/html`          |
| `docker/haddolib/covers`   | `/usr/share/nginx/html/covers`   |
| `docker/haddolib/photos`   | `/usr/share/nginx/html/photos`   |
| `docker/haddolib/synopses` | `/usr/share/nginx/html/synopses` |
| `docker/haddoapp-nginx`    | `/etc/nginx/conf.d`              |

A container's settings cannot be changed later. To change them, delete the container and create it again; nothing is lost, because the files live in the NAS folders.

Updating the data:

1. With Excel closed, copy the live `haddolib` database to `data/haddolib-copy.db`.
2. `make export` writes `public/books.json`. A book gets a `synopsis_file` if `public/synopses` holds a non-empty `<isbn13>.txt` for it.
3. If the database structure changed: `make schema` refreshes `docs/schema.sql`.
4. With `docker` open in the Finder: `make deploy` builds the app and copies it with `books.json` to the NAS (`NAS_APP=...` for another folder). If haddolib has new covers, photos or synopses, copy them to the NAS first with `rsync -rt`, as in the first-time setup. Then swipe haddoapp away in the iPhone's app switcher and open it again; in Safari, pull the page down instead. Without the swipe, iOS often just brings back the paused app with the old page.

Day to day:

- `make dev`: the app on the Mac at `http://localhost:3000`
- `make test`: all tests once
- `make build`: build the app into `dist/`, without `public/`: no `books.json`, no covers.
- `make deploy`: build, copy to the NAS, check every file
- `make patch`: apply the patches from a session
- `make commit-hash`, `make filesdump`: start of a session with an LLM
- `make help`: all targets
