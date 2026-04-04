# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Full-stack online bookstore with a .NET 10 ASP.NET Core Web API backend and a React + TypeScript + Vite frontend. The two projects run independently and communicate over HTTP.

## Commands

### Backend (run from `Backend/mission_12_backend/`)

```bash
dotnet run                  # Start API on http://localhost:5023
dotnet build                # Build without running
dotnet watch run            # Hot-reload development server
```

### Frontend (run from `Frontend/`)

```bash
npm install                 # Install dependencies (first time)
npm run dev                 # Start Vite dev server
npm run build               # TypeScript compile + production build
npm run lint                # ESLint check
```

## Architecture

### Backend

- **Framework**: ASP.NET Core (.NET 10) with EF Core 10 + SQLite
- **Entry point**: [Backend/mission_12_backend/Program.cs](Backend/mission_12_backend/Program.cs) — registers services, CORS, and routes
- **Single controller**: [BooksController](Backend/mission_12_backend/Controllers/BooksController.cs) at `GET /Books`
  - Paginated, filterable (multi-select category OR), sortable by title
  - `GET /Books/categories` returns distinct category names for the filter UI
- **Data**: [BookstoreDbContext](Backend/mission_12_backend/Data/BookstoreDbContext.cs) with a single `Books` DbSet; SQLite connection string comes from `appsettings.json` (`BookstoreConnection`)
- **CORS**: Reads `Cors:Origins` from config (semicolon-separated); falls back to `AllowAll` in development

### Frontend

- **Framework**: React 19 + TypeScript, Vite 8, Bootstrap 5 for styling
- **Routing**: React Router v7 — two routes: `/` (BookListPage) and `/cart` (CartPage)
- **State**:
  - `CartContext` ([src/context/CartContext.tsx](Frontend/src/context/CartContext.tsx)) — global cart state persisted to `sessionStorage`; wraps the entire app
  - `BookListPage` holds all catalog UI state (page, pageSize, sort, selected categories) and syncs it to `sessionStorage` via `bookListStorage` so navigation back from cart restores position
- **API layer**: [src/api/books.ts](Frontend/src/api/books.ts) — `fetchBooksPage` and `fetchBookCategories` call the backend; base URL defaults to `http://localhost:5023`, overridden by `VITE_API_URL` env var

### Data flow

1. `BookListPage` fetches categories on mount and books on any state change (page/sort/filter)
2. User adds a book → `CartContext.addBook` merges into lines, persisted to `sessionStorage`
3. `CartPage` reads lines from context; quantity edits and removals flow back through context
