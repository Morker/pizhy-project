# Pizhy

Android fishing log + virtual aquarium for Malaysian anglers. Snap a catch and pick its name; a scan checks it, and that species' pixel-art fish joins your own huge tank. Friends can visit, like, follow and feed your fish. One developer, six-month plan, built in Flutter.

This folder was packed on 2026-12-29 to move the project to another device. Planning is finished. Work so far is the plan, six screen designs, the fish sprites and the swim animation. **The real app is in `app/` (Flutter). Stages 1 and 2 run as a web app; stage 3 (accounts and saving online) is online since 2026-12-31; see `app/HANDOVER.md`.**

## Rules the user has set (always follow)

The full rules are loaded from these files:

@memory/pizhy-art-style.md
@memory/fish-design-accuracy.md
@memory/fish-swim-animation.md
@memory/approved-fish.md
@memory/scan-not-convert.md
@memory/backend-postgres.md
@memory/coins-and-rewards.md

In short:

1. **Fish shape must be 100% true to the real species.** Start from a clean, flat, straight side-view photo of an adult fish. If no good one turns up, ask the user for a photo.
2. **Use the photo only to measure, never as the art.** Draw smooth curves through the measured points in the house style.
3. **Get the tell-apart details right.** Many fish look alike; small features separate them. Follow step 2 of `pizhy-art/fish-prompt.md`.
4. **Colour effort must be at least as good as the approved sprites** (siakap, siakap merah, peacock bass, toman), using real adult colours.
5. **Check the sprite side by side with the photo** before showing it.
6. **Pixel art is only for fish, tank and decorations.** The app's screens are clean, modern and professional, never pixel or game-like.
7. **Keep the approved swim motion** in `pizhy-art/out/swim.html`. Don't change its feel unless asked.
8. **Scale is 2 px per cm** (minimum 32 px, maximum 600 px). The tank is 9 m × 4 m = 1800 × 800 px.
9. **When the user says "not for now", don't start it.** Wait until they bring it up.

Write to the user in simple, plain English.

## Decisions already made

These are settled; don't reopen them unless the user does. Details are in `docs/product-plan.md`, which you should read before planning or building a feature.

- **Platform (changed 2026-12-30):** a web app that installs on the phone (PWA) first, made perfect, then Android 8+; iOS later. Same Flutter code for all. Bahasa Melayu + English.
- **Stack (changed 2026-12-31):** Flutter, Flame (tank), our own server (`server/`, Node.js) on PostgreSQL or Supabase instead of Firebase, Google sign-in, a vision AI for the species scan, Google Play Billing. Phone alerts are still open.
- **Photo to fish (changed 2026-12-30):** photos are NOT converted to pixels. The user picks the fish name and types the length, an AI scan checks the photo against the name, and our hand-drawn sprite of that species joins the tank. A mismatch asks "change it?" but never blocks. A species not drawn yet shows as a generic fish.
- **Catch log:** photo, fish name and length are required. Location is optional, with precision chosen per catch. Works offline.
- **Tank:** 10 fish free, 30 with premium. Every catch stays in the collection book forever.
- **Social:** public tanks, one-way follow, like a catch, feed friends' fish. No comments, trading or leaderboards in v1.
- **Anti-cheat:** verified badge when an in-app camera photo matches the chosen fish, date and duplicate checks, AI check on gallery uploads and reported catches, user reports.
- **Money:** premium RM9.90/month or RM79/year; coins for decorations; no ads. Only the server changes coin balances. Cleaning and feeding give capsule tokens and streak badges, never coins. Premium gives seasonal items (five seasons, kept forever) and 300 coins a month. Items that move cost a lot of coins (2026-12-31).
- **Sign-in:** Google only, ages 18+ for the first launch (changed from 13+ on 2026-12-31, because under-18s need a parent's consent).
- **First goal:** about 100 users within 3 months of launch.
- **Month 1 of the build** is the species scan plus drawing the first fish sprites, because they are the riskiest parts.

## Status of the fish sprites

**Four fish designs are approved: siakap, siakap merah and peacock bass (2026-12-29), and toman (2026-12-30).** Use these four as the quality and style standard. **Every other fish must be redone from scratch under the rules above.** Don't reuse the old shapes or treat them as a reference.

| Fish | Width | Status |
| --- | --- | --- |
| Siakap | 140 px | Approved |
| Siakap merah | 120 px | Approved |
| Peacock bass | 120 px | Approved |
| Toman | 140 px | Approved 2026-12-30 |
| Ikan merah | 58 px | **Redo from a good photo** |
| Shark | 260 px | **Redo from a good photo** |

The other species are listed under "Species catalogue" in the plan and haven't been started. Their names still need checking against a source.

## Backlog

- **AI photo check (stage 4): on hold since 2026-12-31.** The user wants to focus on content first; wait until they bring it up. They would like to use OpenAI. Idea so far: test GPT-5.6 Luna against Terra on 20 to 30 real fish photos before building; OpenAI's safety check for photos is free.
- Redo ikan merah and shark from good photos, then draw the remaining species.
- About 3 colour variants per fish. **The user said not for now.** They liked the brighter colours in `pizhy-art/before/fish-peacock-v1.png`.
- The design screens still show old sprites and old sizes; update them with the current ones. The "Review catch" screen also shows the old flow (AI suggests, user confirms): the user should pick the fish and the scan should check it.
- Rebuild the swim motion in Flutter/Flame and test it on a budget phone. It has only been tested in a PC browser.
- Sharks and catfish have different fins, so they need their own animation setup.
- Open items at the end of the plan (protected species list, API choice, artist quotes, name check, privacy policy).

## Where things are

| Path | What it is |
| --- | --- |
| `docs/product-plan.md`, `.pdf` | Full product plan. The PDF includes the two diagrams |
| `design/index.html` | The six app screens; open in a browser |
| `design/assets/` | Tank backgrounds and decorations. `old-*` are outdated fish |
| `pizhy-art/fish.js` | Fish generator: shapes, colours and renderer |
| `pizhy-art/fish-prompt.md` | Step-by-step prompt for designing a new fish |
| `pizhy-art/pngread.js` | Reads a reference PNG for measuring |
| `pizhy-art/add-siakapmerah.js` | Example of turning measured points into a fish entry. It rewrites `fish.js`, so don't run it casually |
| `pizhy-art/swim-template.html`, `swim-build.js` | Swim animation source and builder |
| `pizhy-art/out/` | Current sprites, comparison pages and `swim.html` |
| `pizhy-art/before/`, `fish-v3-backup.js` | Older versions, kept for reference |
| `pizhy-art/ref/siakap-ref.png` | The user's reference photo; the standard for a good photo |
| `server/` | The server: accounts, saving online, photos, coins. `src/backend.js` is the only file that knows which database is used. See `server/README.md` |
| `converter/` | **Shelved 2026-12-30.** Photo-to-fish converter test: `convert.js` (the converter), `index.html` + `serve.js` (test page), `test.js` (checks) |
| `test-photos/` | The user's real catch photos and saved outlines. Private: ignored by Git |
| `memory/` | The user's rules and decisions |

## Commands

- App (inside `app/`): `node tool/build_web.js` builds it, `node tool/serve_web.js` shows it at http://localhost:5193, `node tool/try_web.js`, `try_stage2.js`, `try_store.js`, `try_test_room.js`, `try_premium.js`, `try_seasons.js` and `try_account.js` use it like a person in real Chrome, `flutter test` runs the tests

- Server (inside `server/`): `npm install` once, `npm test` checks it on both databases (needs PostgreSQL installed)

For the rest only Node.js is needed; there are no packages to install.

- Draw all sprites: `node pizhy-art/fish.js`
- Rebuild the animation (must run inside `pizhy-art`): `cd pizhy-art`, then `node swim-build.js`
- Preview server: `node pizhy-art/serve.js`, then open http://localhost:5180/out/swim.html

- Converter test page: `node converter/serve.js`, then open http://localhost:5181
- Converter checks: `node converter/test.js` (comparison page at http://localhost:5181/test)

## Converter test (shelved)

The app no longer converts photos, so don't develop this further. Its measuring code can still help draw new species from good photos.

The photo is only measured (outline, fins, colours, markings); `render()` in `pizhy-art/fish.js` draws the sprite. The outline and the nose, tail, eye and gill dots are placed by hand for now; ML Kit does the cutout only on Android.

- **The user doesn't want to outline photos or place dots.** Claude does it and shows only the results.
- Tried on 2 real siakap photos (2026-12-30): one on a deck, one held up in strong sun. Both gave a usable fish.
- Fish that are too small or cut off by the photo's edge are flagged as too poor.
- In sun-bleached photos only the main colours are used, so markings are weaker.
- Eye colour, mouth, gill line and side fin use standard shapes, not measurements.
- Two-colour tails, eye-spots and spiny fin detail are lost. The siakap's anal fin comes out too small.
- Dim or warm light is not corrected, so the fish keeps the photo's tint.
- Bent fish are not straightened. Hands covering the fish are not removed.

## Online versions

These are private and need the same Claude account. They are the live versions. The plan and its copies here were updated on 2026-12-30; the design canvas copy is from 2026-12-29.

- Product plan: https://claude.ai/artifact/CQDUaCFpsnUaB7zeyjCGxQ
- Design canvas: https://claude.ai/artifact/WrFvgfzftubQ8RmbPHiA4P

## Remembering new rules

When the user sets a new lasting rule, add it to a file in `memory/`, list it in `memory/MEMORY.md`, and import it above, so it travels with the project.
