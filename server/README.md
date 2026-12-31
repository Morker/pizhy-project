# Pizhy server

One server for sign-in, saving online, photos, coins, tokens, streaks and capsule prizes. It runs on **our own PostgreSQL** or on **Supabase**; `BACKEND` in the settings picks one.

- `src/backend.js` is **the only file that knows which database is used**: how to connect, and where photos are kept. Supabase is PostgreSQL too, so everything else is shared. A new choice is one more entry in that file.
- `src/schema.sql` the tables. The server makes them itself when it starts.
- `src/api.js` what the app can ask. `src/rules.js` coins, care and prizes. `src/google.js` checks Google sign-ins.
- `src/game.json` items, prices, fish and numbers, written from the app's code: inside `app/`, run `dart run tool/export_rules.dart` after changing any of them. A test fails when they differ.

## Commands
- `npm install`, once.
- `npm test` runs every check on both choices. It needs PostgreSQL installed (any place other than the usual: set `PG_BIN`), and starts its own throwaway database, so it never touches yours. For Supabase it uses an encrypted connection and a **stand-in for Supabase's photo storage**; it has not been run against a real Supabase project.
- `node test/dev.js 5190` a complete throwaway server for trying the app. Then in `app/`: `API=http://127.0.0.1:5190 node tool/serve_web.js`.
- `node src/premium.js <name> <months>` gives someone Premium by hand; without months it only looks. There is no payment yet.
- `npm start` the real one. Copy `.env.example` to `.env` first.

## Needed to go online
For our own PostgreSQL everything is ready in `deploy/`; follow `deploy/README.md`. In general:
1. A Google client ID (Google Cloud console, type Web application) with the app's address as an authorised JavaScript origin. Free, no card.
2. For our own PostgreSQL: a database and a login only for Pizhy, a folder for photos, and a daily backup of both kept somewhere else.
   For Supabase: a project, its connection string, its certificate file and its secret key.
3. nginx passes `/api/` on to this server, sets `X-Real-IP` to the visitor's address, and allows 5 MB per request.
4. A service that starts it with the machine and limits its memory.

Changing from one choice to the other later means copying the `pizhy` schema and the photos; nothing does that by itself.

## What is kept about a person
Google's number for them (not their Google name, email or picture), the name they chose, their catches and photos, and their room. The date of birth is used once to check for 18 and never stored; an account that exists means 18 or older. Someone under 18 leaves nothing behind. Deleting an account removes everything, photos included.
