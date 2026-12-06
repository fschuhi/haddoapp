import { afterEach, describe, expect, test, vi } from 'vitest'
import { BOOK_TAGS_URL, bookTagsRequest, saveBookTags } from './saveTags.js'

// Invented books only: this repo is public.
const withIsbn = { book_id: 1, isbn13: '9780000000017', cover_ref: 'x.jpg', tags: ['Krimi'] }
const withoutIsbn = { book_id: 2, isbn13: null, cover_ref: 'IMG_0001.jpg', tags: [] }

// Stands in for the server: fetch answers with this status and JSON body.
function serverAnswers(status, body) {
  const fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => (body === undefined ? Promise.reject(new Error('no JSON')) : Promise.resolve(body)),
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('bookTagsRequest', () => {
  test('a book with an ISBN is sent by its isbn13', () => {
    expect(bookTagsRequest(withIsbn, ['Krimi'], ['Krimi', 'Seefahrt'])).toEqual({
      isbn13: '9780000000017',
      tags_before: ['Krimi'],
      tags: ['Krimi', 'Seefahrt'],
    })
  })

  test('a book without an ISBN is sent by its cover_ref', () => {
    expect(bookTagsRequest(withoutIsbn, [], ['Seefahrt'])).toEqual({
      cover_ref: 'IMG_0001.jpg',
      tags_before: [],
      tags: ['Seefahrt'],
    })
  })
})

describe('saveBookTags', () => {
  test('sends a PUT and returns the tags as stored', async () => {
    const fetch = serverAnswers(200, { tags: ['Krimi', 'Seefahrt'] })
    await expect(saveBookTags(withIsbn, ['Krimi'], ['krimi', 'Seefahrt'])).resolves.toEqual([
      'Krimi',
      'Seefahrt',
    ])
    const [url, options] = fetch.mock.calls[0]
    expect(url).toBe(BOOK_TAGS_URL)
    expect(options.method).toBe('PUT')
    expect(JSON.parse(options.body)).toEqual(
      bookTagsRequest(withIsbn, ['Krimi'], ['krimi', 'Seefahrt'])
    )
  })

  test("no connection: kind 'offline'", async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Load failed')))
    await expect(saveBookTags(withIsbn, [], [])).rejects.toMatchObject({ kind: 'offline' })
  })

  test("409: kind 'changed'", async () => {
    serverAnswers(409, { detail: 'tags changed' })
    await expect(saveBookTags(withIsbn, [], [])).rejects.toMatchObject({ kind: 'changed' })
  })

  test("400: kind 'refused', with the server's reason", async () => {
    serverAnswers(400, { detail: "Tag name contains a comma: 'a, b'" })
    const error = await saveBookTags(withIsbn, [], ['a, b']).catch((caught) => caught)
    expect(error.kind).toBe('refused')
    expect(error.message).toContain('contains a comma')
  })

  test("an error page without JSON: kind 'refused', with the status", async () => {
    serverAnswers(502)
    const error = await saveBookTags(withIsbn, [], []).catch((caught) => caught)
    expect(error.kind).toBe('refused')
    expect(error.message).toContain('502')
  })
})
