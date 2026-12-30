---
name: fish-swim-animation
description: "Approved swimming animation for Pizhy fish (2026-12-29): smooth sub-pixel motion, every fin moves; keep it this way"
metadata:
  type: feedback
---

On 2026-12-29 the user approved the swimming animation in pizhy-art/out/swim.html ("its quite nice keep this way"), shown with the siakap merah, siakap and peacock bass.

**Why:** the first version moved in whole art pixels with fins fixed to the body. The user asked for smooth, pleasing movement and moving fins.

**How to apply:** use this motion as the standard for all fish and for the Flutter version; don't change its feel unless asked. Source: pizhy-art/swim-template.html, built by swim-build.js from the body and fin layers that render() in fish.js returns. Key traits: positions finer than one art pixel, body wave growing toward the tail, turns where the head leads and the tail follows, easing before turns, pectorals paddling, spiny dorsal folding at speed, soft dorsal and anal rippling, pelvics swaying, tail rays opening and closing. Fish with a different fin set (shark, catfish) need extra setup. Related: [[pizhy-art-style]], [[fish-design-accuracy]].
