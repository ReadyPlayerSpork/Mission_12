import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchBooksPage, fetchBookCategories } from '../api/books';
import type { Book } from '../types/book';
import { CategoryFilter } from '../components/CategoryFilter';
import { BookCatalogTable } from '../components/BookCatalogTable';
import { CartSummary } from '../components/CartSummary';
import { readBookListState, writeBookListState } from '../lib/bookListStorage';

/**
 * Catalog route: filter + pagination state lives here (lifted) and syncs to sessionStorage
 * so returning from the cart restores page and category selection.
 * On each mount (including after Continue shopping), we read sessionStorage once via useMemo.
 */
export function BookListPage() {
  const persisted = useMemo(() => readBookListState(), []);
  const [books, setBooks] = useState<Book[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(persisted.page);
  const [pageSize, setPageSize] = useState(persisted.pageSize);
  const [titleSort, setTitleSort] = useState<'asc' | 'desc'>(
    persisted.titleSort
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    persisted.selectedCategories
  );
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const list = await fetchBookCategories();
        if (!cancelled) {
          setCategories(list);
        }
      } catch {
        if (!cancelled) {
          setCategories([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBooksPage({
        page,
        pageSize,
        titleSort,
        categories: selectedCategories,
      });
      setBooks(data.books);
      setTotalCount(data.totalCount);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load books');
      setBooks([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, titleSort, selectedCategories]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    writeBookListState({ page, pageSize, titleSort, selectedCategories });
  }, [page, pageSize, titleSort, selectedCategories]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const handlePageSizeChange = (n: number) => {
    setPageSize(n);
    setPage(1);
  };

  const toggleCategory = (name: string, checked: boolean) => {
    setSelectedCategories((prev) => {
      if (checked) {
        return [...prev, name].sort();
      }
      return prev.filter((c) => c !== name);
    });
    setPage(1);
  };

  return (
    <div className="book-list container py-4">
      <header className="row mb-4 align-items-stretch">
        <div className="col-12 col-lg-8 text-center text-lg-start mb-3 mb-lg-0">
          <h1 className="display-6">Online Bookstore</h1>
          <p className="text-body-secondary mb-0">
            Browse titles from the catalog (sorted by title).
          </p>
        </div>
        <div className="col-12 col-lg-4">
          <CartSummary />
        </div>
      </header>

      <div className="row g-4 mb-4">
        <div className="col-12">
          <CategoryFilter
            categories={categories}
            selectedCategories={selectedCategories}
            onToggle={toggleCategory}
          />
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <BookCatalogTable
            books={books}
            loading={loading}
            error={error}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
            titleSort={titleSort}
            setTitleSort={setTitleSort}
            totalCount={totalCount}
          />
        </div>
      </div>
    </div>
  );
}
