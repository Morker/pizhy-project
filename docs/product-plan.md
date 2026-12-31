# Pizhy – Product Plan

Dec 8, 2026 · @Morvomi

## Overview

Pizhy (pronounced "pee-zee") is an Android app that turns every catch into a pixel-art fish swimming in the angler's own virtual aquarium. It launches in Malaysia, covers freshwater and saltwater fish, and is built by one developer over 6 months.

- **Who it's for:** Malaysian anglers aged 18+ for the first launch, from kolam pancing regulars to river and boat anglers.
- **Core loop:** catch a fish → snap it and pick its name → the scan checks it → that species' pixel fish joins your tank → tap it for the catch card → friends like it, feed it and follow you.
- **Store listing:** "Pizhy – Pixel Fishing Aquarium", so the spelling is easy to find.
- **Goal for the first 3 months after launch:** prove the idea with about 100 users. Revenue is not the goal yet.

## Core decisions at a glance

Every decision below is settled for v1; later sections give the detail.

| Area | Decision |
| --- | --- |
| Platform | Android only (Android 8+), iOS later from the same Flutter code |
| Market | Malaysia; Bahasa Melayu + English |
| Waters | Freshwater and saltwater |
| Art style | Hi-bit modern pixel art for the fish (9-tone shading, soft outline, scale and fin detail, tail animation); the app UI around it is clean and professional, not pixel-styled |
| Photo → fish | The user picks the fish name; an AI scan checks the photo against it; a hand-drawn sprite of that species joins the tank. Photos are not converted (changed 30 Dec 2026) |
| Sign-in | Google Sign-In only; ages 18+ for the first launch (changed 2026-12-31 from 13+) |
| Tank | Huge scrollable tank at real scale (9 m × 4 m, about 3 shark-lengths wide; 2 px = 1 cm of fish); 10 fish free, 30 premium; collection book doubles as species checklist |
| Social | Public tanks; follow (one-way), like each catch, feed friends' fish; no comments, trading or leaderboards |
| Privacy | Location optional; precision chosen per catch (area name by default); bait and location hideable per catch |
| Anti-cheat | Verified badge when an in-app camera photo matches the chosen fish, photo date + duplicate checks, AI check on gallery uploads and reported catches, user reports |
| Money | Premium RM9.90/month or RM79/year; coins (bought or earned) for decorations |
| Stack | Flutter + Flame + our own server on PostgreSQL or Supabase (changed 2026-12-31) |
| Play account | Personal (12-tester closed test required) |
| First users | Malaysian fishing Facebook groups and TikTok creators |

## Catch to pixel fish

The user picks the fish name and an AI scan checks it against the photo; the tank then shows our hand-drawn sprite of that species. This replaced converting each photo into pixel art on 30 December 2026.

*Diagram: The angler picks the fish; the scan checks it (catch to pixel fish · 4 steps, 2 exceptions)*

1. The angler snaps the catch, or picks a photo from the gallery.
2. They choose the fish name and type the length.
3. The scan checks the photo against the chosen name.
4. The hand-drawn fish for that species joins the tank, sized to the typed length (2 px = 1 cm).
5. The real photo stays on the catch card.

**What the scan does.** One AI call checks three things: does the photo match the chosen fish, is it a fish at all, and is it safe to show.

| Scan result | What happens |
| --- | --- |
| Matches the name | Fish is added, with a verified badge if the photo came from the in-app camera |
| Looks like another fish | The app asks, e.g. "This looks like siakap merah. Change it?" The user can keep their choice, but gets no badge |
| Not a fish, or unsafe | Photo is refused |
| No signal | Fish is added now and checked later; no badge until then |

A mismatch never blocks the catch, because the scan will sometimes get local fish wrong. User choices and corrections are saved as labelled data, so an own Malaysian-fish model could replace the paid API later.

**Fish not drawn yet.** A species without an approved sprite, or "unknown", shows as a simple generic fish.

**Premium upgrade.** Premium users get extra animation: blinking eyes, fin flutter and special swimming styles. Sprite size is the same for everyone, because it comes from the fish's real length.

**Trade-off.** Two fish of the same species and length look the same in the tank. The photo and catch card make each one personal.

## Catch logging

The photo, fish name and length are required; every other field is optional and editable later.

| Field | Input | Notes |
| --- | --- | --- |
| Photo | In-app camera or gallery | Camera photo that matches the fish name = verified badge |
| Species | Picked by the user from a list | The scan checks it against the photo; "unknown" is allowed |
| Length (cm) | Typed by the user | Required; sets the sprite's size in the tank |
| Weight (kg) | Typed by the user |  |
| Bait / lure | Pick from list or type | Hideable |
| Method | Casting, jigging, trolling, bottom fishing, other |  |
| Spot type | River, lake, pond, sea, pier, boat, kolam pancing |  |
| Location | Optional; precision chosen per catch | Hideable |
| Weather / tide | Optional pick |  |
| Released or kept | Toggle | Protected species default to released |
| Date and time | Auto-filled from the photo | Editable |
| Notes | Free text |  |

**Location privacy.** Sharing a location is optional. When shared, the angler picks the public precision each time: exact pin, area name (default, e.g. "Tasik Kenyir") or state only. The exact pin is always stored privately for the angler's own stats.

**Offline.** Catches can be logged with no signal. The photo and details are saved on the phone, then uploaded when back online. The fish joins the tank straight away and is scanned later; it has no verified badge until then.

**Protected species.** When the species is protected or catch-and-release only (e.g. Kelah in some rivers, some sharks and rays), the app shows a friendly "please release" note and tags the catch as released. It never blocks the catch.

**Editing and deleting.**

- Details can be edited anytime. Changing species or size after the catch has 10+ likes adds a small "edited" tag.
- Deleting a catch removes it from the tank, checklist and likes.
- Users can delete their whole account in the app (Google Play and PDPA requirement).

## The aquarium

Each user gets one free tank showing up to 10 fish; every catch is kept forever in the collection book, whether or not it is on display.

**Tank size and camera.** The tank is huge: 9 m wide and 4 m deep at real scale (1800 × 800 px), where 2 pixels equal 1 cm of fish. That is about 3 times the length of a 3 m shark, so even the biggest catch has room to swim, and a 30 cm tilapia looks small beside it. The screen shows only part of the tank: drag to pan, pinch to zoom out to the whole tank or in for detail, and tap a fish to have the camera follow it. A mini-map in the corner shows where you are.

**Capacity and swapping.** Free tank: 10 fish. Premium: 30 fish plus extra themed tanks. When the tank is full, a new catch triggers a prompt: "Add Toman to your tank? Pick a fish to move to your collection." No fish is ever removed without asking.

**Fish size.** Every fish is drawn at its real length, 2 pixels per cm, so a 78 cm Toman is 156 px long and a 3 m shark 600 px. Fish under 16 cm are kept at 32 px so they stay visible; fish over 3 m are capped at 600 px, so every fish is at most a third of the tank's width.

**What you can do in the tank.**

- Watch fish swim, with tail animation and gentle bobbing
- Tap a fish to open its catch card (species, size, bait, method, location, date, released or kept, likes, verified badge)
- Tap the water to drop food; fish swim to it
- Drag decorations to place them (in decorate mode, so dragging doesn't pan the camera)
- Claim the daily login reward

**Tank types.** The free tank mixes freshwater and saltwater fish. Premium themed tanks (river, mangrove, reef) accept only matching fish.

**Collection book and species checklist.** The book lists every catch and doubles as a checklist of Malaysian species, e.g. "23 / 150 caught", with silhouettes for species not yet caught. Badges reward milestones such as "First Toman" or "10 saltwater species", and each badge gives coins.

**Performance.** The tank must run smoothly on budget Android phones. Only the part of the tank on screen is drawn, and even a 600 px shark is a small image for a phone.

## Species catalogue

The catalogue lists 45 fish that Malaysian anglers commonly catch, and the scan and sprite work start from it. Each sprite is drawn to tell its fish apart from the lookalikes named in its row.

| Water | Malay name | English name | Lookalikes | Sprite status |
| --- | --- | --- | --- | --- |
| Freshwater | Toman | Giant snakehead | Haruan | Redraw from photo |
| Freshwater | Haruan | Striped snakehead | Toman | Not started |
| Freshwater | Sebarau | Hampala barb | Tengas, kelah | Not started |
| Freshwater | Kelah | Malaysian mahseer (catch-and-release in many protected waters) | Tengas, sebarau | Not started |
| Freshwater | Tengas | Tengas mahseer | Kelah, sebarau | Not started |
| Freshwater | Baung | Bagrid catfish | Patin, keli | Not started |
| Freshwater | Patin | Pangasius catfish | Baung | Not started |
| Freshwater | Keli | Walking catfish | Baung | Not started |
| Freshwater | Lampam sungai | Tinfoil barb | Lampam jawa | Not started |
| Freshwater | Lampam jawa | Silver barb | Lampam sungai | Not started |
| Freshwater | Jelawat | Sultan fish | Lampam sungai | Not started |
| Freshwater | Kalui | Giant gourami |  | Not started |
| Freshwater | Tilapia | Red / black tilapia |  | Not started |
| Freshwater | Puyu | Climbing perch |  | Not started |
| Freshwater | Belida | Clown knifefish |  | Not started |
| Freshwater | Peacock bass | Peacock bass (introduced) |  | Drawn (photo-measured) |
| Freshwater | Bawal air tawar | Pacu (pay ponds) |  | Not started |
| Freshwater | Red-tail catfish | Red-tail catfish (pay ponds) |  | Not started |
| Freshwater | Arapaima | Arapaima (pay ponds) |  | Not started |
| Brackish | Siakap | Barramundi | Siakap merah | Drawn (photo-measured) |
| Brackish | Siakap merah | Mangrove jack | Siakap, jenahak | Drawn (photo-measured) |
| Brackish | Jenahak | Golden snapper | Ikan merah, siakap merah | Not started |
| Brackish, sea | Kerapu | Grouper | Ikan merah | Not started |
| Brackish | Senangin | Threadfin | Kurau | Not started |
| Brackish | Gelama | Croaker |  | Not started |
| Brackish | Duri / belukang | Sea catfish | Sembilang | Not started |
| Brackish | Sembilang | Eel-tailed catfish | Duri / belukang | Not started |
| Brackish | Kitang | Spotted scat |  | Not started |
| Brackish | Bulan-bulan | Tarpon |  | Not started |
| Sea | Tenggiri | Spanish mackerel | Alu-alu | Not started |
| Sea | Talang | Queenfish | Cupak / GT | Not started |
| Sea | Cupak / GT | Trevally / giant trevally | Talang | Not started |
| Sea | Aya | Longtail tuna | Tongkol | Not started |
| Sea | Tongkol | Kawakawa | Aya | Not started |
| Sea | Ikan merah | Red snapper | Jenahak, kerapu | Redraw from photo |
| Sea | Ketambak | Emperor |  | Not started |
| Sea | Kerisi | Threadfin bream |  | Not started |
| Sea | Kurau | Fourfinger threadfin | Senangin | Not started |
| Sea | Kembung | Indian mackerel | Selar | Not started |
| Sea | Selar | Scad | Kembung | Not started |
| Sea | Bawal putih / hitam | Silver / black pomfret |  | Not started |
| Sea | Alu-alu | Barracuda | Tenggiri | Not started |
| Sea | Layaran | Sailfish (catch-and-release) |  | Not started |
| Sea | Yu | Sharks (several species) |  | Redraw from photo |
| Sea | Pari | Stingrays |  | Not started |

The names come from general knowledge and have not been checked against a source. Local names vary by state, and scientific names still need confirming before the scan is tested.

## Social

Tanks are public by default and social features stay light in v1: follow, like each catch and feed friends' fish, with no comments, trading or leaderboards.

- **Following:** one-way, no approval, like Instagram.
- **Likes:** on each catch, not the tank. A tank's total is the sum of its catches' likes.
- **Following feed:** new catches from people you follow.
- **Explore:** popular catches this week and new anglers.
- **Search:** by username or species ("Toman").
- **Visiting a tank:** look, tap fish for catch cards, like catches, follow, and feed their fish. The owner sees "Ali fed your fish!" and both get +1 coin, with a daily limit.
- **Per-catch privacy:** bait and location can be hidden on any catch, even in a public tank.

**Not in v1:** comments, trading, gifting decorations, leaderboards, and browsing tanks by area (could come later as an opt-in feature).

**Notifications.**

| Event | Default |
| --- | --- |
| New follower | On |
| Likes on your catches (grouped, e.g. "5 people liked your Siakap") | On |
| New catch from someone you follow | On |
| Someone fed your fish | On |
| Daily "your fish are hungry" reminder | Off (user opts in) |

## Anti-cheat and moderation

Four layers keep catches honest and photos safe, with paid AI checks used only where the risk is.

| Layer | What it does | When it runs |
| --- | --- | --- |
| Verified badge | Photos taken with the in-app camera that match the chosen fish get a check mark | Every camera photo |
| Basic checks | Photo date (EXIF) and duplicate-photo detection | Every photo |
| AI fake check | Reverse image search + AI-generated image detection | Gallery uploads and reported catches only |
| Community reports | Users flag a suspicious or inappropriate catch | Any time |

**Photo screening.** The same AI call that checks the species also asks "is this a fish?" and runs a safety check (nudity, violence). Non-fish or unsafe photos are refused.

**Reports.** A catch reported by 3 different users is hidden until reviewed. A simple admin screen inside the app, visible only to the owner's account, lets you approve or remove it.

**Blocking.** Users can block other users. Google Play requires reporting and blocking for apps with user-generated content.

**Coin farming.** The cap of 5 coin-earning catches a day removes most of the reason to post fake catches.

## Monetization

Pizhy earns from a premium subscription and from coins spent on decorations; there are no ads.

**Premium: RM9.90/month or RM79/year.**

- More fish on display: 30 instead of 10
- Seasonal items: two room items in each of five seasons, only for people who have Premium in that season, and theirs to keep (decided 2026-12-31). Monsoon: storm window, umbrellas. Chinese New Year: lion head that breathes smoke, mandarin tree. Hari Raya: Raya eve window, ketupat. Merdeka: Jalur Gemilang, bunga raya. Deepavali: brass oil lamp, kolam
- Themed tanks: river, mangrove, reef
- Animated extras: blinking eyes, fin flutter, special swimming styles
- Catch stats: best bait, best spots, personal records
- +300 coins each month

The collection book is never limited on the free tier.

**Coin packs.**

| Pack | Price |
| --- | --- |
| Small | RM4.90 |
| Medium (bonus coins) | RM9.90 |
| Large (bigger bonus) | RM19.90 |

**Earning coins for free.**

| Action | Coins | Limit |
| --- | --- | --- |
| Log a catch | +20 | 5 catches a day |
| Verified catch (in-app camera, scan matches) | +10 bonus | Same 5 a day |
| Likes received | +1 each | 20 coins a day |
| Feeding a friend's fish | +1 (both sides) | Daily limit |
| Badge earned | Varies | Once per badge |
| Premium monthly bonus | +300 | Monthly |

**Changed 2026-12-31: cleaning and feeding give no coins.** Doing both on a day gives a capsule token, and 7, 30 and 100 days in a row give a badge. Tokens can never be bought.

**Moving items** are the big things to save coins for: Fishing boats 1,200, City train 1,500 and Fireworks 2,000 for the window, and the Waterfall wall for 3,000.

**Store at launch.** About 20 free starter decorations and 30 paid ones. Small items cost about 50–150 coins; backgrounds about 400–800. Malaysian themes lead the catalogue: sampan, kelong, kampung house, kolam pancing. A rare "shiny" fish effect (golden outline, sparkle) is a store item, not a premium perk.

## Tech stack

Flutter + Flame on the phone and one small Node.js server on PostgreSQL behind it. **Changed 2026-12-31:** this replaces Firebase, which needs a bank card for photo storage and server code. The server runs on our own PostgreSQL or on Supabase.

| Part | Choice | Why |
| --- | --- | --- |
| App framework | Flutter (Dart) | One codebase; iOS later without a rewrite |
| Aquarium scene | Flame (Flutter 2D engine) | Sprites, swimming paths, tap detection, pan and zoom camera over the 9 m tank |
| Sign-in | Google Sign-In, checked by our server | One tap; no passwords to secure |
| Database | PostgreSQL (our own, or Supabase) | The app saves on the phone first and sends later |
| Photo storage | Our server's disk, or Supabase Storage | Catch photos, at most 2000 px |
| Server logic | Our Node.js server | AI calls, moderation, coin balance, report counting |
| Fish sprites | Hand-drawn per species, shipped with the app | Same approved quality for every catch; work offline |
| Species scan + photo screening | Vision AI API (e.g. Gemini, called by our server) | One call returns whether it matches the chosen fish, the likely species, "is it a fish?" and the safety result |
| Fake-photo check | Reverse image search API (e.g. Google Cloud Vision web detection) | Gallery uploads and reported catches only |
| Payments | Google Play Billing | Subscription + coin packs |
| Notifications | Firebase Cloud Messaging |  |
| Monitoring | Firebase Analytics + Crashlytics | Usage metrics and crash reports |

**Rule: the server owns coins.** Coin balances, purchases and rewards are changed only by the server, never by the app directly. Otherwise a modified app could give itself coins.

**Admin screen.** A hidden screen in the app, unlocked only for the owner's account, handles reported catches.

## Art production

Each species is drawn once from a good reference photo, a hired pixel artist makes what people look at most, and asset packs fill the rest.

**Style rules (all assets).** Hi-bit modern pixel art, chosen on 8 December 2026 from four test styles: hue-shifted ramps of up to 9 tones per part, a soft selective outline instead of a solid black one, clean silhouettes with no stray pixels, scale dots and fin rays, a hand-patterned eye, and a 2-frame tail animation. The approved siakap, siakap merah and peacock bass sprites set the quality bar. The app's screens stay clean and professional; only the fish, tank and decorations are pixel art.

| Asset | Source | Quantity at launch |
| --- | --- | --- |
| Fish sprites | Drawn per species from measurements of a clean side-view photo, then shown at each catch's real length | 30–50 most-caught Malaysian species + 1 generic fish |
| Tank backgrounds | Hired pixel artist | Free tank + river, mangrove, reef themes |
| Showcase decorations (sampan, kelong, kampung house, kolam pancing) | Hired pixel artist | About 10 |
| Filler decorations (rocks, plants, coral, bubbles) | Asset packs, recoloured to the palette | About 40 |
| App icon and store graphics | Hired pixel artist | 1 icon + store screenshots |

Pixel artist rates in Malaysia and Southeast Asia run roughly RM30–150 per sprite, more for animated pieces. Get quotes once the species list is final.

## Six-month roadmap

The build runs in six one-month phases, starting with the species scan and the first fish sprites so the riskiest parts are proven first.

*Diagram: The riskiest pieces, the scan and the sprites, are proven in month 1 (six-month roadmap · 6 phases, 2 gates)*

Gate: scan works, first sprites approved\
Gate: all features in, stable enough for testers\
Month 1 · Scan and first fish · Google Sign-In, camera · Pick a fish, scan checks it · First species drawn\
Month 2 · The tank · Flame tank, swimming · Tap fish for catch card · Feeding, collection book · Test on a low-end phone\
Month 3 · Catch logging · All catch fields, offline · Location privacy per catch · Species checklist, badges · Protected-species note\
Month 4 · Social · Profiles, follow, likes · Feed, Explore, search · Visit and feed friends' fish · Reports, block, admin · Start recruiting testers\
Month 5 · Money · Coins, store, decorations · Premium subscription · Themed tanks, notifications · Privacy policy, terms\
Month 6 · Beta, launch · Closed test, 30–50 testers · Fixes from feedback · Store listing, BM + EN · Launch on Google Play

Month 1 ends with a gate: if the scan isn't reliable on real Malaysian catch photos, or the first sprites aren't approved, fix that before building anything else. Drawing more species continues alongside every later month. Tester recruiting starts in month 4 so the 14-day closed test can begin early in month 6. Month 6 starts only once every feature is in and stable, and public launch needs at least 12 testers opted in for 14 days.

## Beta and launch

The closed beta in month 6 doubles as Google Play's mandatory test for new personal developer accounts.

**Google Play requirement.** Personal accounts created after 13 November 2023 must run a closed test with at least 12 testers, opted in continuously for 14 days, before applying for production access ([Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)). Organization accounts are exempt; Pizhy uses a personal account.

**Beta plan.**

- Recruit 30–50 testers from Malaysian fishing Facebook groups starting in month 4, so at least 12 stay active for the full 14 days.
- Run the closed test for at least 3 weeks to leave room for fixes without restarting the clock.
- Collect feedback on the scan and the pixel fish first; they are the headline features.

**Getting the first users.**

- Post in Malaysian fishing Facebook groups, showing real members' catches beside their pixel fish.
- Reach out to TikTok fishing creators; a catch joining the tank as a pixel fish is a natural short video.
- Beta testers become the first public tanks, so Explore isn't empty on launch day.

**Store listing.** Title "Pizhy – Pixel Fishing Aquarium", in English and Bahasa Melayu, with screenshots of a full tank and a catch card. Before launch, check that the name and social handles are free.

## Success metrics and running costs

Success in the first 3 months after launch means about 100 users, with roughly 30 of them logging catches every week.

| Metric | Suggested target (3 months after launch) | Why it matters |
| --- | --- | --- |
| Sign-ups | 100 | The expected audience size |
| Weekly active anglers logging a catch | About 30 | Main metric: proves people come back to log |
| Catches where the scan matches the chosen fish | Track; aim for most | Tests the headline feature |
| Catches shown as the generic fish | Track; aim for few | Shows which species to draw next |
| Users still active 4 weeks after sign-up | Track | Shows whether the tank keeps people engaged |
| Paying users (premium or coins) | First few | Validates that people will pay, not revenue |

Firebase Analytics tracks all of these with no extra tools.

**Running costs at about 100 users (approximate).**

| Item | Cost |
| --- | --- |
| Google Play developer registration | USD 25, one time |
| Server and database | Our own server is already paid for; Supabase has a free plan, limits not checked |
| Species scan + safety AI calls | A few ringgit a month at a few hundred photos |
| Reverse image checks | Gallery uploads and reports only; likely within free monthly quota |
| Pixel artist | One-off; quote after the species list is final |

Google Play keeps a share of subscription and coin-pack revenue; check the current service fee in Play Console before setting final prices.

## Risks and open items

The biggest risks are the scan's accuracy on local fish and the number of species to draw, which is why both start first.

| Risk | Fallback |
| --- | --- |
| Too few species drawn by launch | Draw the most-caught fish first; show the rest as a generic fish and add them after launch |
| The scan is wrong often for local fish | The user's choice always stands, only the badge depends on the scan; corrections become training data for an own model later |
| One developer, 6 months: scope slips | Cut in this order: themed tanks, feeding friends' fish, badges. Never cut the scan or offline logging |
| Beta testers drop out before 14 days | Recruit 30–50 testers, not 12 |
| Fake catches or coin farming | Daily coin cap, verified badge, AI checks, reports |
| Anglers fear exposing their spots | Location optional, area-level by default, hideable per catch |
| Tank stutters on budget phones | Draw only the visible part of the tank; test on a low-end Android 8 device from month 2 |

**Open items.**

- [ ] Final list of the 30–50 launch species, with Malay and English names
- [ ] List of protected and catch-and-release species in Malaysia
- [ ] Decide what happens when a catch logged offline later turns out not to be a fish
- [ ] Pick the species scan and reverse image APIs after testing them on real Malaysian catch photos
- [ ] Get quotes from pixel artists
- [ ] Check "Pizhy" social handles and domain
- [ ] Write the privacy policy (PDPA) and terms of use before the beta
