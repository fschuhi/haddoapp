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
- **"Wartung" instead of an empty list.** While the database in the VM is rebuilt, the empty database is pushed to the NAS on purpose: the phones show 0 books and cannot set tags. Show "Wartung" when the list from `server.py` is empty, so it is clear why. Small.
- A cover file missing on disk shows the browser's broken-image icon. How many are missing, and should the empty frame show instead? _Needs investigation_

## Tagging from the phone (roadmap step 5)

- **Last used tags on top.** After Christmas.

## Easier to use (roadmap step 6)

- ~~**Location filter.**~~ -- done 2026-12-11: the "Ort" button next to the filter field opens the location sheet, with every room and its spaces, always open, ticked as in Excel's filter (`src/locationFilter.js`, `src/LocationSheet.jsx`). Bins are left out on purpose.
- ~~**A clear button in the filter field.**~~ -- done 2026-12-11: an x in the field while it has text; Safari on the iPhone shows none of its own.
- ~~**Remember the start position.**~~ -- done 2026-12-11: each phone keeps its last view in `localStorage` (`src/lastView.js`): the filters, and the top left book with its distance from the top of the screen. The app opens there after iOS has unloaded it; when it only comes back to the front, iOS has kept the page.
