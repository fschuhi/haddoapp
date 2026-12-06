import { Fragment, useEffect, useRef, useState } from 'react'
import {
  compareTags,
  headingLetter,
  matchesTagSearch,
  newTagRow,
  sortTagCounts,
} from './tagSheet.js'

// The letters of the A-Z strip; '#' stands for the hash tags.
const STRIP_LETTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']

// The tag sheet: slides up over the book page to tick and untick the book's tags.
// App draws it all the time, below the bottom edge while closed, so it keeps its scroll position
// from one book to the next. App holds the ticks; the tag sheet holds only how it shows them
// (search text, sort order, the questions it asks).
// - open: true while the tag sheet is up
// - book: the book on the book page (for its title)
// - tagCounts: all tags with their counts, in any order (tagSheet.js)
// - tickedTags: the tags ticked right now
// - changed: true if the ticks differ from the book's tags
// - saving: true while "Fertig" waits for the server
// - saveError: why saving failed, shown below the top bar; null = nothing to say
// - onToggleTag(tag): a tap on a row or a token, or a new tag created
// - onCancel: "Abbrechen"
// - onDone: "Fertig"; returns a promise of true if the tag sheet closed (saved, or no change)
export default function TagSheet({
  open,
  book,
  tagCounts,
  tickedTags,
  changed,
  saving,
  saveError,
  onToggleTag,
  onCancel,
  onDone,
}) {
  const [searchText, setSearchText] = useState('')
  // 'name' (A-Z) or 'count' (Anzahl)
  const [sortOrder, setSortOrder] = useState('name')
  // The new tag waiting for its second tap; null = none
  const [pendingNewTag, setPendingNewTag] = useState(null)
  // True while "Abbrechen" asks whether to throw the changes away
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  // The letter under the finger on the A-Z strip, shown large; null = no finger on it
  const [stripLetter, setStripLetter] = useState(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)
  // Where the list was before the search text was typed: emptying the search returns there
  const scrollBeforeSearch = useRef(0)

  // With the keyboard up, iOS shrinks only the visible part of the page. The tag sheet takes
  // that height (--visible-height in App.css), so the list ends above the keyboard.
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    function fit() {
      document.documentElement.style.setProperty('--visible-height', `${viewport.height}px`)
    }
    fit()
    viewport.addEventListener('resize', fit)
    viewport.addEventListener('scroll', fit)
    return () => {
      viewport.removeEventListener('resize', fit)
      viewport.removeEventListener('scroll', fit)
    }
  }, [])

  const searching = searchText.trim() !== ''
  const shownTags = sortTagCounts(tagCounts, sortOrder).filter(({ tag }) =>
    matchesTagSearch(tag, searchText)
  )
  const withHeadings = sortOrder === 'name' && !searching
  const newTag = newTagRow(
    searchText,
    tagCounts.map(({ tag }) => tag)
  )

  function changeSearchText(text) {
    const list = listRef.current
    if (!searching && text.trim() !== '') scrollBeforeSearch.current = list.scrollTop
    setSearchText(text)
    setPendingNewTag(null)
    // After React has drawn the new list: the top of the matches, or back to where we were
    requestAnimationFrame(() => {
      list.scrollTop = text.trim() === '' ? scrollBeforeSearch.current : 0
    })
  }

  function changeSortOrder(order) {
    setSortOrder(order)
    listRef.current.scrollTop = 0
  }

  // Once the tag sheet closes, the search is emptied, so the next book starts with the whole list.
  function emptySearch() {
    if (searchText !== '') changeSearchText('')
  }

  function cancel() {
    setConfirmingCancel(false)
    searchRef.current.blur()
    emptySearch()
    onCancel()
  }

  function handleCancel() {
    if (!changed) return cancel()
    searchRef.current.blur()
    setConfirmingCancel(true)
  }

  // If saving fails, the tag sheet stays open with its search, ticks and the message.
  async function handleDone() {
    searchRef.current.blur()
    if (await onDone()) emptySearch()
  }

  // A new tag takes two taps, so that a typo does not become a tag by accident.
  function handleNewTag() {
    if (newTag.hasComma) return
    if (pendingNewTag !== newTag.tag) return setPendingNewTag(newTag.tag)
    onToggleTag(newTag.tag)
    changeSearchText('')
  }

  // The A-Z strip: the letter under the finger, and the list jumps to its heading (or the
  // next heading, for a letter without tags).
  function jumpToLetter(clientY, strip) {
    const letters = strip.children
    const top = letters[0].getBoundingClientRect().top
    const bottom = letters[letters.length - 1].getBoundingClientRect().bottom
    const step = (bottom - top) / STRIP_LETTERS.length
    const index = Math.min(
      STRIP_LETTERS.length - 1,
      Math.max(0, Math.floor((clientY - top) / step))
    )
    setStripLetter(STRIP_LETTERS[index])
    const list = listRef.current
    const heading = [...list.querySelectorAll('.tag-sheet-heading')].find(
      (element) => STRIP_LETTERS.indexOf(element.dataset.letter) >= index
    )
    // Not heading.offsetTop: a heading pinned at the top reports the pinned position.
    // The row below it is never pinned.
    if (heading) list.scrollTop = heading.nextElementSibling.offsetTop - heading.offsetHeight
  }

  const openClass = open ? ' tag-sheet-open' : ''
  return (
    <>
      <div className={'tag-sheet-backdrop' + openClass} />
      {/* inert: while closed, its buttons cannot be reached, e.g. by VoiceOver */}
      <section className={'tag-sheet' + openClass} inert={!open} aria-label="Tags bearbeiten">
        <div className="tag-sheet-bar">
          <button type="button" onClick={handleCancel}>
            Abbrechen
          </button>
          <h2>Tags</h2>
          {/* disabled while saving, so a second tap cannot send the tags twice */}
          <button type="button" className="tag-sheet-done" onClick={handleDone} disabled={saving}>
            {saving ? 'Speichert...' : 'Fertig'}
          </button>
        </div>
        <p className="tag-sheet-title">{book?.title}</p>
        {saveError && (
          <p className="tag-sheet-error" role="alert">
            {saveError}
          </p>
        )}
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
        <div className="tag-sheet-search">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5.2" />
            <path d="M11 11l3.6 3.6" />
          </svg>
          {/* 16px, autoCapitalize and autoCorrect off: as the grid's filter field */}
          <input
            ref={searchRef}
            type="search"
            placeholder="Tag suchen"
            aria-label="Tag suchen"
            value={searchText}
            onChange={(event) => changeSearchText(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && event.target.blur()}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
          />
          {searchText !== '' && (
            // preventDefault on pointerdown keeps the focus in the field: the keyboard stays up
            <button
              type="button"
              className="tag-sheet-clear"
              aria-label="Suche leeren"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => changeSearchText('')}
            >
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M3 3l4 4M7 3l-4 4" />
              </svg>
            </button>
          )}
        </div>
        <div className="tag-sheet-switch">
          {[
            ['name', 'A-Z'],
            ['count', 'Anzahl'],
          ].map(([order, label]) => (
            <button
              key={order}
              type="button"
              className={sortOrder === order ? 'tag-sheet-switch-on' : undefined}
              aria-pressed={sortOrder === order}
              onClick={() => changeSortOrder(order)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="tag-sheet-list-area">
          <div
            ref={listRef}
            className={'tag-sheet-list' + (withHeadings ? ' tag-sheet-list-with-strip' : '')}
          >
            {shownTags.map(({ tag, count }, index) => {
              const letter = headingLetter(tag)
              const startsLetter =
                withHeadings && (index === 0 || headingLetter(shownTags[index - 1].tag) !== letter)
              const ticked = tickedTags.includes(tag)
              return (
                <Fragment key={tag}>
                  {startsLetter && (
                    <div className="tag-sheet-heading" data-letter={letter}>
                      {letter}
                    </div>
                  )}
                  <button
                    type="button"
                    className={'tag-sheet-row' + (ticked ? ' tag-sheet-row-ticked' : '')}
                    onClick={() => onToggleTag(tag)}
                    aria-pressed={ticked}
                  >
                    <span className="tag-sheet-row-tag">{tag}</span>
                    <span className="tag-sheet-row-count">{count === 0 ? 'neu' : count}</span>
                    <span className="tag-sheet-tick" />
                  </button>
                </Fragment>
              )
            })}
            {newTag && (
              <button
                type="button"
                className={
                  'tag-sheet-new' + (pendingNewTag === newTag.tag ? ' tag-sheet-new-confirm' : '')
                }
                onClick={handleNewTag}
              >
                {newTag.hasComma
                  ? 'Ein Tag darf kein Komma enthalten'
                  : `+ ${pendingNewTag === newTag.tag ? 'Nochmal tippen zum Anlegen' : 'Neuer Tag'}: "${newTag.tag}"`}
              </button>
            )}
          </div>
          {withHeadings && (
            // Pointer capture: the strip keeps getting the finger's moves even when it slides off
            <div
              className="tag-sheet-strip"
              aria-hidden="true"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId)
                jumpToLetter(event.clientY, event.currentTarget)
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId))
                  jumpToLetter(event.clientY, event.currentTarget)
              }}
              onPointerUp={() => setStripLetter(null)}
              onPointerCancel={() => setStripLetter(null)}
            >
              {STRIP_LETTERS.map((letter) => (
                <span key={letter}>{letter}</span>
              ))}
            </div>
          )}
          {stripLetter && <div className="tag-sheet-strip-letter">{stripLetter}</div>}
        </div>
        {confirmingCancel && (
          <div className="tag-sheet-confirm">
            <div className="tag-sheet-confirm-group">
              <p>Deine Änderungen an den Tags gehen verloren.</p>
              <button type="button" className="tag-sheet-confirm-discard" onClick={cancel}>
                Änderungen verwerfen
              </button>
            </div>
            <button
              type="button"
              className="tag-sheet-confirm-keep"
              onClick={() => setConfirmingCancel(false)}
            >
              Weiter bearbeiten
            </button>
          </div>
        )}
      </section>
    </>
  )
}
