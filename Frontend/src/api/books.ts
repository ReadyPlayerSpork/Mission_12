import type { BooksPage } from '../types/book'

function apiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL as string | undefined
  if (fromEnv && fromEnv.trim() !== '') {
    return fromEnv.replace(/\/$/, '')
  }
  return 'http://localhost:5023'
}

export async function fetchBooksPage(params: {
  page: number
  pageSize: number
  titleSort: 'asc' | 'desc'
}): Promise<BooksPage> {
  const url = new URL(`${apiBaseUrl()}/Books`)
  url.searchParams.set('page', String(params.page))
  url.searchParams.set('pageSize', String(params.pageSize))
  url.searchParams.set('titleSort', params.titleSort)

  const res = await fetch(url.toString())
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed (${res.status})`)
  }
  return res.json() as Promise<BooksPage>
}
