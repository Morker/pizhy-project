# App status (2026-12-30)

The user decided on 2026-12-30: a perfect web app (PWA) first, then Android. Flutter is kept so the same code goes to Android.

**On a new device:** install Git, Node.js and Flutter 3.50.4 (in a `flutter` folder in the home folder, or on PATH). Then in `app/`: `flutter pub get`, `node tool/build_web.js`, `node tool/serve_web.js`, and open http://localhost:5193. `tool/try_web.js` also needs Chrome or Edge and ffmpeg. Android tools are only needed later.

**Not in Git, so not on a new device:** `test-photos/` (private), `android/debug.keystore`, built files, and catches logged in a browser.

## Stage 1: built as a web app
Room, big tank, camera and gallery, fish choice, length, details, collection, settings, English and Malay, works offline, installable.

- `lib/core` look, words, icons, 45 fish. `lib/data` saving (browser database, photos included), state, device parts. `lib/art` room, water, swimming, tanks. `lib/screens` one file per screen.
- `web/sw.js` keeps the app offline; `tool/build_web.js` fills in its file list, so always build with that.
- `tool/art/export.js` makes `assets/art` from `design/` (Chrome or Edge). It empties `assets/art` first; move its `ref` folder to `test/reference`. `tool/art/words.js` was a one-time start and would overwrite `words.dart`.
- Photos are made at most 2000 px long and lose hidden data such as GPS.
- Left out until they work: store, coins, badges, daily care, Explore, sharing, sideways view, sign-in, photo check. No catch gets a verified badge; the card says the photo is not checked yet.

## Not tested
Any real phone: camera, installing, speed, iPhone. Malay has not been checked by a Malay speaker.

## Next
Stage 2 (decorate, store, coins, badges, care, streaks, tokens, capsule machine, sideways view, share), then 3 to 6 as in the plan. A phone needs a real https address, so putting it online needs the user's yes and account.

**Not user-decided:** package id `my.pizhy.app` (permanent once on Play); web version keeps one browser's data only until sign-in exists.
