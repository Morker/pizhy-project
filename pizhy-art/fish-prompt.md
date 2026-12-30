# Pizhy fish sprite prompt

Copy everything below the line into a new chat. Fill in the three `[ ]` fields and attach a reference photo if you have one.

---

Design a pixel-art fish sprite for **Pizhy**, a fishing-log and virtual-aquarium app from Malaysia. It must match the existing Siakap sprite in quality and style.

**Fish:** [Malay name / English name / scientific name, e.g. Toman / Giant snakehead / Channa micropeltes]
**Length to draw:** [cm, e.g. 70]
**Reference photo:** [attached / "find one"]

## 1. Reference photo (most important)

- Use a **clean, flat, straight side view of the whole adult fish**, ideally cut out on a plain white background, with every fin visible and nothing at an angle.
- Do **not** use aquarium shots, underwater shots, tilted fish, fish held in hands, or fish lying on a deck.
- If I attached a photo, use it. If not, search for "<species> side view white background" (fishmonger and seafood product photos work well). Show me the photo you picked before you draw. If you can't find a clean one, ask me for a photo.
- Use adult colouring, not juvenile.

## 2. Tell-apart details (do this before drawing)

Many fish share the same basic body plan. What separates them is usually one or two small features. Those must be correct and visible in the sprite, or users won't recognise their catch.

- **Name the lookalikes:** list the fish this species is most often confused with in Malaysia. Examples: siakap vs siakap merah, patin vs baung, sebarau vs kelah, toman vs haruan, ikan merah vs kerapu.
- **List 3–5 tell-apart features** that separate this fish from each lookalike. Check them against the photo and a reliable source (FishBase or a museum or fisheries page), not memory. Look at:
  - dorsal fin: one continuous fin, or a spiny and a soft part with a notch; spine count; which spine is tallest
  - tail: rounded, square, notched or forked; the shape of the lobes
  - mouth: size, which way it points (up, straight or down), which jaw sticks out, how far back it reaches; lips
  - barbels: how many, how long, where they start
  - extra fins: adipose fin, finlets
  - head profile: straight, dipped or humped forehead; snout length
  - markings: bars, blotches, eye-spots, stripes; their count and exact position
  - scales: large, small or none; lateral line shape
  - eye: size and position
- **Write the list down** and show it to me with the reference photo before you draw.
- **Make them readable at sprite size.** At 2 px per cm a 30 cm fish is only 60 px long, so a barbel, notch or spot can be under 1 px and vanish. Make each tell-apart feature just big enough to read:
  - a barbel or other thin feature: at least 1 px wide and 2 px long
  - a notch: at least 1 px deep
  - a spot: at least 2 × 2 px

  Keep its position and count exactly right. Never make parts that don't tell the fish apart bigger.
- If a tell-apart feature and an exact measurement conflict at sprite size, the tell-apart feature wins. A fish that reads as the right species beats a perfectly scaled one that looks like its lookalike.

## 3. Use the photo ONLY for measurements, never as the art

Do not trace or downscale the photo's pixels into the sprite. A white belly merges with a white background, the edge comes out ragged, and the result looks like a shrunken photo instead of pixel art.

Instead, read the photo and **measure** these, with the fish facing left as photographed:

- **Outline:** the top and bottom edge of the body every 5–10 px, from the snout to the base of the tail. A faint grey band under the belly is shadow, not fish.
- **Head:** snout tip, upper and lower jaw (which one sticks out), the mouth line and how far back it reaches.
- **Head features:** eye centre and size, the gill-cover edge curve, and the preopercle (cheek bone) line.
- **Each fin:** where its base starts and ends, its tip points and the shape of its outer edge. That means the spiny dorsal (every spine tip), soft dorsal, tail (lobes and rear edge), anal, pelvic and pectoral fins.
- **Lateral line:** its path.
- **Proportions as % of body length:** body depth, head length, depth of the tail base, eye size.
- **Colours:** sample them from the photo (back, upper side, mid side, lower side, belly, head, cheek, jaw, eye, and each fin at its base and tip). Note which fins are dark, pale or see-through, and whether fin edges are darker or lighter than the base.

Write down the measurements before drawing.

## 4. Build the shape as smooth curves

- Draw the fish as separate smooth vector shapes: **body, tail, each fin, pectoral fin**, plus line paths for the **gill edge, preopercle, mouth, lateral line**, and the eye position.
- Put the curves through the measured points (Catmull-Rom → cubic Bezier), so the outline is smooth and matches the photo's proportions exactly.
- Draw each tell-apart feature from step 2 as its own shape, so it can be enlarged as needed.
- **Mirror it so the fish faces RIGHT.**
- Thin features like spines are thinner than a pixel at sprite size. Draw them as a solid fin shape with notches between the measured spine tips, so they stay visible.

## 5. House art style: "Hi-bit modern" pixel art

**Size and canvas**
- Scale: **2 px per cm** of fish length (a 70 cm fish = 140 px wide), plus a 1 px outline on each side.
- Transparent PNG, shown in the app at integer zoom only (`image-rendering: pixelated`).
- No anti-aliasing and no dithering on the fish.

**Coverage**
- Supersample 3×3 per pixel. A pixel belongs to a part when more than half of it is covered.
- Thin fins and spines may use a lower threshold (3 of 9) so they don't disappear.
- Clean up silhouette noise: remove pixels with 1 or fewer neighbours and fill holes with 3 or more.

**Palette**
- Body ramp: **9–10 hue-shifted levels** built from the sampled photo colours, from darkest (back and shadow) to lightest (belly). Darks shift slightly in hue, lights slightly warmer.
- Each fin gets its own **6-level ramp**. Use reversed ramps for fins whose edges are darker than their base.
- Never let a hue blend pass through cyan or green by accident. For reds, write 355° → 5° as -5° → 5° (or 358 → 368), not 355 → 5.

**Body shading**
- Build a 3D height field: each column's cross-section is an ellipse, smoothed over neighbouring columns, and it tapers at the snout and the tail base.
- Light comes from the top-front: direction (-0.45, -0.75, 0.6) for a fish facing right. Use wrap lighting: (N·L + 0.6) / 1.6.
- Value = countershading (dark back → light belly, using the photo's lightness) × 0.7 + lighting × 0.42 − 0.12 + a small specular highlight (power 18). Add a rim light of +0.1 on the top edge pixels.
- Snap the value to the ramp levels, then clean up lone pixels: a pixel that differs from all 4 neighbours takes the majority level.
- **Head:** where the photo shows it, the area in front of the gill edge is 1 level darker.

**Detail lines**
- **Gill-cover edge:** a dark line with a 1-level highlight on the head side, or a bright line if the photo shows a white edge.
- **Preopercle:** a line 1 level darker.
- **Lateral line:** 1 level darker, dashed every third pixel.
- **Mouth:** a dark line in the outline colour, with a 1-level highlight on the lip above it (skip the highlight for sharks).

**Scales**
- Large-scaled fish (siakap, kelah, snapper): a diamond net. Pixels are 1 level darker where (x+2y) mod 8 ≤ 1 or (x−2y) mod 8 ≤ 1. Only on the side (t < 0.7), and fading out near the head and tail.
- Small-scaled fish: offset crescent rows, with a sheen pixel inside each scale on the upper side.
- Smooth-skinned fish (sharks, catfish): no scales.

**Markings**
- Bars, blotches, spots and eye-spots (ocelli) are drawn as their own shapes from the photo.
- Darken 2–3 levels inside and 1–2 at the edges. An ocellus is a dark centre with a bright ring.

**Fins**
- Shading goes from the fin base to the tip, following the photo's direction (lighter or darker tips).
- **Rays** radiate from the centre of the fin base and alternate darker every other ray. Fin edges get +0.1.
- Spiny fins have distinct dark spines with lighter membrane between.
- **Pectoral fin:** solid with rays if it's dark in the photo. If it's see-through, blend it about 60% over the body.

**Eye**
- Radius at least 2.3 px, enlarged slightly from real life if needed so it reads.
- A dark rim, a 3-level iris coloured like the real eye (top to bottom), a dark pupil, a white highlight at the top-front, and a small iris-tinted reflection at the bottom-back.

**Outline**
- A 1 px selective outline (sel-out) in a very dark tone of the fish's own hue.
- Each outline pixel blends the neighbouring fish colour toward the outline colour: 86% above the fish, 62% below it, 76% at the sides. That gives a soft, coloured outline instead of black.

## 6. Check before showing me

- Make a side-by-side page: the photo (mirrored to face right) above the sprite at 4×, with the same width.
- Check these against the photo:
  - body depth, head length and eye position
  - the snout and jaw shape
  - each fin's position, size and shape (spine count and the tallest spine)
  - tail-base depth, tail shape and whether the belly edge is smooth
  - colours (back, side, belly, head and each fin)
  - that the markings are in the right places
  - **every tell-apart feature from step 2:** it is there, in the right place and count, and still readable at 2× tank size. If a lookalike is already drawn, show the two side by side at 2×.
- Look closely at the belly, the fins and the head, and fix anything that differs before showing me.

## 7. Deliver

- The PNG sprite, shown at 4× and at 2× tank size, next to the Siakap for a style check.
- A short list of what you checked against the photo.
- The tell-apart list, with a tick for each feature that reads at 2×.

---

### Reference values: the approved Siakap (Lates calcarifer, 70 cm → 142 × 55 px)

- **Proportions:**
  - body depth ≈ 33% of length, head ≈ 30%
  - the eye is high on the head just behind the snout
  - the lower jaw sticks out past the upper
  - the mouth reaches back under the eye
  - the back rises steeply from a slightly dipped forehead to the spiny dorsal fin
  - the tail base is deep; the tail is large and rounded, with a pointed upper lobe and a small notch
- **Tell-apart vs siakap merah (mangrove jack):**
  - dorsal fin split into a spiny and a soft part with a deep notch
  - rounded tail
  - dipped forehead
  - lower jaw sticks out
  - silver-bronze body, not reddish
- **Fins:**
  - spiny dorsal: 5 spines, the front one tallest and leaning back
  - soft dorsal: low at the front, tallest at the rear, ending in a point
  - anal fin: opposite the soft dorsal, rounded
  - pelvic fin: pale tan sliver under the chest
  - pectoral fin: dark brown, pointing back
- **Colours (H, S, L):**
  - body ramp: (28,20,12) → (32,16,20) → (36,12,28) → (39,10,37) → (41,9,46) → (42,8,55) → (42,8,63) → (41,10,72) → (40,15,81) → (42,20,90)
  - tail, soft dorsal and anal fins: base (44,16,54) → edge (28,22,13)
  - pelvic fin: (34,20,40) → (42,22,86)
  - eye: silvery (40,12,46) → (45,26,80)
  - outline: (28,30,7)
- **Style:** diamond scale net (period 8), bright gill-cover edge, head 1 level darker.
