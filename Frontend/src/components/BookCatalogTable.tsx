import { useState, type Dispatch, type SetStateAction } from 'react';
import type { Book } from '../types/book';
import { useCart } from '../context/CartContext';

const PAGE_SIZE_OPTIONS = [5, 10, 15, 25, 50] as const;

function formatPrice(price: number): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

type Props = {
  books: Book[];
  loading: boolean;
  error: string | null;
  page: number;
  setPage: Dispatch<SetStateAction<number>>;
  pageSize: number;
  onPageSizeChange: (n: number) => void;
  titleSort: 'asc' | 'desc';
  setTitleSort: Dispatch<SetStateAction<'asc' | 'desc'>>;
  totalCount: number;
};

const PLACEHOLDER_ROWS = 5;
const COL_COUNT = 10;

export function BookCatalogTable({
  books,
  loading,
  error,
  page,
  setPage,
  pageSize,
  onPageSizeChange,
  titleSort,
  setTitleSort,
  totalCount,
}: Props) {
  const { addBook } = useCart();
  const [qtyByBookId, setQtyByBookId] = useState<Record<number, string>>({});

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const handleAdd = (book: Book) => {
    const raw = qtyByBookId[book.bookID] ?? '1';
    const n = Number.parseInt(raw, 10);
    const quantity = Number.isFinite(n) && n >= 1 ? n : 1;
    addBook(book, quantity);
  };

  return (
    <>
      <div className="row g-3 align-items-end mb-3">
        <div className="col-sm-auto">
          <label htmlFor="pageSize" className="form-label mb-0">
            Books per page
          </label>
          <select
            id="pageSize"
            className="form-select"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Results per page"
          >
            {PAGE_SIZE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="col-sm-auto">
          <span className="form-label d-block mb-0">Sort by title</span>
          <div className="btn-group" role="group" aria-label="Title sort order">
            <button
              type="button"
              className={`btn btn-outline-primary focus-ring${titleSort === 'asc' ? ' active' : ''}`}
              onClick={() => setTitleSort('asc')}
            >
              A → Z
            </button>
            <button
              type="button"
              className={`btn btn-outline-primary focus-ring${titleSort === 'desc' ? ' active' : ''}`}
              onClick={() => setTitleSort('desc')}
            >
              Z → A
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="table-responsive shadow-sm rounded">
        <table className="table table-striped table-hover table-bordered mb-0 align-middle">
          <thead className="table-dark">
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Author</th>
              <th scope="col">Publisher</th>
              <th scope="col">ISBN</th>
              <th scope="col">Classification</th>
              <th scope="col">Category</th>
              <th scope="col" className="text-end">
                Pages
              </th>
              <th scope="col" className="text-end">
                Price
              </th>
              <th scope="col" className="text-end">
                Qty
              </th>
              <th scope="col" className="text-end">
                Add
              </th>
            </tr>
          </thead>
          {/* Bootstrap placeholders: skeleton rows while loading (placeholder-glow + .placeholder on spans). */}
          <tbody className={loading ? 'placeholder-glow' : undefined}>
            {loading &&
              Array.from({ length: PLACEHOLDER_ROWS }, (_, i) => (
                <tr key={`ph-${i}`}>
                  {Array.from({ length: COL_COUNT }, (_, j) => (
                    <td key={j}>
                      <span className="placeholder col-12 d-block" />
                    </td>
                  ))}
                </tr>
              ))}
            {!loading &&
              books.map((b) => (
                <tr key={b.bookID}>
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.publisher}</td>
                  <td>
                    <code className="small">{b.isbn}</code>
                  </td>
                  <td>{b.classification}</td>
                  <td>{b.category}</td>
                  <td className="text-end">{b.pageCount}</td>
                  <td className="text-end">{formatPrice(b.price)}</td>
                  <td className="text-end">
                    <input
                      type="number"
                      min={1}
                      className="form-control form-control-sm text-center"
                      style={{ width: '3.5rem', display: 'inline-block' }}
                      aria-label={`Quantity for ${b.title}`}
                      value={qtyByBookId[b.bookID] ?? '1'}
                      onChange={(e) =>
                        setQtyByBookId((prev) => ({
                          ...prev,
                          [b.bookID]: e.target.value,
                        }))
                      }
                    />
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-success focus-ring"
                      onClick={() => handleAdd(b)}
                    >
                      Add to cart
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {!loading && !error && (
        <nav
          className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3"
          aria-label="Book pagination"
        >
          <p className="small text-body-secondary mb-0">
            {totalCount === 0
              ? 'No books match the current filters.'
              : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, totalCount)} of ${totalCount} books`}
          </p>
          <ul className="pagination mb-0">
            <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
              <button
                type="button"
                className="page-link focus-ring"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                Previous
              </button>
            </li>
            <li className="page-item disabled">
              <span className="page-link">
                Page {page} / {totalPages}
              </span>
            </li>
            <li className={`page-item${page >= totalPages ? ' disabled' : ''}`}>
              <button
                type="button"
                className="page-link focus-ring"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
