import type { BooksPage } from '../types/book';

function apiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_URL as string | undefined;
  if (fromEnv && fromEnv.trim() !== '') {
    return fromEnv.replace(/\/$/, '');
  }
  return 'http://localhost:5023';
}

/** Builds /Books query; repeats `category` for each selected value (OR filter on the server). */
export async function fetchBooksPage(params: {
  page: number;
  pageSize: number;
  titleSort: 'asc' | 'desc';
  categories?: string[];
}): Promise<BooksPage> {
  const url = new URL(`${apiBaseUrl()}/Books`);
  url.searchParams.set('page', String(params.page));
  url.searchParams.set('pageSize', String(params.pageSize));
  url.searchParams.set('titleSort', params.titleSort);
  for (const c of params.categories ?? []) {
    const trimmed = c.trim();
    if (trimmed !== '') {
      // URLSearchParams encodes values; repeat key = OR filter on the API.
      url.searchParams.append('category', trimmed);
    }
  }

  const res = await fetch(url.toString());
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<BooksPage>;
}

/** Distinct category names for checkbox filters. */
export async function fetchBookCategories(): Promise<string[]> {
  const url = `${apiBaseUrl()}/Books/categories`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<string[]>;
}
