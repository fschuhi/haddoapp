import { useEffect, useState } from 'react'
import './App.css'
import { formatLocation } from './format.js'
import { matchesFilter } from './filter.js'
import BookPage from './BookPage.jsx'

// The app is read-only: everything it shows comes from books.json, which
// `make export` writes into public/, next to the covers/ and photos/ folders.
// The address is relative, so the app finds it next to index.html wherever
// it is served from (Mac or NAS).
const BOOKS_URL = 'books.json'

export default function App() {
  // null = not loaded yet; afterwards the list of books from books.json
  const [books, setBooks] = useState(null)
  const [error, setError] = useState(null)
  // What the user types into the filter field; empty = show every book
  const [filterText, setFilterText] = useState('')
  // The book whose book page is open, after a tap on it in the grid; null = no book page open
  const [selectedBook, setSelectedBook] = useState(null)

  // Load books.json once, when the page opens. Loading it at runtime (instead
  // of building it into the app) means an update is just a new books.json.
  // cache: 'no-cache' makes the browser ask the server whether books.json has
  // changed (cheap when it has not). Without it, nginx's plain Last-Modified and
  // ETag headers let Safari reuse a stored copy, and the home-screen app kept
  // showing old data after a deploy.
  useEffect(() => {
    fetch(BOOKS_URL, { cache: 'no-cache' })
      .then((response) => {
        if (!response.ok) throw new Error(`${BOOKS_URL}: ${response.status}`)
        return response.json()
      })
      .then(setBooks)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p className="message">Bücher konnten nicht geladen werden ({error})</p>
  if (!books) return <p className="message">Lade Bücher...</p>

  // Filtered again on every keystroke; for a few thousand books that is fast enough.
  // book_id stays the key, so React keeps the covers it has already drawn.
  const matchingBooks = books.filter((book) => matchesFilter(book, filterText))
  // While filtering, the heading shows how many of all books match: "12 von 340"
  const countText =
    filterText.trim() === '' ? books.length : `${matchingBooks.length} von ${books.length}`

  return (
    <main>
      <h1>Unsere Bücher ({countText})</h1>
      {/* Part of the page, not fixed: it scrolls away with the heading.
          autoCapitalize and autoCorrect off, so iOS leaves typed words like "physik" alone. */}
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
      <ul className="shelf">
        {matchingBooks.map((book) => (
          <li key={book.book_id} className="book" onClick={() => setSelectedBook(book)}>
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
            {/* As in the Excel bookshelf sheet: ISBN (if known) and location, then tags */}
            <p className="details">
              {book.isbn13 && <span className="isbn">{book.isbn13}</span>}
              <span className="location">{formatLocation(book)}</span>
            </p>
            {book.tags.length > 0 && <p className="tags">{book.tags.join(', ')}</p>}
          </li>
        ))}
      </ul>
      {/* Drawn over the grid; the grid stays underneath, so closing returns to the same place */}
      {selectedBook && <BookPage book={selectedBook} onClose={() => setSelectedBook(null)} />}
    </main>
  )
}
