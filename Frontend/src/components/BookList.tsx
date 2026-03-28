import { useCallback, useEffect, useState } from 'react'
import { fetchBooksPage } from '../api/books'
import type { Book } from '../types/book'

const PAGE_SIZE_OPTIONS = [5, 10, 15, 25, 50] as const

function formatPrice(price: number): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(price)
}

export function BookList() {
  const [books, setBooks] = useState<Book[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [titleSort, setTitleSort] = useState<'asc' | 'desc'>('asc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchBooksPage({ page, pageSize, titleSort })
      setBooks(data.books)
      setTotalCount(data.totalCount)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load books')
      setBooks([])
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, titleSort])

  useEffect(() => {
    void load()
  }, [load])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
  }

  return (
    <div className="book-list container py-4">
      <header className="mb-4 text-center">
        <h1 className="display-6">Online Bookstore</h1>
        <p className="text-body-secondary mb-0">Browse titles from the catalog (sorted by title).</p>
      </header>

      <div className="row g-3 align-items-end mb-3">
        <div className="col-sm-auto">
          <label htmlFor="pageSize" className="form-label mb-0">
            Books per page
          </label>
          <select
            id="pageSize"
            className="form-select"
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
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
              className={`btn btn-outline-primary${titleSort === 'asc' ? ' active' : ''}`}
              onClick={() => setTitleSort('asc')}
            >
              A → Z
            </button>
            <button
              type="button"
              className={`btn btn-outline-primary${titleSort === 'desc' ? ' active' : ''}`}
              onClick={() => setTitleSort('desc')}
            >
              Z → A
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="alert alert-info" role="status">
          Loading books…
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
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
                </tr>
              </thead>
              <tbody>
                {books.map((b) => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3" aria-label="Book pagination">
            <p className="small text-body-secondary mb-0">
              {totalCount === 0
                ? 'No books in the catalog.'
                : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, totalCount)} of ${totalCount} books`}
            </p>
            <ul className="pagination mb-0">
              <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
                <button type="button" className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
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
                  className="page-link"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </>
      )}
    </div>
  )
}
