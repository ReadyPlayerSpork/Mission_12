/**
 * Vite environment variable types
 *
 * Vite only exposes env variables that start with VITE_ to the client (for security).
 * Declare them here so TypeScript knows about them and you get autocomplete.
 *
 * TO CUSTOMIZE: Add more keys to ImportMetaEnv (e.g. VITE_APP_NAME) and set them
 * in .env or .env.production. Remember: these are baked in at build time, not runtime.
 */
/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend API base URL (no trailing slash). Used by api/books.ts. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
