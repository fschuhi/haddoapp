import { describe, expect, test } from 'vitest'
import { BOOKS_API_URL, BOOKS_FILE_URL, booksUrl } from './booksUrl.js'

describe('booksUrl', () => {
  test('without ?from=file: the server', () => {
    expect(booksUrl('')).toBe(BOOKS_API_URL)
    expect(booksUrl('?from=api')).toBe(BOOKS_API_URL)
  })

  test('with ?from=file: books.json, also next to other parameters', () => {
    expect(booksUrl('?from=file')).toBe(BOOKS_FILE_URL)
    expect(booksUrl('?x=1&from=file')).toBe(BOOKS_FILE_URL)
  })
})
