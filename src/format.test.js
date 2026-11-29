import { describe, expect, test } from 'vitest'
import { formatLocation, synopsisHtml } from './format.js'

describe('formatLocation', () => {
  test('keeps only the digits of rack and box', () => {
    const book = { space_label: 'rack 01', bin_label: 'box 01', position: 17 }
    expect(formatLocation(book)).toBe('01 / 01 (17)')
  })

  test('shows a whole-number position without decimals', () => {
    // books.json says 1.0; reading the JSON turns it into the number 1
    const book = JSON.parse('{"space_label": "rack 03", "bin_label": "box 12", "position": 1.0}')
    expect(formatLocation(book)).toBe('03 / 12 (1)')
  })

  test('shows "-" for a missing part', () => {
    expect(formatLocation({ space_label: 'rack 03', bin_label: null, position: 3 })).toBe(
      '03 / - (3)'
    )
    expect(formatLocation({ space_label: null, bin_label: null, position: null })).toBe('-')
  })

  test('a non-standard label: the bin if there is one, else the space, with the position', () => {
    const location = (space_label, bin_label, position) =>
      formatLocation({ space_label, bin_label, position })
    expect(location('rack 05', 'Schublade', 3)).toBe('Schublade (3)')
    expect(location('Schrank 1', 'Fach 1', 4)).toBe('Fach 1 (4)')
    expect(location('Tisch 1', null, 5)).toBe('Tisch 1 (5)')
    expect(location('Tisch', null, null)).toBe('Tisch')
  })
})

describe('synopsisHtml', () => {
  test('keeps the synopsis tags, shows any other "<", turns line breaks into <br>', () => {
    expect(synopsisHtml('<p>Ein <b>Buch</b><br>über Bücher</p>')).toBe(
      '<p>Ein <b>Buch</b><br>über Bücher</p>'
    )
    expect(synopsisHtml('Briefe an <Erika Mustermann>')).toBe('Briefe an &lt;Erika Mustermann>')
    expect(synopsisHtml('<<Titel>>')).toBe('&lt;&lt;Titel>>')
    expect(synopsisHtml('Erster Absatz.\nZweiter Absatz.\n')).toBe(
      'Erster Absatz.<br>Zweiter Absatz.'
    )
  })
})
