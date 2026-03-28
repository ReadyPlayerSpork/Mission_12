/** Persists book-list UI state so "Continue shopping" can restore page and filters. */
export const BOOK_LIST_STATE_KEY = 'bookstore_book_list_state';

export interface BookListPersistedState {
  page: number;
  pageSize: number;
  titleSort: 'asc' | 'desc';
  selectedCategories: string[];
}

export function readBookListState(): BookListPersistedState {
  try {
    const raw = sessionStorage.getItem(BOOK_LIST_STATE_KEY);
    if (!raw) {
      return defaultBookListState();
    }
    const p = JSON.parse(raw) as Partial<BookListPersistedState>;
    return {
      page: typeof p.page === 'number' && p.page >= 1 ? p.page : 1,
      pageSize:
        typeof p.pageSize === 'number' && p.pageSize >= 1 ? p.pageSize : 5,
      titleSort: p.titleSort === 'desc' ? 'desc' : 'asc',
      selectedCategories: Array.isArray(p.selectedCategories)
        ? [...p.selectedCategories]
        : [],
    };
  } catch {
    return defaultBookListState();
  }
}

export function writeBookListState(state: BookListPersistedState): void {
  sessionStorage.setItem(BOOK_LIST_STATE_KEY, JSON.stringify(state));
}

function defaultBookListState(): BookListPersistedState {
  return {
    page: 1,
    pageSize: 5,
    titleSort: 'asc',
    selectedCategories: [],
  };
}
