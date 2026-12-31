# Room and aquarium: design notes

First version, 2026-12-30. The user saw it and said "good job" (2026-12-30). Preview: `node design/serve.js`, then http://localhost:5182/room.html

Files: `room.html`, `room.css`, `room.js` (screens and buying), `room-art.js` (all room art, drawn in code). Reuses `catch-flow.css`, `swim.js` and `assets/` without changing them.

The user asked for (2026-12-30): "literally aquarium in a room, where user can buy table, aquarium shape, background of the room, aquarium light and so on, so they not only designing the aquarium but also the room".

## Decided by the user

- **The basic free room is a plain background with only the aquarium and a table** (2026-12-30). No window, picture, lamp, plant or rug. The aquarium is empty too: only water and sand. Night sky window, calendar, seaweed and rocks stay free, but the user adds them.

## Main choices

1. **Two views.** The room is the main screen. Tapping the glass goes inside the full 9 m x 4 m tank.
   - Inside: the true-scale rule is unchanged (2 px = 1 cm, minimum 32 px, maximum 600 px). Drag to look around, "Whole tank" to see it all, small map, scale bar.
   - Room: every fish is shrunk by the same amount, normally half (1 px = 1 cm), so a big fish still looks big next to a small one. If the largest fish would fill more than 45% of the glass, all fish shrink more. The 32 px minimum and 600 px maximum are applied before shrinking.
2. **Aquarium shape changes the look only.** Everyone keeps the same 9 m tank inside, and no shape changes the 10 / 30 fish limit. Shapes differ in how many fish show at once in the room: fish bowl 4, cube 6, others 10. With more fish than that, they should take turns. Taking turns is **not built** in the preview (it shows the first ones).
3. **Evening room, lit by the aquarium.** The aquarium light colours the wall, table and floor. This keeps the dark look and makes the light worth buying.
4. **Room, furniture and backgrounds are hi-bit pixel art**, to match the fish. Buttons and panels stay clean and modern. No earlier rule covered this.
5. **One fixed spot per kind of item** (one lamp, one corner item, one rug and so on). No dragging in the room, so nothing overlaps badly. Items in the tank can be used together.
6. **Try first, pay later.** Tapping an item puts it in the room at once. Coins are spent only on "Buy". Several items can be tried and bought together, or removed one by one. "Done" with unbought items asks first.
7. **The Store tab opens Decorate**, so there is one place to buy.
8. **The picture frame can show the user's own catch photo.**
9. Tapping the room lamp turns it on or off.
10. The kelong background has no wall, so windows and pictures are hidden with it.

## Catch card (added 2026-12-30, the user asked for it)

- Inside the tank, tap a fish. The card slides up, the fish keeps swimming above it and the view follows it.
- Shows: photo, name, length, verified badge or "From the gallery, no badge", likes, date, weight, bait, method, place, kept or released. Empty fields are left out. A hidden place says "Only you see this".
- "Move to collection" takes the fish out of the tank, with Undo. The catch is not deleted.
- Length is yellow, because yellow is for measuring.
- Only the 70 cm siakap has a photo (the one from the catch flow). Others show a marked empty photo space until there are good photos. All catch details are made up.
- Replaces the old "Catch card" screen in `index.html` if approved. The old one had a Share button; it is left out because the plan does not mention sharing.

## Edit details (added 2026-12-30, the user asked for it)

- Opens from the catch card. Same look and choices as the details step in the catch flow, plus fish, length, weight, place name, date and notes.
- Save stays off until something changed and the values make sense (length 1-600 cm, weight above 0, date not in the future).
- **Changing the fish name** sends the photo to be checked again; the badge is off until then.
- **Changing the name or length of a catch with 10 or more likes** adds "edited" (rule from the plan). The user is told before saving.
- The fish in the tank changes at once and stays where it was.
- Leaving with unsaved changes asks first. Leaving with none just closes.
- "Delete catch" asks first and cannot be undone. "Move to collection" is the gentle choice.

## Visiting friends (added 2026-12-30, the user asked for it)

- **Way in:** from Explore, by tapping a room, an angler's name or "Visit room" on a catch card.
- You arrive in the friend's room, then tap the glass to go inside their tank. No Decorate, no lamp switch, no edit.
- **Feed fish:** +1 coin for both, once a day per friend. The plan only says "daily limit"; once a day per friend is our choice. Feeding again still works but gives no coin.
- **Follow / Following** button in the room. When not following, Follow is the main button; otherwise Feed fish is.
- **Their catch card:** same card with a Like button (tap again to undo). A private bait or place is left out, with one line saying so. "State only" shows just the state.
- **Report** is on each catch (3 reasons, the owner is not told who). **Block** and "Stop following" are under the three dots.
- **When a friend feeds your fish** you see it in your room with +1 and a Visit button. In the preview it appears after you come back from a visit.
- The plan lets users hide the bait, so "Hide the bait from others" was added to Edit details.
- Friends, catches and numbers are made up. No comments, trading or leaderboards.

## Phone on its side (added 2026-12-30, the user asked for it)

- Two ways: a turn button beside the main buttons in the room, and at the top inside the tank, and by itself when the phone is rotated.
- The room is redrawn wider, not stretched: same items, more wall and floor, picture and window moved to the sides.
- Going inside the tank sideways starts with the whole tank on screen. "Real size" zooms in; drag in any direction.
- The catch card, the shop list and the menu sit at the side instead of the bottom. Edit details stays full screen.
- Turning keeps what is open: the fish card, unsaved edits, items being tried on, and where the fish are.
- The menu bar is hidden in the sideways room so the room stays clear; turn upright to get it back. It does show in Explore.
- For the real Android app: the button must lock the direction even if the phone's own auto-rotate is off, and rotating the phone should then take over again. The preview cannot show this; it only follows the browser's shape.
- Only the room, tank, shop, card, edit and Explore have a sideways layout. The collection has one too. The camera is not designed sideways.

## Explore (added 2026-12-30, the user asked for it)

- Two tabs, **Popular** and **Following**, with one search box above both.
- **Popular:** the most liked catches from the last 7 days, with new anglers in between so new people get seen. No rank numbers, because the plan says no leaderboards. Your own catches are left out.
- **Following:** the rooms you follow, then their new catches, newest first.
- **Search:** by angler name or fish, in Malay or English. An empty search offers the four drawn fish. A fish on the plan's list that nobody has shared says so.
- **Each catch is shown in its owner's own tank**, at real size, beside one of their decorations. This gives people another reason to decorate. The fish is our drawing; the photo stays on the catch card.
- Tapping a catch opens its card with Visit room, Like and Report. A private bait or place stays private there too.
- A reported catch disappears from Explore for the person who reported it. For everyone else it follows the plan (hidden after 3 reports).
- Blocked people do not appear in Explore or search.
- "Popular" counts all likes on catches from this week. How long someone counts as a "new angler" is not decided.
- The seven anglers and their catches are made up.

## Notifications (added 2026-12-30, the user asked for it)

- Opened from a bell at the top of the room, with the number of new ones. The bottom menu stays at five.
- The list has only the plan's events: new follower, likes (grouped), new catch from someone you follow, someone fed your fish. "New" on top, then "Earlier". They count as seen once you go back to the room.
- Tapping one opens what it is about: your catch card, their catch card or their room. Back returns to the list. A new follower has a Follow button right there.
- Likes and feeding show the coins they gave. The plan caps like coins at 20 a day, so the real number can be lower than the number of likes.
- Notifications about blocked people, deleted catches and catches you reported are hidden.
- **Phone alerts:** one switch each. The first four are on and the feeding reminder is off, as the plan says. A switch only stops the phone alert; the list still shows it.
- The reminder time (6 pm, only if the fish have not been fed) is a suggestion.
- If the phone itself blocks alerts, the page says so with a button to the phone's settings. New Android phones also ask for permission first; suggestion: ask after the first catch is logged, not when the app opens.
- The lock screen picture shows our wording only. Android decides how alerts really look. It shows the feeding reminder as an example, which appears only if switched on.

## Daily care and the capsule machine (added 2026-12-30, the user asked for it)

The user's words: "gacha feature but not use real money but it makes people open the app daily (cleaning tank, feed fish to prevent the tank dirty and the fish color become pale if hungry also have streak feature for cleaning and feed fish and also they got separate coin/token to gacha / capsule ball machine like japan since our childhood use to use it a lot)".

Files: `capsule.js` (rules, words, screens), `capsule-art.js` (all pixel art), `capsule.css`. All numbers are in `RULES` at the top of `capsule.js`. **The rules, numbers, prizes and names below are Claude's choices. The user confirmed the one token a day, then tried the preview and said "this is goated" (2026-12-30). The other numbers were not discussed one by one.**

**Dirty tank and hungry fish**
- The tank turns green and the fish turn pale over three days, then it stops getting worse. Fish never die or leave.
- Pale is only a colour effect. The fish art and swimming did not change.
- Cleaning: rub the glass with a finger. At 80% the rest clears by itself. "Clean it for me" does it in about a second.
- Only the owner sees it. Friends' rooms, Explore and the shared picture always show a clean tank and full colour.
- A friend feeding your fish brings the colour back, but your own feeding still counts for the streak.

**Streak**
- Cleaning and feeding on the same day adds one day.
- It waits for up to 3 missed days. On the 4th it goes back to the last full week (19 becomes 14; under 7 starts again).
- On the day of the first catch the tank is already clean, so feeding alone earns the first token.

**Tokens**
- 1 token a day for both jobs (**decided by the user on 2026-12-30**), and 2 more on every 7th day. That is 9 a week.
- Pink, square with round corners. The coin is round and blue in the room.
- Tokens cannot be bought with money or coins, and Premium gives none. Prizes cannot be sold, and capsules never contain coins. This must stay true if coins are sold later.
- **Changed by the user on 2026-12-31: care gives no coins at all**, only tokens and the streak badges (7, 30 and 100 days). The preview still shows 5 coins for feeding; the app is right.

**The machine**
- Put in a token, turn the handle (drag it round or tap the button), the capsule rolls out, open it. Leaving halfway keeps the token or the capsule.
- Opened from the pink token in the room. It can also stand in the Corner for free, called Gachapon; tapping it opens it. It is not in the starter room, because the starter room stays plain.
- The capsule colour shows the level.

| Level | Chance | Prizes | Repeats to choose one |
| --- | --- | --- | --- |
| Common | 60 in 100 | Marbles, Conch shell, Clay jar, Plastic stool, Dam haji mat | 3 |
| Rare | 28 in 100 | Standing fan, Old anchor, Congkak, Lanterns, Float board | 5 |
| Epic | 10 in 100 | Phone box, Arcade machine, Rainy evening, Traffic light | 10 |
| Legendary | 2 in 100 | Lighthouse, Firefly river | 20 |

- At least one Epic or Legendary in every 15 capsules. The page says how many are left.
- Something you already have becomes a repeat. Repeats are swapped for a prize the person picks, never for coins.
- In a test of 4,000 pretend players, half had all 16 prizes after about 53 capsules, around 6 weeks of care every day.
- With every prize owned the machine stops taking tokens, so they can be kept for the next set.
- No fish and no fish colours as prizes: every fish in the tank is a real catch.
- Prizes are normal room items. They appear in Decorate only once owned.

**What changed in the room**
- Main buttons are now Clean, Feed, Decorate and turn. The job still to do is highlighted, with a dot. The streak and tokens sit above them. An empty tank keeps the old buttons.
- The one daily reminder covers both jobs and is still off at first.
- New starts: Away for 3 days, Lots of tokens, One day before a full week. On the computer page, "Skip to tomorrow" lets a day pass.

**What the product plan needs if this is approved**
- Add daily care, the streak, tokens and the capsule machine to the features, and tokens to the "server owns coins" rule. The server must decide the day, the token and the prize, so changing the phone's clock or the app gives nothing.
- Decide how care done with no signal counts. Suggestion: count it on the day it was done, if it is uploaded within 3 days.
- The day should change at midnight Malaysia time.
- Store: 16 prizes and the machine are extra items on top of the store list.
- Art: 16 prizes, the machine, capsules, sponge and algae to draw or hire.
- Decide when a new set of prizes comes. A person who plays every day needs one after about 6 weeks.
- Reword "Daily login / feeding your fish" as feeding only.
- Check Google Play's and Malaysia's rules on chance prizes before launch, even though the app is for ages 18 and up.
- Roadmap: this adds work to months 2 and 5.

**Not done:** sound, a history of capsules, prizes in friends' example rooms, testing on a real phone. Malay words need checking.

## A medal for every badge (added 2026-12-30, the user asked for it)

The user's words: "i think every badge has it own medal/badge and color based on rarity design".

| Level | BM | Colour and shape | Badges (drawing) |
| --- | --- | --- | --- |
| Common | Biasa | Silver, round | First catch (hook), First toman (toman), 10 catches (float) |
| Rare | Jarang | Blue, six sides | 5 fish let go (fish and water), 5 kinds of fish (ring of fish), A fish of 80 cm (measuring board) |
| Epic | Epik | Purple, eight points | 25 catches (reel) |
| Legendary | Lagenda | Orange, sunburst | 10 kinds of sea fish (anchor) |

- The levels were chosen by Claude to follow the coins each badge already gave. The coins did not change. Levels are one line in `badge-art.js` (`LEVEL`).
- Each level has its own shape and is always written as a word, so nobody has to rely on colour.
- Legendary is orange, not gold: yellow is only for measuring. The board on the 80 cm medal is yellow for that reason.
- A badge not earned yet shows the same medal in plain navy. Tap any badge to see it big.
- When a badge is earned the medal turns to face you and the fish swims past it. This replaces the blue dial. With several badges the rarest is shown big.
- Medals are smooth drawings, not pixel art, because they are part of the app screens. The toman is the approved art.
- Product plan: add the four levels to the badges part.

## Sharing the room (added 2026-12-30, the user asked for it)

The user's words: "at home i need share button to to share my room with the game title so that user can post it on social media while undirectly promote my app".

- A Share button on the home room makes a picture of the angler's own room with the Pizhy name and tagline under it. Two sizes: Post (1080 x 1350) and Story (1080 x 1920).
- "Show my name" is on at first and can be turned off. The picture never shows where a fish was caught.
- The number is every fish logged, in the tank and in the collection.
- Share opens the phone's own share menu with the picture and a short text ending in #Pizhy. Some apps drop the text, so the name must stay in the picture itself. Save picture is the other choice.
- Browsers allow the share menu only on secure (https) pages. On the Wi-Fi preview it saves the picture instead. The real Android app will not have this limit.
- No coins for sharing for now. A download link or QR code can be added once Pizhy is on Google Play.
- Only the angler's own room can be shared, not a friend's.
- Product plan: add sharing the room to the feature list.

## Trying it on a real phone (added 2026-12-30, the user asked for it)

- `node design/serve-phone.js` shares the preview on the Wi-Fi at port 5183 and prints the address. The phone must be on the same Wi-Fi. Only the files the preview needs are shared, but anyone on that Wi-Fi with the address can open it, so stop it when done.
- `room-phone.html` is the full-screen version of `room.html`. It uses the same files, so changes show after a refresh.

## Catch screens joined to the room (added 2026-12-30, the user asked for it)

- The camera button now opens the approved catch screens over the room. After "See my tank" the new fish swims in from the side of the room's tank, the coins are added and any badge appears. Closing the camera changes nothing.
- **catch-flow.js, catch-flow.css and catch-flow.html are not changed.** `catch-in-room.html` loads them in a frame and `catch-bridge.js` passes the result to the room. If those files change (names like `me`, `go`, `draw`, `S.full`), check the bridge. This is only for the preview; the real app has one set of screens.
- Works only through the preview server, not by opening the file directly.
- The full tank screen lists the fish really in the tank. The chosen one moves to the collection. "Put in the collection" keeps the tank as it is.
- "Who can see the place" starts with the choice made in Settings.
- Coins as in the plan: 20 for a catch, 10 more when verified. The limit of 5 catches a day is not in the preview.
- The camera is upright only. A room on its side turns upright for the catch and turns back after.
- The newest fish is first in line for the room's tank, so it always shows, even in a small bowl.
- A fish without a drawing swims as the plain shape from the catch screens. It counts in the checklist under its name. An unknown fish can be named in Edit details, but that list has only the four drawn fish for now.
- The photo is always the same sample siakap, so any other fish gets "This looks like siakap". Keeping the other name means not verified, as decided.
- The coin is orange in the catch screens and blue in the room. **The user chose on 2026-12-30 to keep the catch screens orange.** Do not change it without asking.

## Earning a badge (added 2026-12-30, the user asked for it)

- The message comes up about a second after returning to your own room, when the new fish is already in the tank. It never shows over the camera, a friend's room or another page; it waits.
- The medal turns to face you and the fish that earned it swims past (see the medals section).
- One catch can earn several badges. They share one message with one coin total.
- Each badge is told once and pays once. It is also added to Notifications, without a number on the bell because it was already seen. No phone alert.
- "See all badges" opens the Badges tab with the new ones on top, marked New until the person goes back to the room.
- A badge now stays earned when a catch is deleted or edited.
- **Decided by the user on 2026-12-30:** fish and length badges need a verified photo (First toman, A fish of 80 cm, 5 kinds of fish, 10 kinds of sea fish). First catch, 10 catches, 25 catches and 5 fish let go count every catch.
- Badges that need it say "Verified catches only" until earned. An unverified catch still joins the tank and collection; it just shows no message for these badges. If the check passes later, the badge comes then.
- "Verified" checks the kind of fish, not its length. A person can still type a longer length on a real photo. The scan would have to check the measuring board to stop that.
- The server must decide who earned what, after the photo check.
- A catch logged with no signal earns its badge after it is uploaded.
- The preview has two starts for this: "Just logged a first catch" and "Just logged a big toman". The coins for logging the catch itself (+20, +10 if verified) are already counted there.

## Moving decorations (added 2026-12-30, the user asked for it)

- Opened from the arrows button inside the tank, or "Move them" in Decorate, under In the tank. Only in your own tank, and only when it has decorations.
- Drag along the sand, and up or down to put something further back or in front. Things in front cover things behind. Nothing floats: everything stays on the sand.
- Flip turns the chosen piece to face the other way. Fish always swim in front of decorations.
- Holding a piece at the edge of the screen moves the view along. "Whole tank" shows all 9 m for bigger moves. Dragging the water still moves the view.
- The fish fade while moving things, so they are not in the way. Tapping does not feed or open cards in this mode.
- Done keeps the new places; Cancel puts everything back as it was.
- **The small tank in the room now uses the same places as the big tank.** Before, each had its own layout. So a second rock shows in the room tank and the house stands a little further right.
- Seaweed comes as three clumps and rocks and corals as two; each moves by itself. Putting a decoration away and back keeps its place.
- Things being tried on can be moved before buying.
- To save per piece: item, number, place along the tank (0 to 900), depth (352 to 394) and flipped or not. Friends must see the same places.
- Not included: changing size, buying two of the same thing, and moving things in the room itself.

## First-time welcome (added 2026-12-30, the user asked for it)

- Steps: welcome with Google sign-in, date of birth, name, then the person's own empty room. No tutorial pages.
- The welcome shows a finished room (the kelong with the boat table) with fish swimming, so people see what theirs could become. The app must ship with this room, because nobody is signed in yet.
- Language can be switched on the welcome. The real app should start in the phone's own language.
- **Age:** 18 or older on the day itself (changed from 13 on 2026-12-31). The next page does not say 18 beforehand, so people are not told what to type. Under 18: no account, the date is not kept, and that phone goes back to the same message if they try again. The build must remember only "too young", not the date.
- The text promises the date is used only to check age. The build and the privacy policy must match. Suggestion: store only "18 or older".
- **Order to settle when building:** Google sign-in comes before the age step here, so a child's Google details must be thrown away at once if they are too young. Asking age first would avoid that.
- **Name:** same rules as in settings. The Google name is never shown or suggested, to protect privacy.
- People who sign out and return go straight to their room. After deleting an account, they start again from the age step.
- The welcome replaces the simple signed-out page. Google's rules for its sign-in button still need checking.
- Location, camera and alert permissions are not asked here; ask at the moment each one is needed.

## Settings (added 2026-12-30, the user asked for it)

- Opened from a gear at the top of the room. To make space, the turn button moved down beside the two main buttons, also in friends' rooms. Inside the tank it stays at the top.
- One page: name, Premium, language, phone alerts, privacy, help, then sign out and delete account at the bottom.
- **Name:** 3 to 20 letters, numbers, dots or underscores, and it must be free. Changing it often is not limited yet; suggestion: once every 30 days.
- **Who sees your catch places** sets the starting choice for new catches (Area, as the plan says). It does not change old catches. This setting is an addition to the plan.
- **Blocked people** can be unblocked here. Unblocking does not follow them again.
- **Sign out** asks first and says everything is safe.
- **Delete account:** says exactly what is lost, needs a tick, and deletes at once. It warns that Premium must be cancelled in Google Play separately. Google Play also asks for a web page where people can request deletion without the app; that page is not made.
- The privacy policy, terms and help pages are links only; the plan lists the first two as still to write.
- Signing out leads to the welcome page (see First-time welcome).
- "joran_kl" is a made-up name.

## Collection (added 2026-12-30, the user asked for it)

- Three tabs: **Catches**, **Fish**, **Badges**. Opened from the Collection tab in the menu bar.
- **Catches:** every catch, in the tank or not. Each fish lies nose to zero on one shared scale with marks at 50 and 100 cm, like on a measuring board. If a catch is longer than the board, all fish shrink by the same amount. Sort by newest (grouped by month) or longest.
- Tapping a catch opens the same catch card. A fish in the tank has "See in the tank"; one outside has "Put in the tank".
- **Full tank:** the app asks which fish to swap out, as the plan says. Nothing leaves the tank without the user picking it. The swapped fish stays in the collection.
- "Move to collection" inside the tank now really puts the fish here, and Undo works.
- **Fish:** the checklist uses the 45 fish in the product plan (the plan's "150" is only an example). Caught fish show a picture, how many and the longest; tap one to see just those catches.
- **No fake shapes:** a fish we have not drawn yet is a name only. The plan wants silhouettes for uncaught fish; they appear only for fish with an approved drawing.
- **Badges:** 8 to start. "First toman" and "10 kinds of sea fish" come from the plan. The other six, and all coin amounts (20 to 150), are suggestions. See Earning a badge for the message. In the real app the server gives the coins, once per badge.
- A badge stays earned even if the catch is deleted later.
- Fish names come from the plan and still need checking, as the plan says.

## Items and prices (suggestions)

Coins unless marked. The plan's ranges were kept: small items about 50-150, backgrounds 400-800.

| Kind | Free starter | Paid | Premium |
| --- | --- | --- | --- |
| Aquarium | Classic | Fish bowl 250, Cube 350, Long and low 450, Curved front 600 | Brass arch |
| Table | Timber table | Steel rack 120, Oil drums 220, Teak cabinet 350, Marble table 450, Perahu 700 | |
| Light | Soft white | Bright blue 120, Sunset 150, Moonlight 150, Plant pink 180 | Two colours |
| Wall | Blue paint | Red brick 400, Kampung planks 450, Woven bamboo 500, Kopitiam tiles 600, Batik 700 | Kelong at dusk |
| Floor | Cement | Wood boards 400, Terrazzo 450, Jetty deck 450, Peranakan tiles 600 | |
| Window | Night sky | Kelong view 150, Paddy field 150, City lights 200 | |
| Picture | Calendar | Wall clock 80, Your catch 100, Wau bulan 150 | |
| Lamp | | Floor lamp 100, Bamboo torches 120, Rattan lamp 150 | |
| Corner | | Snake plant 60, Ice box 80, Monstera 100, Fishing rods 150 | |
| Rug | | Round rug 80, Mengkuang mat 100, Batik rug 150 | |
| In the tank | Seaweed, River rocks | Pink coral 100, Orange coral 100, Sampan 300, Kampung house 600 | |

## What the product plan needs if this is approved

- **The aquarium:** add the room as the main screen, the two views, the room's fish scale, and how many fish each shape shows.
- **Store at launch:** the plan says about 20 free and 30 paid items. This list has 9 free, 42 paid and 3 Premium, so either add free items or change the numbers.
- **Premium:** add Premium room items. Decide what happens to them when Premium ends (suggestion: the item goes back to the last owned one).
- **Art production:** the art here is a code-drawn stand-in at one art pixel = 2 screen units. Final art to draw or hire: 6 aquariums, 6 tables, 7 walls, 5 floors, 4 window views, 4 pictures, 3 lamps, 4 corner items, 3 rugs. Lights are code, not drawings.
- **Friends' visits:** visitors arrive in the friend's room first, then tap the glass.
- **Themed tanks** (river, mangrove, reef): decide whether they are only the inside view, or change the room too.
- **Coin packs:** the plan has prices but not how many coins each gives.
- **Roadmap:** the room adds work to months 2 and 5.

## Not done

- The old visit screen showed number of catches and species found; ours shows fish and likes. The full collection of a friend is not designed.
- Search in the collection, and sharing or exporting it.
- Pinch to zoom inside the tank; there is a button instead.
- Changing the photo of a catch. The edit screen lists only the four approved fish; the real app should open the full fish list from the catch flow.
- Weather and spot type (river, lake, pier and so on) from the plan are not separate fields; notes cover them for now.
- Toman only drifts because its swimming is not made yet.
- Not tested on a real phone. Malay words need checking by a Malay speaker.
