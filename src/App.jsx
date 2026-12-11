import { useEffect, useRef, useState } from 'react'
import './App.css'
import { formatLocation } from './format.js'
import { matchesFilter } from './filter.js'
import BookPage from './BookPage.jsx'
import TagSheet from './TagSheet.jsx'
import LocationSheet from './LocationSheet.jsx'
import { countTags, sameTags, withNewTags } from './tagSheet.js'
import {
  keepKnownLocations,
  locationTree,
  matchesLocation,
  toggleRoom,
  toggleSpace,
} from './locationFilter.js'
import { loadLastView, saveLastView, scrollToTopLeftBook, topLeftBook } from './lastView.js'
import { saveBookTags } from './saveTags.js'

// Everything the app shows comes from server.py (api/books), a relative address:
// on the NAS, nginx passes it on to server.py on the NAS; on the Mac, Vite (make dev) passes
// it on to server.py on the Mac, which make serve in haddolib runs (vite.config.js). The one
// thing the app writes back is a book's tags, from the tag sheet (saveTags.js).
const BOOKS_URL = 'api/books'

// The books as a promise. cache: 'no-cache' makes the browser ask the server whether the
// books have changed (cheap when they have not). Without it, nginx's plain Last-Modified and
// ETag headers let Safari reuse a stored copy, and the home-screen app kept showing old data
// after a deploy. If loading fails, the error's message is the one the page shows: with the
// error code if one came (e.g. 502 from nginx), without one if no server answered at all.
function fetchBooks() {
  return fetch(BOOKS_URL, { cache: 'no-cache' }).then(
    (response) => {
      if (!response.ok) throw new Error(`Bücher konnten nicht geladen werden (${response.status})`)
      return response.json()
    },
    () => {
      throw new Error('Bücher konnten nicht geladen werden')
    }
  )
}

export default function App() {
  // null = not loaded yet; afterwards the list of books
  const [books, setBooks] = useState(null)
  const [error, setError] = useState(null)
  // What the user types into the filter field; empty = show every book.
  // Starts with the last view (lastView.js), so the app opens with the filters it had.
  const [filterText, setFilterText] = useState(() => loadLastView().filterText)
  // The location sheet: whether it is up, and the location keys of the ticked spaces;
  // nothing ticked = no location filter (locationFilter.js). The ticks start with the last view.
  const [locationSheetOpen, setLocationSheetOpen] = useState(false)
  const [tickedLocations, setTickedLocations] = useState(() => loadLastView().tickedLocations)
  // The book_id of the book whose book page is open, after a tap on it in the grid;
  // null = no book page open. The id, not the book: after a reload, the book page
  // then shows the book from the new list.
  const [selectedBookId, setSelectedBookId] = useState(null)
  // The tag sheet: whether it is up, the book's tags when it opened, and the tags ticked right now
  const [tagSheetOpen, setTagSheetOpen] = useState(false)
  const [tagsBefore, setTagsBefore] = useState([])
  const [tickedTags, setTickedTags] = useState([])
  // Saving the tags: true while waiting for the server, and the message if it failed
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(null)
  // True once the app has scrolled back to the last view's top left book. Until then the
  // scroll position is not saved: the page is still at the top, and saving would overwrite
  // the position it is about to go back to.
  const scrollRestored = useRef(false)

  // Load the books when the page opens, and again each time the app comes back to
  // the front (visibilitychange): an app started from the home screen has no
  // pull-down to reload, and this way it shows what the database holds now.
  useEffect(() => {
    function loadBooks() {
      fetchBooks()
        .then((loadedBooks) => {
          setBooks(loadedBooks)
          setError(null)
          // A remembered tick whose space has no books any more would keep the grid empty
          setTickedLocations((ticked) => keepKnownLocations(ticked, locationTree(loadedBooks)))
        })
        .catch((err) => setError(err.message))
    }
    function loadWhenVisible() {
      if (document.visibilityState === 'visible') loadBooks()
    }
    loadBooks()
    document.addEventListener('visibilitychange', loadWhenVisible)
    return () => document.removeEventListener('visibilitychange', loadWhenVisible)
  }, [])

  // Once, when the books are first drawn: scroll back to the last view's top left book, at the
  // same distance from the top of the screen. Not after a reload when the app comes back to
  // the front: then iOS has kept the page and its position. Before the effect below, so that
  // the scroll position it saves is the one this sets.
  useEffect(() => {
    if (books === null || scrollRestored.current) return
    scrollRestored.current = true
    scrollToTopLeftBook(loadLastView())
  }, [books])

  // Save the last view on every change of the filters, so it is there when iOS has
  // unloaded the app in the background. The grid has changed with them, so the top left
  // book too.
  useEffect(() => {
    saveLastView({ filterText, tickedLocations })
    if (scrollRestored.current) saveLastView(topLeftBook())
  }, [filterText, tickedLocations])

  // Save the scroll position 0.3 s after scrolling stops, and when the app goes to the
  // background, so a swipe-away right after scrolling is caught too.
  useEffect(() => {
    let timer = null
    function saveScrollPosition() {
      if (scrollRestored.current) saveLastView(topLeftBook())
    }
    function saveAfterScrolling() {
      clearTimeout(timer)
      timer = setTimeout(saveScrollPosition, 300)
    }
    function saveWhenHidden() {
      if (document.visibilityState === 'hidden') saveScrollPosition()
    }
    window.addEventListener('scroll', saveAfterScrolling, { passive: true })
    document.addEventListener('visibilitychange', saveWhenHidden)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', saveAfterScrolling)
      document.removeEventListener('visibilitychange', saveWhenHidden)
    }
  }, [])

  // A failed reload (e.g. the NAS not reachable) keeps the books already shown;
  // the error only replaces the page while there are no books yet.
  if (!books) {
    if (error)
      return (
        <p className="load-error" role="alert">
          {error}
        </p>
      )
    return <p className="message">Lade Bücher...</p>
  }

  // The open book, looked up in the current list; null if a reload no longer has it
  const selectedBook =
    selectedBookId === null ? null : (books.find((book) => book.book_id === selectedBookId) ?? null)

  // Filtered again on every keystroke; for a few thousand books that is fast enough.
  // book_id stays the key, so React keeps the covers it has already drawn.
  // A book stays if it passes both the filter field and the location filter.
  const matchingBooks = books.filter(
    (book) => matchesFilter(book, filterText) && matchesLocation(book, tickedLocations)
  )
  // While filtering, the heading shows how many of all books match: "12 von 340"
  const filtering = filterText.trim() !== '' || tickedLocations.length > 0
  const countText = filtering ? `${matchingBooks.length} von ${books.length}` : books.length

  // The rooms and spaces for the location sheet, with their counts; built again on every
  // render, from all books, as the tag counts below.
  const tree = locationTree(books)

  // All tags with their counts, plus new tags created in the tag sheet; counted again on every
  // render, fast enough too.
  const tagCounts = withNewTags(countTags(books), tickedTags)

  // Opening the tag sheet starts the ticks from the book's tags.
  function openTagSheet() {
    setTagsBefore(selectedBook.tags)
    setTickedTags(selectedBook.tags)
    setSaveError(null)
    setTagSheetOpen(true)
  }

  function closeTagSheet() {
    setSaveError(null)
    setTagSheetOpen(false)
  }

  // "Fertig": saves the ticks if they changed, then closes the tag sheet. Returns true if the
  // tag sheet closed. If saving fails, it stays open with the ticks and a message; on 409 the
  // ticks start again from the book's tags as the server now has them.
  async function saveTagSheet() {
    if (sameTags(tickedTags, tagsBefore)) {
      closeTagSheet()
      return true
    }
    const book = selectedBook
    setSaving(true)
    setSaveError(null)
    try {
      const storedTags = await saveBookTags(book, tagsBefore, tickedTags)
      // The book page and the counts show the new tags at once, without reloading all books.
      setBooks((current) =>
        current.map((other) =>
          other.book_id === book.book_id ? { ...other, tags: storedTags } : other
        )
      )
      closeTagSheet()
      return true
    } catch (error) {
      if (error.kind === 'changed') {
        try {
          const loadedBooks = await fetchBooks()
          setBooks(loadedBooks)
          const currentTags =
            loadedBooks.find((other) => other.book_id === book.book_id)?.tags ?? []
          setTagsBefore(currentTags)
          setTickedTags(currentTags)
        } catch {
          // Reloading failed too: the message below still says what happened.
        }
      }
      setSaveError(error.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  function toggleTag(tag) {
    setTickedTags((ticked) =>
      ticked.includes(tag) ? ticked.filter((other) => other !== tag) : [...ticked, tag]
    )
  }

  return (
    <main>
      <h1>Unsere Bücher ({countText})</h1>
      {/* Part of the page, not fixed: it scrolls away with the heading.
          autoCapitalize and autoCorrect off, so iOS leaves typed words like "physik" alone.
          The "Ort" button next to it opens the location sheet. */}
      <div className="filter-bar">
        <div className="filter-wrapper">
          <input
            className="filter-field"
            type="search"
            placeholder="Titel, Autor, Tag"
            value={filterText}
            onChange={(event) => setFilterText(event.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          {filterText !== '' && (
            // Safari on the iPhone shows no x of its own. preventDefault on pointerdown leaves
            // the keyboard as it was: up if it was up, down if it was down.
            <button
              type="button"
              className="filter-clear"
              aria-label="Filter leeren"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setFilterText('')}
            >
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M3 3l4 4M7 3l-4 4" />
              </svg>
            </button>
          )}
        </div>
        {/* "Ort (3)": three spaces ticked. Highlighted while the location filter is on. */}
        <button
          type="button"
          className={'location-button' + (tickedLocations.length > 0 ? ' location-button-on' : '')}
          onClick={() => setLocationSheetOpen(true)}
        >
          {tickedLocations.length === 0 ? 'Ort' : `Ort (${tickedLocations.length})`}
        </button>
      </div>
      <ul className="shelf">
        {matchingBooks.map((book) => (
          // data-book-id: how lastView.js finds the top left book and scrolls back to it
          <li
            key={book.book_id}
            className="book"
            data-book-id={book.book_id}
            onClick={() => setSelectedBookId(book.book_id)}
          >
            {book.cover_file ? (
              // encodeURI turns the spaces in photo file names into %20.
              // loading="lazy": the browser only fetches covers near the screen.
              <img
                className="cover"
                src={encodeURI(book.cover_file)}
                alt={book.title ?? ''}
                loading="lazy"
              />
            ) : (
              <div className="cover no-cover" />
            )}
            <p className="title">{book.title}</p>
            {/* The location on a line of its own, then the tags. No ISBN: it is on the book page. */}
            <p className="location">{formatLocation(book)}</p>
            {book.tags.length > 0 && <p className="tags">{book.tags.join(', ')}</p>}
          </li>
        ))}
      </ul>
      {/* Drawn over the grid; the grid stays underneath, so closing returns to the same place */}
      {selectedBook && (
        <BookPage
          book={selectedBook}
          onClose={() => setSelectedBookId(null)}
          onEditTags={openTagSheet}
        />
      )}
      {/* Always drawn, so it keeps its scroll position; only up while a book page is open */}
      <TagSheet
        open={tagSheetOpen && selectedBook !== null}
        book={selectedBook}
        tagCounts={tagCounts}
        tickedTags={tickedTags}
        changed={!sameTags(tickedTags, tagsBefore)}
        saving={saving}
        saveError={saveError}
        onToggleTag={toggleTag}
        onCancel={closeTagSheet}
        onDone={saveTagSheet}
      />
      {/* Always drawn, so it keeps its scroll position; up while the user picks locations */}
      <LocationSheet
        open={locationSheetOpen}
        tree={tree}
        tickedLocations={tickedLocations}
        onToggleRoom={(room) => setTickedLocations((ticked) => toggleRoom(room, ticked))}
        onToggleSpace={(key) => setTickedLocations((ticked) => toggleSpace(key, ticked))}
        onReset={() => setTickedLocations([])}
        onDone={() => setLocationSheetOpen(false)}
      />
    </main>
  )
}
