import { compareTags } from './tagSheet.js'

// The tag sheet: slides up over the book page to tick and untick the book's tags.
// App draws it all the time, below the bottom edge while closed, so it keeps its scroll position
// from one book to the next. It holds nothing itself: App passes in what to show.
// - open: true while the tag sheet is up
// - book: the book on the book page (for its title)
// - tagCounts: all tags with their counts, already sorted (tagSheet.js)
// - tickedTags: the tags ticked right now
// - onToggleTag(tag): a tap on a row or a token
// - onClose: "Abbrechen" or "Fertig"
export default function TagSheet({ open, book, tagCounts, tickedTags, onToggleTag, onClose }) {
  const openClass = open ? ' tag-sheet-open' : ''
  return (
    <>
      <div className={'tag-sheet-backdrop' + openClass} />
      {/* inert: while closed, its buttons cannot be reached, e.g. by VoiceOver */}
      <section className={'tag-sheet' + openClass} inert={!open} aria-label="Tags bearbeiten">
        <div className="tag-sheet-bar">
          <button type="button" onClick={onClose}>
            Abbrechen
          </button>
          <h2>Tags</h2>
          <button type="button" className="tag-sheet-done" onClick={onClose}>
            Fertig
          </button>
        </div>
        <p className="tag-sheet-title">{book?.title}</p>
        <div className="tag-sheet-tokens">
          {tickedTags.length === 0 ? (
            <span className="tag-sheet-no-tokens">Noch keine Tags</span>
          ) : (
            [...tickedTags].sort(compareTags).map((tag) => (
              <button
                key={tag}
                type="button"
                className="tag-sheet-token"
                onClick={() => onToggleTag(tag)}
                aria-label={`${tag} entfernen`}
              >
                {tag}
                <svg viewBox="0 0 10 10" aria-hidden="true">
                  <path d="M2 2l6 6M8 2l-6 6" />
                </svg>
              </button>
            ))
          )}
        </div>
        <div className="tag-sheet-list">
          {tagCounts.map(({ tag, count }) => {
            const ticked = tickedTags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                className={'tag-sheet-row' + (ticked ? ' tag-sheet-row-ticked' : '')}
                onClick={() => onToggleTag(tag)}
                aria-pressed={ticked}
              >
                <span className="tag-sheet-row-tag">{tag}</span>
                <span className="tag-sheet-row-count">{count}</span>
                <span className="tag-sheet-tick" />
              </button>
            )
          })}
        </div>
      </section>
    </>
  )
}
