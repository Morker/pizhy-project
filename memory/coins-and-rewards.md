---
name: coins-and-rewards
description: Care gives capsule tokens and streak badges only, never coins; Premium gives seasonal items and monthly coins; moving items cost a lot of coins
metadata:
  type: feedback
---

On 2026-12-31 the user decided how rewards and money fit together:

- **Cleaning and feeding give only capsule tokens and streak badges, never coins.** ("for cleaning and feed just give them token for capsule gacha and streak badge")
- **Premium gives seasonal items and coins every month.**
- **Items that move (a window or a background with animation) cost a lot of coins.** They are the big thing to save for.
- Tokens can never be bought with money or coins (decided earlier).

**Why:** coins should come from catches, badges for catches, and later payment, so the expensive items stay special.

**How to apply:** never add coins to care jobs or streak badges. Mark a moving item `live: true` in `app/lib/core/room_items.dart` and draw it in `design/live-art.js`. The prices so far (1,200 to 3,000) and the badge days (7, 30, 100) were chosen by Claude. On 2026-12-31 the user also chose **five seasons** (monsoon, Chinese New Year, Hari Raya, Merdeka, Deepavali) and that **people keep season items when Premium ends**; the other Premium items and the 30 fish places stop. The ten items themselves were chosen by Claude. Related: [[pizhy-art-style]].
