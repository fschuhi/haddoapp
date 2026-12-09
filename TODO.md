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
- **Connect `docker` from `make deploy`.** macOS drops the SMB connection to the NAS after a while (sleep, a network change), and `make deploy` then stops with "NAS not connected". Let the target connect the share itself when `/Volumes/docker` is missing: `osascript -e 'mount volume "smb://192.168.178.137/docker"'` uses the password from the Keychain and waits until the share is there. The same for `make deploy-server` in `haddolib`.

## Book details

- The order of the rows on the book page, and where the synopsis goes (now below all rows): to be decided while using the app.
- A free-text field per book, for both of us: anything worth knowing about the book. First from the Excel workbench to the app, later also from the app back to the database. Whether this is `book_note` (on the book page as "Notiz" since 2026-11-29) or a new field, and the architecture: _Needs investigation_

## Display

- **Long tags in the grid.** A long tag of one word, e.g. "Organisationspsychologie", runs past its narrow column into the next one. Break such tags sensibly: hyphenation (`hyphens: auto`, which works because `index.html` says `lang="de"`), with `overflow-wrap: anywhere` as the fallback. _Needs investigation_: whether Safari hyphenates German tags well enough.
- A cover file missing on disk shows the browser's broken-image icon. How many are missing, and should the empty frame show instead? _Needs investigation_

## Tagging from the phone (roadmap step 5)

- ~~**Only `api/books`.**~~ -- done 2026-12-09: `books.json`, `?from=file` and `src/booksUrl.js` are gone, and `make deploy` no longer copies a `books.json`. `make export-books` is gone from `haddolib` too.
- ~~**Names as in `GLOSSARY.md`.**~~ -- done 2026-12-09: the README, `GOALS.md`, the comments and `make help` say `server.py` on the NAS or on the Mac, `haddolib.db` in the VM or on the NAS, `haddolib-copy.db` and `tag_log.db`.
- **Last used tags on top.** After Christmas.

## Easier to use (roadmap step 6)

- **Location filter.** Narrow the shelves down by location, next to the filter field for title, authors and tags. It starts with the room (the Wohnzimmer is the second room, with the books on its Tisch scanned on 2026-11-29 and waiting for their import into `haddolib`), and should also reach space and bin, perhaps as collapsible ticks. _Needs investigation_: how to show room, space and bin on a phone without taking the screen from the covers.
- **A clear button in the filter field.** The grid's filter field "Titel, Autor, Tag" gets an x that empties it, like the search field "Tag suchen" in the tag sheet.
- **Remember the start position.** When the app opens, show the grid where the phone left it, instead of rack 01, box 01, position 1. Probably stored in the phone's browser, so my wife and I each get our own place without accounts. _Needs investigation_: what is remembered (the scroll position or the book last seen); whether it also applies when the app comes back to the front (it reloads then, and remembers an open book page); what happens when the books change in between.
