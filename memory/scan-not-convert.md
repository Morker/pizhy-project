---
name: scan-not-convert
description: "Decided 2026-12-30: the app does not convert photos to pixels; the user picks the fish, a scan verifies it, and the hand-drawn sprite goes in the tank"
metadata:
  type: project
---

On 2026-12-30 the user decided that users' photos are not converted into pixel fish. The scan only detects what fish it is, mainly to verify. The user still selects the fish name and enters the details before it goes into the aquarium.

**Why:** the user proposed it after seeing the converter results. It also gives every fish the approved quality and removes the riskiest part of the build.

**How to apply:**
- The tank always shows our hand-drawn sprite of the chosen species, sized to the typed length. Species not drawn yet show as a generic fish.
- Scan matches: added, with a verified badge if it came from the in-app camera. Looks like another fish: ask "change it?", they can keep their choice without a badge. Not a fish or unsafe: refused. No signal: added now, checked later.
- Never block a catch on a mismatch.
- Don't develop converter/ further; use its measuring code only to help draw new species. Drawing species is now the main work: see [[approved-fish]] and [[fish-design-accuracy]].
