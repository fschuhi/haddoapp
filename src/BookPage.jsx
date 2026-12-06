import { Fragment, useEffect, useRef, useState } from 'react'
import { isSwipeRight } from './swipe.js'
import { bookPageRows } from './bookPageRows.js'
import { synopsisHtml } from './format.js'

// The book page: one book over the whole screen, above the grid. The cover at the top,
// then the rows (see bookPageRows.js), the synopsis if the book has one, then the close button.
// App draws it while a book is selected and gives it three props:
// - book: the tapped book, an object from books.json
// - onClose: called by the close button or a swipe to the right; App then removes the book page
// - onEditTags: called by the "Tags bearbeiten" button; App then opens the tag sheet
export default function BookPage({ book, onClose, onEditTags }) {
  // Where the finger touched the screen, as { x, y }; null = no one-finger touch going on.
  // A ref, not state: remembering the point must not redraw the book page.
  const swipeStart = useRef(null)

  // The text of the synopsis, loaded from book.synopsis_file when the book page opens;
  // null while loading, and when the book has none or loading fails (then nothing shows).
  // App removes the book page on closing, so each book starts with null again.
  const [synopsis, setSynopsis] = useState(null)
  useEffect(() => {
    if (!book.synopsis_file) return
    fetch(book.synopsis_file)
      .then((response) => (response.ok ? response.text() : null))
      .then(setSynopsis)
      .catch(() => setSynopsis(null))
  }, [book.synopsis_file])

  function handleTouchStart(event) {
    // Only one finger can swipe. With two fingers (pinch-zooming into the cover) nothing closes.
    if (event.touches.length === 1) {
      const touch = event.touches[0]
      swipeStart.current = { x: touch.clientX, y: touch.clientY }
    } else {
      swipeStart.current = null
    }
  }

  function handleTouchEnd(event) {
    if (swipeStart.current === null) return
    const touch = event.changedTouches[0]
    const end = { x: touch.clientX, y: touch.clientY }
    if (isSwipeRight(swipeStart.current, end)) onClose()
    swipeStart.current = null
  }

  return (
    <div className="book-page" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      {book.cover_file ? (
        // No loading="lazy" here: this one cover should load right away.
        <img className="book-page-cover" src={encodeURI(book.cover_file)} alt={book.title ?? ''} />
      ) : (
        <div className="book-page-cover book-page-no-cover" />
      )}
      {/* A description list: dt holds the caption, dd the value.
          Fragment groups each pair without adding an element, so dt and dd stay
          direct children of the dl, as its two-column grid needs. */}
      <dl className="book-page-rows">
        {bookPageRows(book).map((row) => (
          <Fragment key={row.caption}>
            <dt>{row.caption}</dt>
            <dd className={row.warning ? 'book-page-warning' : undefined}>{row.value}</dd>
          </Fragment>
        ))}
      </dl>
      {/* Right below the rows, so a long synopsis never pushes it down */}
      <button type="button" className="book-page-edit-tags" onClick={onEditTags}>
        Tags bearbeiten
      </button>
      {synopsis && (
        <section className="book-page-synopsis">
          <h2>Beschreibung</h2>
          {/* dangerouslySetInnerHTML is React's way to put an HTML string into the page.
              "Dangerous" because such a string could hold scripts; the synopses from
              ISBNdb hold only a few simple tags (see synopsisHtml in format.js). */}
          <div dangerouslySetInnerHTML={{ __html: synopsisHtml(synopsis) }} />
        </section>
      )}
      <button type="button" className="book-page-close" onClick={onClose}>
        Schließen
      </button>
    </div>
  )
}
