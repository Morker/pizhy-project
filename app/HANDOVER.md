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
- Left out until they work: Explore, sign-in, photo check. No catch gets a verified badge; the card says the photo is not checked yet.

## Stage 2: built as a web app
Decorate and store, moving decorations, coins, badges and medals, daily care, streaks, tokens, capsule machine, sideways view, sharing a picture of the room. All saved on the device.

- `lib/data/progress.dart` holds every rule and number. `AppState._change` saves coins, items and catches together, one change at a time. `lib/core/room_items.dart` lists the items, prices and prizes.
- The day changes at midnight in Malaysia. Stage 1 users start their care on the day they get this version. Catches from before get badges, but no 20 coins each.
- The prize is chosen and saved when the handle is turned. Until stage 3 all of this lives on the phone, so someone could cheat their own app.
- Sideways: the turn button turns the app; a phone that is really turned takes over. Logging a catch is always upright (`Frame` in `main.dart`).
- `node tool/art/export.js shop` adds the shop pictures, medals and machine without emptying `assets/art`. After a full export, run it too.
- Since 2026-12-31 care gives no coins, only tokens and streak badges (7, 30, 100 days), and there are four items that move, drawn in `design/live-art.js`: three windows and the waterfall wall. `node tool/art/export.js live` adds them; after a full export run `shop` and `live` too. A phone set to show less movement sees them standing still. Online since 2026-12-31, app and server together: new items and prices always need both.
- Left out, because they cannot be true yet: coin packs, buying Premium (see Premium below), extra coins for verified catches, name in the shared picture, and the settings that need an account (name, alerts, blocked people, sign out, delete account, help and privacy pages).

## Stage 3: online since 2026-12-31
Google sign-in, age check, name, saving online (catches, photos, room, coins), sign out, delete account. The server is in `../server`; read `server/README.md`. The user chose PostgreSQL over Firebase on 2026-12-31, with both our own PostgreSQL and Supabase possible.

- `lib/data/cloud.dart` talks to the server, `lib/data/online.dart` decides what is sent and when. The phone's database still comes first. Every change goes on a list saved with it; the server checks the list, decides coins and prizes, and its answer replaces what the phone thought.
- With no signal: logging, editing, feeding, cleaning and arranging work and are sent later. Care counts for the day it was done, up to 3 days back. Buying and the capsule machine need signal, because only the server may do them.
- **Without a server at the same address the app works on the phone only, as in stage 2.** So the new app may go online before the server does. Once a phone has seen the server, sign-in is needed.
- First sign-in on a phone with catches: catches and photos go along; coins, items, tokens and streak start fresh (they could be faked). Not confirmed by the user: they were asked, and closed the question. The same for "sign in first", which follows the design.
- Signing out needs everything sent first, then empties the phone. Someone else signing in never sees or sends the first person's catches.
- After changing items, prices, fish or rules: `dart run tool/export_rules.dart`.
- Privacy policy: drafts in `assets/policy/en.md` and `ms.md`, the only copy, shown by `lib/screens/policy_screen.dart`: linked above the Google button, in Settings when signed in, and at the address with `?privacy` (for Google's and Google Play's forms). A test compares its age and days with the server's code. Written 2026-12-31 from what the code really stores; not checked by the user or a lawyer. Update both whenever what is stored changes. **The filled-in copies are only on the user's PC and the website; Git has them with blanks, on purpose, so do not commit those two files without asking, and do not build for the website from a fresh copy of the repo.** Open: the date and the DRAFT line; lowering the age from 18 later needs a parent's or guardian's consent step (`MIN_AGE` in `server/src/api.js`, plus the words and the policy); which version someone agreed to is not recorded, only when the account was made; a deleted catch keeps its fish, length, dates and bait on the server until the account is deleted.
- A phone that turned someone away for their age asks again after 30 days.
- Left out: terms of use (not written), phone alerts, blocked people.
- The Docker setup for the user's own server is in `server/deploy`, with memory limits and a daily backup, tested on the PC (`node test/docker.js` in `server/`). It runs on the user's server since 2026-12-31, with a daily backup there; memory on that server is tight. The second copy of the backups goes to the user's PC (`server/deploy/fetch-backup.js`, tested without ssh); not set up yet: it waits for drive encryption. That PC's drive was not encrypted on 2026-12-31.
- Google's real button and sign-in were tried on the PC on 2026-12-31 with the user's own client ID: a new account was made on a throwaway server (`GOOGLE_CLIENT_ID=... node test/dev.js` in `server/`). The user then used it on their own phone at the real address the same day: sign-in, a catch with a photo, saved online, and opening in flight mode all work. The automatic tests use a stand-in that signs the same way.

## Premium: online since 2026-12-31, not on sale yet
30 fish, 300 coins each month, the three Premium items, and two new items in each of five seasons. The user chose the five seasons, and that season items stay when Premium ends.

- `lib/core/seasons.dart` has the days of each season for 2027 to 2029. **Festivals move, so add new years there**, then run `export_rules.dart`. Hari Raya can shift by a day or two; the times are wide enough.
- The server decides everything: `addPremium`, `takePremium` and `checkPremium` in `server/src/rules.js`, the same as in `progress.dart`. Months follow the calendar from the day Premium started. Coins and season items are not lost by staying away from the app.
- When it ends: the three Premium items leave the room, season items and coins stay, no fish is removed, and new fish wait in the collection until there are fewer than 10.
- **There is no payment.** The owner gives Premium by hand, in the server's folder: `node src/premium.js <name> <months>`; without months it only looks. Real payment (Google Play Billing) must call `addPremium` and also handle refunds, renewals and Google's own end dates. It also needs lines in the privacy policy.
- The page is `lib/screens/premium_screen.dart`, from Settings and Decorate. In the test room it can switch Premium off and on.
- The items are drawn in `design/season-art.js`; `node tool/art/export.js live` exports them. Redrawn once on 2026-12-31 at the user's wish (storm, umbrellas, mandarin tree, bunga raya, and a lion head that breathes smoke; the first fierce lion was "too scary", the second too smiling: the third, fierce but not scary, was picked by the user and is in the app; a fourth with fine fur and heavy shading was refused because it did not match the other room items, so keep new items to flat clear colours and simple shapes); not called approved yet. A moving picture is only a see-through sheet over the room (`live_picture_<id>`), so a phone set to less movement shows the lion without smoke.
- Not built: themed tanks, animated extras, catch stats (all in the plan). The page does not promise them.

## Test room
Seven taps on the title "Settings" open a test room: only the fish with a finished drawing (4 now), every item (Premium too), prize and badge, 99,999 coins and 999 tokens. It has its own database (`pizhy-test-4`, filled by `lib/data/test_room.dart`), always says "Test room", and never touches the own room. Its tank is fully green each time it is opened, so cleaning can be tried at any time. The app always starts in the own room. Anyone who knows the taps can open it; nothing there is real. When a new fish is approved, give that database a new name so it is filled again. Take it out, or tie it to the owner's account, in stage 5.

## Tested
On a Windows PC only: 65 automatic tests, 31 server checks, and seven walkthroughs in Chrome with a pretend camera: `tool/try_web.js` (add catches, close fully, reopen with no connection, edit, gallery photo date, language), `tool/try_stage2.js` (care over several days, machine, badges, sharing, sideways) `tool/try_store.js` (buy, move decorations, reopen) `tool/try_test_room.js`, `tool/try_premium.js`, `tool/try_seasons.js` and `tool/try_account.js` (sign in, save online, no signal, sign out and back, delete; needs PostgreSQL and `npm install` in `server/`). Up to three can run at the same time. Room and tank backgrounds match the design.

## Online
Since 2026-12-31 the stage 2 build is at **https://pizhy.mightide.online**, on the user's own server with https. All four walkthroughs passed against it, test room included. Offline use of stage 2 was tested on the PC only; stage 1 was also tested online with the network cut.

- Server details are **not here because this repository is public**. Ask the user for them on a new device.
- The server also runs the user's other sites: touch only Pizhy's own folder and nginx site.
- To put a new version online: ask the user first, run the tests, `node tool/build_web.js`, then copy `build/web` over the old files (leave out `*.map`, `*.symbols` and `.last_build_id`).
- Phones get the new version after every open Pizhy page is closed and opened again.

## Not tested
- The phone's own share menu (Chrome here has none), rubbing the glass and the sideways view on a real phone, and speed with the green film on a budget phone.
- **Any real phone:** live camera, installing, speed, iPhone. The user tried over Wi-Fi with `node tool/serve_web.js --phone` and the phone could not reach the PC; the cause was not found.
- Live camera, installing and offline use need https: use the online address above.
- Malay has not been checked by a Malay speaker.

## Stages
The product plan is laid out by month; these stages are the build order.

1. **Done, not yet tried on a phone:** room, tank, catch log, collection, saved on the device, offline, English and Malay.
2. **Done, not yet tried on a phone:** decorate and store, coins, badges and medals, daily care, streaks, tokens, capsule machine, phone on its side, sharing. The rest of settings moved to stages 3 and 5, because it needs an account.
3. **Online:** Google sign-in, saving online, photo storage, and a server that owns coins, tokens, streak days and capsule prizes. Next: fetch backups to the PC, a lawyer's check of the policy before inviting people.
4. **AI photo check** through the server: match, looks like another fish, refused, no signal. The user chooses the paid AI.
5. **Friends:** visits, follow, likes, feeding, Explore, notifications, reports, account deletion, and a hidden admin screen only for the owner's account.
6. **Selling Premium** (the rest is built) with Google Play Billing, privacy policy, Play Store release.

Android starts when the user is happy with the web app. Until a server part exists, say so in the app or leave it out; never act it out.

## Where each design is
Preview: `node design/serve.js`, then http://localhost:5182/room.html. The previews act things out; nothing there is really saved. Reasons and user decisions: `design/room-notes.md`.

| Design | Files in `design/` | In the app |
| --- | --- | --- |
| Room, tank, swimming | `room.js`, `room-art.js`, `swim.js` | Yes |
| Catch flow, catch card, editing | `catch-flow.js`, `room.js` | Yes, no photo check |
| Collection, basic settings | `room.js` | Yes |
| Decorating and store | `room.js`, `room-art.js` | Yes, except coin packs and paying for Premium |
| Capsule machine | `capsule.js`, `capsule-art.js` | Yes |
| Coins, care, badges, medals | `room.js`, `capsule.js`, `badge-art.js` | Yes |
| Sideways view, sharing | `room.js` | Yes; no name in the picture yet |
| Welcome and sign-in | `room.js` | Yes, without the terms |
| Explore, visits, notifications | `room.js` | No, stage 5 |

## Settled rules for the next stages
- The free starter room has only the aquarium and a table; the tank has only water and sand.
- The capsule machine never uses real money and never gives fish. One token a day for doing both care jobs.
- Fish and length badges need a verified photo, so they stay locked until stage 4.
- Catch-screen coin is orange, room coin is blue.
- Kelah and other protected fish start as released.
- Only the four approved fish are drawn; others show as a generic fish. Toman only drifts.

## Not user-decided
Package id `my.pizhy.app` (permanent once on Play); staying with Flutter for the web app; coins starting fresh at the first sign-in; sign-in before anything else.
