import { Fragment } from 'react'
import { roomTickState } from './locationFilter.js'

// The location sheet: slides up over the grid to tick the rooms and spaces whose books the grid
// shows. App draws it all the time, below the bottom edge while closed, so it keeps its scroll
// position. App holds the ticks; each tap changes the grid at once, and "Fertig" only closes the
// location sheet: nothing is saved, nothing goes to the server.
// - open: true while the location sheet is up
// - tree: the rooms with their spaces and counts (locationTree in locationFilter.js)
// - tickedLocations: the location keys of the ticked spaces
// - onToggleRoom(room): a tap on a room row, with the room's entry of tree
// - onToggleSpace(key): a tap on a space row, with the space's location key
// - onReset: "Zurücksetzen", unticks everything
// - onDone: "Fertig"
export default function LocationSheet({
  open,
  tree,
  tickedLocations,
  onToggleRoom,
  onToggleSpace,
  onReset,
  onDone,
}) {
  const openClass = open ? ' location-sheet-open' : ''
  return (
    <>
      <div className={'location-sheet-backdrop' + openClass} />
      {/* inert: while closed, its buttons cannot be reached, e.g. by VoiceOver */}
      <section className={'location-sheet' + openClass} inert={!open} aria-label="Ort wählen">
        <div className="location-sheet-bar">
          {/* disabled while nothing is ticked: there is nothing to reset */}
          <button type="button" onClick={onReset} disabled={tickedLocations.length === 0}>
            Zurücksetzen
          </button>
          <h2>Ort</h2>
          <button type="button" className="location-sheet-done" onClick={onDone}>
            Fertig
          </button>
        </div>
        {/* Always fully open: each room row, then its spaces, indented */}
        <div className="location-sheet-list">
          {tree.map((room) => {
            const state = roomTickState(room, tickedLocations)
            return (
              <Fragment key={room.room}>
                <button
                  type="button"
                  className="location-sheet-row location-sheet-room"
                  onClick={() => onToggleRoom(room)}
                  aria-pressed={state === 'some' ? 'mixed' : state === 'all'}
                >
                  <span className="location-sheet-label">{room.room}</span>
                  <span className="location-sheet-count">{room.count}</span>
                  <span className={tickClass(state)} />
                </button>
                {room.spaces.map((space) => {
                  const ticked = tickedLocations.includes(space.key)
                  return (
                    <button
                      key={space.key}
                      type="button"
                      className="location-sheet-row"
                      onClick={() => onToggleSpace(space.key)}
                      aria-pressed={ticked}
                    >
                      <span className="location-sheet-label">{space.space}</span>
                      <span className="location-sheet-count">{space.count}</span>
                      <span className={tickClass(ticked ? 'all' : 'none')} />
                    </button>
                  )
                })}
              </Fragment>
            )
          })}
        </div>
      </section>
    </>
  )
}

// The tick's classes for 'all' (check mark), 'some' (dash) or 'none' (empty circle)
function tickClass(state) {
  return 'location-sheet-tick' + (state === 'none' ? '' : ` location-sheet-tick-${state}`)
}
