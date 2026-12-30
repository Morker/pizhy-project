# Pizhy screen designs

- `catch-flow.html`: the new catch flow. One working phone, plus every state as a still. English and Bahasa Melayu.
- `index.html`: the first six screens. "Log a catch" and "Review catch" there are replaced by `catch-flow.html` once the user approves it.

Preview: `node design/serve.js`, then open http://localhost:5182/catch-flow.html (or just open the file).

## Look (waiting for the user's approval)

- Dark blue screens with light text. The user said the light version was too white (2026-12-30). Keep white to small details only.
- Yellow `#ffc42e` is only for measuring. Main button: light blue `#6fcdf4` with dark text. All colours are at the top of `catch-flow.css`. `color-themes.html` compares themes.
- Typeface: Sofia Sans. Big measurements: Sofia Sans Extra Condensed.
- Only approved fish are shown (siakap, siakap merah, peacock bass, toman). Others use a plain grey-blue shape, which is a stand-in.
- `swim.js` is made by `build-swim.js` from the approved animation, so the motion is unchanged. Toman only drifts until its swimming is made.

## Choices made here that the plan does not settle

- Bait, method, place and kept/released come after the fish is added, not before.
- With no signal, coins come after the check.
- Longest length accepted: 600 cm.
