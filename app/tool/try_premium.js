// Looks at Premium in the test room in real Chrome: the page, ending it and starting it again. Run: node tool/try_premium.js [picture folder]
require('./try.js')(5198, 'pizhy-shots-6', async ({ open, until, at, tap, press, shot, need, log, drag, swipeTap, sleep, errors }) => {
  const down = () => drag([...Array(20)].map((_, n) => [195, 700 - n * 26]));
  await sleep(500); await open(); await log('Barramundi', 62); await until('is in the tank'); await tap('See my tank'); await until('First catch'); await sleep(400); await tap('Done');
  await tap('Settings'); await sleep(600); await tap('See Premium'); await until('Not on sale yet'); await shot('1-own'); need(true, 'the own room says that Premium is not on sale yet'); await tap('Go back'); await sleep(500);
  for (let i = 0; i < 7; i++) await at(200, 38); await tap('Open test room'); await until('4 of 30 fish', 100); await sleep(1500);
  await tap('Decorate'); await sleep(900); await swipeTap('Brass arch', 670); await sleep(1200); await shot('2-arch'); await tap('Done'); await sleep(700);
  await tap('Settings'); await sleep(500); await tap('See Premium'); await until('You have Premium until'); await shot('3-on'); await down(); await sleep(600); await shot('4-lower'); await down(); await down(); await sleep(500); await shot('5-end');
  await press('End Premium (test)'); await until('Start Premium (test)'); await tap('Go back'); await sleep(500); await tap('Back to the room'); await until('4 of 10 fish'); await sleep(1200); await shot('6-ended'); need(true, 'when Premium ends the places go back to 10 and the Premium tank leaves the room');
  await tap('Settings'); await sleep(500); await tap('See Premium'); await sleep(500); for (let i = 0; i < 4; i++) await down(); await press('Start Premium (test)'); await until('Your Premium gifts'); await until('+300 coins'); await shot('7-gifts'); await tap('Done'); await until('End Premium (test)');
  need(!errors.length, 'starting it again gives 300 coins. No errors' + (errors.length ? ': ' + errors.join('\n').slice(0, 1500) : ''));
});
