import { useCallback, useEffect, useState } from 'react';
import type { Book } from '../types/book';
import {
  fetchBooksPage,
  createBook,
  updateBook,
  deleteBook,
} from '../api/books';

/** Same options as the public catalog so admin paging feels familiar. */
const PAGE_SIZE_OPTIONS = [5, 10, 15, 25, 50] as const;

const EMPTY_FORM = {
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  category: '',
  pageCount: '',
  price: '',
};

type FormState = typeof EMPTY_FORM;

function toFormState(book: Book): FormState {
  return {
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    isbn: book.isbn,
    classification: book.classification,
    category: book.category,
    pageCount: String(book.pageCount),
    price: String(book.price),
  };
}

function formToBook(form: FormState, bookID = 0): Book {
  return {
    bookID,
    title: form.title.trim(),
    author: form.author.trim(),
    publisher: form.publisher.trim(),
    isbn: form.isbn.trim(),
    classification: form.classification.trim(),
    category: form.category.trim(),
    pageCount: Number.parseInt(form.pageCount, 10) || 0,
    price: parseFloat(form.price) || 0,
  };
}

export function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(5);
  const [titleSort, setTitleSort] = useState<'asc' | 'desc'>('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // null = adding a new book; number = editing that bookID
  const [editingId, setEditingId] = useState<number | null>(null);
  const [addMode, setAddMode] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBooksPage({
        page,
        pageSize,
        titleSort,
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
  }, [page, pageSize, titleSort]);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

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

  function startAdd() {
    setAddMode(true);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  }

  function startEdit(book: Book) {
    setEditingId(book.bookID);
    setForm(toFormState(book));
    setFormError(null);
  }

  function cancelForm() {
    setAddMode(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  }

  function setField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      if (editingId === null) {
        await createBook(formToBook(form));
      } else {
        await updateBook(formToBook(form, editingId));
      }
      setAddMode(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadBooks();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(book: Book) {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    try {
      await deleteBook(book.bookID);
      await loadBooks();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  }

  // Determine if the add/edit panel should be open
  const formOpen = addMode || editingId !== null;

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0">Admin — Manage Books</h1>
        {!formOpen && (
          <button
            type="button"
            className="btn btn-primary focus-ring"
            onClick={startAdd}
          >
            + Add book
          </button>
        )}
      </div>

      {/* Add / Edit form */}
      {formOpen && (
        <div className="card shadow-sm mb-4">
          <div className="card-header">
            <strong>{editingId === null ? 'Add new book' : 'Edit book'}</strong>
          </div>
          <div className="card-body">
            {formError && (
              <div className="alert alert-danger py-2" role="alert">
                {formError}
              </div>
            )}
            <form onSubmit={(e) => void handleSubmit(e)}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-title">
                    Title
                  </label>
                  <input
                    id="f-title"
                    className="form-control"
                    required
                    value={form.title}
                    onChange={(e) => setField('title', e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-author">
                    Author
                  </label>
                  <input
                    id="f-author"
                    className="form-control"
                    required
                    value={form.author}
                    onChange={(e) => setField('author', e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-publisher">
                    Publisher
                  </label>
                  <input
                    id="f-publisher"
                    className="form-control"
                    required
                    value={form.publisher}
                    onChange={(e) => setField('publisher', e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" htmlFor="f-isbn">
                    ISBN
                  </label>
                  <input
                    id="f-isbn"
                    className="form-control"
                    required
                    value={form.isbn}
                    onChange={(e) => setField('isbn', e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="f-classification">
                    Classification
                  </label>
                  <input
                    id="f-classification"
                    className="form-control"
                    required
                    value={form.classification}
                    onChange={(e) => setField('classification', e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="f-category">
                    Category
                  </label>
                  <input
                    id="f-category"
                    className="form-control"
                    required
                    value={form.category}
                    onChange={(e) => setField('category', e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="f-pages">
                    Pages
                  </label>
                  <input
                    id="f-pages"
                    type="number"
                    min={1}
                    className="form-control"
                    required
                    value={form.pageCount}
                    onChange={(e) => setField('pageCount', e.target.value)}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="f-price">
                    Price ($)
                  </label>
                  <input
                    id="f-price"
                    type="number"
                    min={0}
                    step={0.01}
                    className="form-control"
                    required
                    value={form.price}
                    onChange={(e) => setField('price', e.target.value)}
                  />
                </div>
              </div>

              <div className="d-flex gap-2 mt-3">
                <button
                  type="submit"
                  className="btn btn-success focus-ring"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving…'
                    : editingId === null
                      ? 'Add book'
                      : 'Save changes'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary focus-ring"
                  onClick={cancelForm}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-3 align-items-end mb-3">
        <div className="col-sm-auto">
          <label htmlFor="admin-books-pageSize" className="form-label mb-0">
            Books per page
          </label>
          <select
            id="admin-books-pageSize"
            className="form-select"
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            aria-label="Admin results per page"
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
          <div
            className="btn-group"
            role="group"
            aria-label="Admin title sort order"
          >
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
              <th scope="col" className="text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={9}
                  className="text-center py-4 text-body-secondary"
                >
                  Loading…
                </td>
              </tr>
            )}
            {!loading && books.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="text-center py-4 text-body-secondary"
                >
                  No books found.
                </td>
              </tr>
            )}
            {!loading &&
              books.map((b) => (
                <tr
                  key={b.bookID}
                  className={
                    editingId === b.bookID ? 'table-warning' : undefined
                  }
                >
                  <td>{b.title}</td>
                  <td>{b.author}</td>
                  <td>{b.publisher}</td>
                  <td>
                    <code className="small">{b.isbn}</code>
                  </td>
                  <td>{b.classification}</td>
                  <td>{b.category}</td>
                  <td className="text-end">{b.pageCount}</td>
                  <td className="text-end">${b.price.toFixed(2)}</td>
                  <td className="text-center">
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary focus-ring"
                        onClick={() => startEdit(b)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger focus-ring"
                        onClick={() => void handleDelete(b)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {!loading && !error && (
        <nav
          className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3"
          aria-label="Admin book pagination"
        >
          <p className="small text-body-secondary mb-0">
            {totalCount === 0
              ? 'No books in the catalog.'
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
    </div>
  );
}
