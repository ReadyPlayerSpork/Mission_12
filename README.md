# Online Bookstore (Vite + React + .NET)

**Bootstrap placeholders:** Loading skeleton rows for the book table use Bootstrap [placeholders](https://getbootstrap.com/docs/5.3/components/placeholders/) (`placeholder-glow`, `.placeholder` on `<span>`) in [`Frontend/src/components/BookCatalogTable.tsx`](Frontend/src/components/BookCatalogTable.tsx) (see inline comment in that file).

**Bootstrap focus rings:** Keyboard focus styling uses the `focus-ring` utility on primary controls (navbar links, pagination, add-to-cart, cart actions). Representative comments: [`Frontend/src/components/CartSummary.tsx`](Frontend/src/components/CartSummary.tsx) (View cart link) and [`Frontend/src/pages/CartPage.tsx`](Frontend/src/pages/CartPage.tsx) (Continue shopping button).

---

React frontend (Vite) lists books from an ASP.NET Core API backed by **`bookstore_db.sqlite`** (Entity Framework Core).

## Architecture

```
┌─────────────────┐     GET /Books?…&category=… (repeat)      ┌─────────────────────┐     EF Core      ┌──────────────────┐
│  React (Vite)   │  ────────────────────────────────────────► │  ASP.NET Core API   │  ─────────────► │  bookstore_db    │
│  (port 5173)    │  ◄──────────────────────────────────────  │  BooksController    │  ◄─────────────  │  .sqlite         │
└─────────────────┘              JSON (paginated)             └─────────────────────┘                  └──────────────────┘
```

1. **Frontend → Backend:** `Frontend/src/api/books.ts` calls `GET {baseUrl}/Books` with pagination, title sort, and optional repeated `category` query params (OR filter). `GET {baseUrl}/Books/categories` returns distinct category names. Base URL: `VITE_API_URL` or `http://localhost:5023`.
2. **Backend → Database:** `BookstoreDbContext` uses `ConnectionStrings:BookstoreConnection` in `Backend/mission_12_backend/appsettings.json`.
3. **Response:** JSON with `totalCount`, `page`, `pageSize`, and `books` (camelCase).

## Configuration

| Goal | Where |
|------|--------|
| API base URL (dev/prod) | `Frontend/.env` — `VITE_API_URL` (see `.env.example`) |
| SQLite file path | `Backend/mission_12_backend/appsettings.json` → `ConnectionStrings:BookstoreConnection` |
| CORS (production) | `appsettings.Production.json` → `Cors:Origins` |
| API port (dev) | `Backend/mission_12_backend/Properties/launchSettings.json` → `applicationUrl` |

Details: `Backend/mission_12_backend/CONFIGURATION.md`.

## Run locally

1. Place **`bookstore_db.sqlite`** in `Backend/mission_12_backend/` (or point the connection string at your copy).
2. **Backend:** `cd Backend/mission_12_backend` → `dotnet run` (default: http://localhost:5023).
3. **Frontend:** `cd Frontend` → `npm install` → `npm run dev` (http://localhost:5173).

## Key files

- `Frontend/src/pages/BookListPage.tsx` — catalog route; lifted filter/pagination state; sessionStorage sync for “continue shopping.”
- `Frontend/src/pages/CartPage.tsx` — cart lines, qty, subtotals, total, Continue shopping.
- `Frontend/src/context/CartContext.tsx` — session-persisted cart (`sessionStorage`).
- `Frontend/src/components/BookCatalogTable.tsx` — table, add-to-cart, pagination, loading placeholders.
- `Frontend/src/App.tsx` — `BrowserRouter`, routes, `CartProvider`.
- `Backend/mission_12_backend/Controllers/BooksController.cs` — paginated `GET /Books`, optional category filter, `GET /Books/categories`.
- `Backend/mission_12_backend/Models/Book.cs` — maps to the `Books` table.
