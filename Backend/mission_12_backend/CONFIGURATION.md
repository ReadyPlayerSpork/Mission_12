# Backend configuration (appsettings.json)

Settings that control how the API connects to **SQLite** and how **CORS** allows the React app to call the API.

## ConnectionStrings:BookstoreConnection

- **Purpose:** Connection string for Entity Framework Core (`AddDbContext<BookstoreDbContext>` → `UseSqlite`).
- **Default:** `"Data Source=bookstore_db.sqlite"` — path is relative to the app’s working directory (usually the project folder when you run `dotnet run`). Put `bookstore_db.sqlite` there, or use an absolute path.
- **Production:** Override in `appsettings.Production.json` or with `ConnectionStrings__BookstoreConnection`.

## Cors:Origins (optional)

- If **set**, only those browser origins may call the API (see `Program.cs`).
- If **unset**, development uses an “allow any origin” policy.
- **Format:** Semicolon-separated URLs, e.g. `"https://myapp.com;https://www.myapp.com"`.
- Environment variable: `Cors__Origins`.

## Flow

1. **Database:** `BookstoreDbContext` reads the `Books` table from `bookstore_db.sqlite`.
2. **API:** `BooksController` returns paginated JSON for `GET /Books`.
3. **Frontend:** Calls `/Books` with `page`, `pageSize`, and `titleSort` (see `Frontend/.env.example` and `src/api/books.ts`).
