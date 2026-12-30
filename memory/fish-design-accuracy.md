---
name: fish-design-accuracy
description: "Rule for every Pizhy fish sprite: side-view shape must match the real species exactly, colour effort at least the 2026-12-10 hi-bit v2 level"
metadata:
  type: feedback
  modified: 2026-12-10T09:56:10.982Z
---

Whenever designing or redesigning any fish for Pizhy, the side-view shape must be 100% true to the real species. Colour and shading must be at least as good as the hi-bit v2 style from 2026-12-10, or better.

**Why:** the user said this explicitly on 2026-12-10 ("please remember thissssss"). Two siakap drafts drawn from memory looked "off" (too slim, wrong head and fins). A green toman also had the wrong colours. The user notices anatomy and colour mistakes right away.

**How to apply:**
- Before drawing, find a GOOD reference photo. The user rejected tilted and in-water aquarium shots and a fish lying on a deck. A good reference is a clean, flat, straight side view of the whole adult fish, ideally cut out on a plain white background, with every fin visible and nothing at an angle. The user's own siakap reference, kept in pizhy-art/ref/siakap-ref.png, is the standard. Search for "<species> side view white background" (fishmonger and seafood product shots work well). If nothing that clean turns up, ask the user for a photo before drawing.
- **Hard pass/fail, checked before showing the user any photo:** (1) the fish is straight, in a true side view, and (2) the background is plain. If either fails, don't offer it, not even as "nearly" or "best available". On 2026-12-30 I offered a tilted aquarium photo of a toman and the user replied "please read the rule, the fish must be straight from side view and plain background". If nothing passes, say so and ask the user for a photo.
- Use the photo ONLY for measurements, never as the art itself. On 2026-12-10 I used the photo's pixels directly as the outline. The user called the result "so bad": the white belly merged with the white background, so the bottom edge came out ragged, and it looked like a shrunken photo instead of the house style. Instead, read the photo with pizhy-art/pngread.js and measure the top and bottom edges every 5–10 px. Treat a faint grey band under the belly as shadow, not fish. Also measure fin tips and bases, the eye, the gill edge and the mouth, and sample the colours. Then write smooth curves through those points (Catmull-Rom → cubic Bezier, as in the siakap entry in fish.js). Render with the same pipeline and style as the other fish: clean selective outline, shading bands, scale pattern, fin rays.
- Always check with a side-by-side page (pizhy-art/out/compare.html: photo mirrored above the sprite at 4×) and look closely at the belly, fins and head before showing the user.
- Use real adult colours, not juvenile ones. Note which fins are dark or pale and the eye colour.
- Keep the [[pizhy-art-style]] renderer features: 3D-style lighting, scale pattern, fin rays, gill and preopercle lines, an amber or species-correct eye, and selective outline. Render big enough for detail (siakap showcase is 140 px = 70 cm at 2 px/cm).
- Show the result next to the reference photo or measurements, and say what was checked.
