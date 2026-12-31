// Puts every seasonal item in the test room, in real Chrome. Run: node tool/try_seasons.js [picture folder]
require('./try.js')(5204, 'pizhy-shots-7', async ({ open, until, at, tap, shot, need, log, swipeTap, sleep, errors }) => {
  await sleep(500); await open(); await log('Barramundi', 62); await until('is in the tank'); await tap('See my tank'); await until('First catch'); await sleep(400); await tap('Done');
  await tap('Settings'); await sleep(500); for (let i = 0; i < 7; i++) await at(200, 38); await tap('Open test room'); await until('4 of 30 fish', 100); await sleep(900); await tap('Decorate'); await sleep(900);
  for (const [group, item, live] of [['Window', 'Raya eve', 1], ['Window', 'Monsoon storm', 1], ['Picture', 'Lion head', 1], ['Picture', 'Ketupat'], ['Picture', 'Jalur Gemilang'], ['Lamp', 'Brass oil lamp'], ['Rug', 'Kolam'], ['Corner', 'Mandarin tree'], ['Corner', 'Bunga raya'], ['Corner', 'Umbrellas']]) { await swipeTap(group, 578); await sleep(250); await swipeTap((live ? 'Moves\n' : '') + item, 670); await sleep(1100); await shot('season-' + item.replaceAll(' ', '-')) }
  need(!errors.length, 'all ten seasonal items stand in the room. No errors' + (errors.length ? ': ' + errors.join('\n').slice(0, 1500) : ''));
});
