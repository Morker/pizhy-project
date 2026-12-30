# App status (2026-12-31)

The user decided on 2026-12-30: a perfect web app (PWA) first, then Android. Flutter is kept so the same code goes to Android.

**On a new device:** install Git, Node.js and Flutter 3.50.4 (in a `flutter` folder in the home folder, or on PATH). Then in `app/`: `flutter pub get`, `node tool/build_web.js`, `node tool/serve_web.js`, and open http://localhost:5193. `tool/try_web.js` also needs Chrome or Edge and ffmpeg. Android tools are only needed later.

**Not in Git, so not on a new device:** `test-photos/` (private), `android/debug.keystore`, built files, and catches logged in a browser.

**GitHub:** https://github.com/Morker/pizhy-project, branch `main`. It is **public** (the user's choice), so never commit keys, private photos or personal details. The user works on more than one device: pull before starting, push before stopping.

## Stage 1: built as a web app
Room, big tank, camera and gallery, fish choice, length, details, collection, settings, English and Malay, works offline, installable.

- `lib/core` look, words, icons, 45 fish. `lib/data` saving (browser database, photos included), state, device parts. `lib/art` room, water, swimming, tanks. `lib/screens` one file per screen.
- `web/sw.js` keeps the app offline; `tool/build_web.js` fills in its file list, so always build with that.
- `tool/art/export.js` makes `assets/art` from `design/` (Chrome or Edge). It empties `assets/art` first; move its `ref` folder to `test/reference`. `tool/art/words.js` was a one-time start and would overwrite `words.dart`.
- Photos are made at most 2000 px long and lose hidden data such as GPS.
- Left out until they work: store, coins, badges, daily care, Explore, sharing, sideways view, sign-in, photo check. No catch gets a verified badge; the card says the photo is not checked yet.

## Tested
On a Windows PC only: 27 automatic tests, and `tool/try_web.js` in Chrome with a pretend camera (add catches, close fully, reopen with no connection, edit, gallery photo date, language). Room and tank backgrounds match the design.

## Not tested
- **Any real phone:** live camera, installing, speed, iPhone. The user tried over Wi-Fi with `node tool/serve_web.js --phone` and the phone could not reach the PC; the cause was not found.
- Live camera, installing and offline use need https. Next idea: a temporary Cloudflare link (`cloudflared`). Ask the user first, because it is a download and makes the app public while it is on.
- Malay has not been checked by a Malay speaker.
- The new-device steps above.

## Stages
The product plan is laid out by month; these stages are the build order.

1. **Done, not yet tried on a phone:** room, tank, catch log, collection, saved on the device, offline, English and Malay.
2. **Next:** decorate and store, coins, badges and medals, daily care, streaks, tokens, capsule machine, phone on its side, sharing, the rest of settings. All saved.
3. **Firebase:** Google sign-in, sync, photo storage, security rules. The server owns coins, tokens, streak days and capsule prizes. The user creates the Firebase project.
4. **AI photo check** through the server: match, looks like another fish, refused, no signal. The user chooses the paid AI.
5. **Friends:** visits, follow, likes, feeding, Explore, notifications, reports, account deletion, and a hidden admin screen only for the owner's account.
6. **Premium** with Google Play Billing, privacy policy, Play Store release.

Android starts when the user is happy with the web app. Until a server part exists, say so in the app or leave it out; never act it out.

## Where each design is
Preview: `node design/serve.js`, then http://localhost:5182/room.html. The previews act things out; nothing there is really saved. Reasons and user decisions: `design/room-notes.md`.

| Design | Files in `design/` | In the app |
| --- | --- | --- |
| Room, tank, swimming | `room.js`, `room-art.js`, `swim.js` | Yes |
| Catch flow, catch card, editing | `catch-flow.js`, `room.js` | Yes, no photo check |
| Collection, basic settings | `room.js` | Yes |
| Decorating and store | `room.js`, `room-art.js` | Pictures are in `assets/art`; no screens |
| Capsule machine | `capsule.js`, `capsule-art.js` | No |
| Coins, care, badges, medals | `room.js`, `capsule.js`, `badge-art.js` | No |
| Sideways view, sharing | `room.js` | No; the sideways room art is ready and tested |
| Welcome and sign-in | `room.js` | No, stage 3 |
| Explore, visits, notifications | `room.js` | No, stage 5 |

## Settled rules for the next stages
- The free starter room has only the aquarium and a table; the tank has only water and sand.
- The capsule machine never uses real money and never gives fish. One token a day for doing both care jobs.
- Fish and length badges need a verified photo, so they stay locked until stage 4.
- Catch-screen coin is orange, room coin is blue.
- Kelah and other protected fish start as released.
- Only the four approved fish are drawn; others show as a generic fish. Toman only drifts.

## Not user-decided
Package id `my.pizhy.app` (permanent once on Play); staying with Flutter for the web app; catches live in one browser only until sign-in exists.
