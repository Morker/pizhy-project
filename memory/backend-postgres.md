On 2026-12-31 the user chose PostgreSQL instead of Firebase, and asked for both our own PostgreSQL and Supabase to work, "where there is a file only that handle different database so that it not boilerplate".

**Why:** Firebase needs a bank card for photo storage and server code.

**How to apply:** `server/src/backend.js` is the only file that may know which database is used. Everything else (tables, queries, rules) is shared. When adding a feature, never put "if supabase" anywhere else, and run `npm test` in `server/`, which checks both.
