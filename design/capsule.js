/* Daily care (clean the tank, feed the fish), the streak, tokens and the capsule machine.
   room.js calls Capsule.join once, then Capsule.care(...) for every phone on the page. Art is in capsule-art.js. */
const Capsule = (() => {
/* ---------- the rules, all in one place ---------- */
const RULES = {
  daily: 1,          // tokens for a day with both jobs done
  weekly: 2,         // extra tokens on every 7th day in a row
  waits: 3,          // missed days before the streak moves
  sure: 15,          // at least one Epic or Legendary in this many capsules
  chance: { common: 60, rare: 28, epic: 10, legend: 2 },
  swap: { common: 3, rare: 5, epic: 10, legend: 20 } // repeats needed to pick a prize
};
const LEVELS = ['common', 'rare', 'epic', 'legend'];
/* id, where it goes, level, English, Bahasa Melayu */
const PRIZES = [
  ['marbles', 'inside', 'common', 'Marbles', 'Guli'], ['conch', 'inside', 'common', 'Conch shell', 'Siput laut'], ['tempayan', 'inside', 'common', 'Clay jar', 'Tempayan'], ['stool', 'corner', 'common', 'Plastic stool', 'Bangku plastik'], ['dam', 'rug', 'common', 'Dam haji mat', 'Tikar dam haji'],
  ['fan', 'corner', 'rare', 'Standing fan', 'Kipas berdiri'], ['anchor', 'inside', 'rare', 'Old anchor', 'Sauh lama'], ['congkak', 'inside', 'rare', 'Congkak', 'Congkak'], ['lantern', 'lamp', 'rare', 'Lanterns', 'Tanglung'], ['floats', 'picture', 'rare', 'Float board', 'Papan pelampung'],
  ['phonebox', 'inside', 'epic', 'Phone box', 'Pondok telefon'], ['arcade', 'corner', 'epic', 'Arcade machine', 'Mesin arked'], ['rain', 'window', 'epic', 'Rainy evening', 'Petang hujan'], ['traffic', 'lamp', 'epic', 'Traffic light', 'Lampu isyarat'],
  ['lighthouse', 'inside', 'legend', 'Lighthouse', 'Rumah api'], ['fireflies', 'wall', 'legend', 'Firefly river', 'Sungai kelip-kelip']
].map(([id, cat, lv, en, ms]) => ({ id, cat, lv, t: [en, ms] }));
const prizeOf = id => PRIZES.find(p => p.id === id);
const TEXT = {
  gClean: ['Clean tank', 'Cuci tangki'], gCleanT: ['Clean the glass', 'Cuci kaca'], gCleanP: ['Rub the green away with your finger', 'Gosok lumut hijau dengan jari'], gCleanAll: ['Clean it for me', 'Cucikan untuk saya'], gLater: ['Not now', 'Nanti dulu'],
  gCleaned: ['The tank is clean', 'Tangki sudah bersih'], gCleanYet: ['Your tank is still clean today', 'Tangki masih bersih hari ini'], gDay1: ['1 day', '1 hari'], gDays: ['{n} days', '{n} hari'], gStart: ['Daily care', 'Jagaan harian'],
  gRow: ['{n} days in a row', '{n} hari berturut-turut'], gRow1: ['1 day in a row', '1 hari berturut-turut'], gRow0: ['Look after your tank', 'Jaga tangki anda'],
  gBoth: ['Your fish are hungry and the tank needs a clean.', 'Ikan anda lapar dan tangki perlu dicuci.'], gOnlyFeed: ['Your fish are hungry.', 'Ikan anda lapar.'], gOnlyClean: ['The tank needs a clean.', 'Tangki perlu dicuci.'], gAll: ['All done for today. Your fish are happy.', 'Semua selesai hari ini. Ikan anda gembira.'],
  gJobClean: ['Clean the tank', 'Cuci tangki'], gJobFeed: ['Feed the fish', 'Beri ikan makan'], gGoClean: ['Clean', 'Cuci'], gGoFeed: ['Feed', 'Beri'], gDone: ['Done today', 'Selesai'],
  gEarn: ['Both done: {n} token', 'Dua-dua selesai: {n} token'], gGot: ['Token earned today', 'Token hari ini diterima'], gHave: ['You have {n}', 'Anda ada {n}'], gWeek: ['Day 7 gives {n} more tokens', 'Hari ke-7 beri {n} token lagi'],
  gKind: ['Missed a day? Your streak waits for up to {n} days. After that it goes back to your last full week.', 'Terlepas sehari? Kiraan hari anda menunggu sehingga {n} hari. Selepas itu ia kembali ke minggu penuh terakhir.'],
  gWaited: ['Welcome back. Your {n} days waited for you', 'Selamat kembali. {n} hari anda masih ada'], gFell: ['Welcome back. You are at {n} days, your last full week', 'Selamat kembali. Anda di hari ke-{n}, minggu penuh terakhir'], gFell0: ['Welcome back. Start a new streak today', 'Selamat kembali. Mula semula hari ini'],
  gToday: ['Day {n}', 'Hari {n}'], gUse: ['Use it', 'Guna'], gFull: ['A full week', 'Seminggu penuh'], gFullP: ['{n} days in a row. That gives you extra tokens.', '{n} hari berturut-turut. Anda dapat token tambahan.'], gTok: ['{n} tokens', '{n} token'], gNow: ['You now have {n}', 'Kini anda ada {n}'],
  gMach: ['Capsule machine', 'Mesin kapsul'], gTokN: ['You have {n} tokens. Open the capsule machine', 'Anda ada {n} token. Buka mesin kapsul'], gTokOnly: ['You have {n} tokens', 'Anda ada {n} token'], gIn: ['Put in a token', 'Masukkan token'], gTurn: ['Turn the handle', 'Pusing pemegang'], gTurnP: ['Drag the handle round, or tap the button', 'Seret pemegang berpusing, atau tekan butang'],
  gIdle: ['One token, one capsule', 'Satu token, satu kapsul'], gWait: ['Here it comes', 'Sekejap lagi'], gOpen: ['Open the capsule', 'Buka kapsul'], gOpenP: ['You got a capsule', 'Anda dapat kapsul'], gList: ['Prizes and chances', 'Hadiah dan peluang'],
  gNo: ['No tokens yet', 'Belum ada token'], gNoGo: ['See how to get one', 'Lihat cara dapatkannya'], gNoDone: ['You have done today’s care. Come back tomorrow for another.', 'Jagaan hari ini sudah selesai. Datang lagi esok untuk satu lagi.'], gAllGot: ['You have every prize', 'Anda ada semua hadiah'], gAllGotP: ['Keep your tokens for the next machine.', 'Simpan token untuk mesin seterusnya.'],
  gNew: ['New', 'Baru'], gGoes: ['Goes in: {c}', 'Tempat: {c}'], gPutRoom: ['Put it in my room', 'Letak dalam bilik'], gPutTank: ['Put it in my tank', 'Letak dalam tangki'], gKeep: ['Keep it for later', 'Simpan dahulu'], gAgain: ['Turn again', 'Pusing lagi'],
  gRep: ['You have this one already', 'Anda sudah ada yang ini'], gRepP: ['It is saved as a repeat. Collect repeats and swap them for a prize you choose.', 'Ia disimpan sebagai ulangan. Kumpul ulangan dan tukar dengan hadiah pilihan anda.'], gReps: ['{n} repeats saved', '{n} ulangan disimpan'], gReps1: ['1 repeat saved', '1 ulangan disimpan'],
  gPlaced: ['Now in your room: {n}', 'Kini dalam bilik: {n}'], gPlacedT: ['Now in your tank: {n}', 'Kini dalam tangki: {n}'], gHid: ['Saved. It shows when your room has a wall', 'Disimpan. Ia muncul apabila bilik ada dinding'],
  gSet: ['Childhood days', 'Zaman kanak-kanak'], gSetP: ['You have {n} of {m}', 'Anda ada {n} daripada {m}'], gPct: ['{n} in 100', '{n} dalam 100'], gYours: ['Yours', 'Milik anda'], gSwapN: ['{n} repeats', '{n} ulangan'],
  gFair1: ['Tokens only come from looking after your tank. They cannot be bought, and prizes cannot be sold.', 'Token hanya datang daripada menjaga tangki. Ia tidak boleh dibeli, dan hadiah tidak boleh dijual.'], gFair2: ['Every {n} capsules has at least one Epic or Legendary. Yours comes within {k}.', 'Setiap {n} kapsul ada sekurang-kurangnya satu Epik atau Lagenda. Anda akan dapat dalam {k} lagi.'],
  gFair3: ['A prize you already have is saved as a repeat. Collect repeats and swap them for a prize you choose.', 'Hadiah yang anda sudah ada disimpan sebagai ulangan. Kumpul ulangan dan tukar dengan hadiah pilihan anda.'],
  gSwapT: ['Swap for this prize?', 'Tukar dengan hadiah ini?'], gSwapP: ['It uses {n} of your {m} repeats.', 'Ia guna {n} daripada {m} ulangan anda.'], gSwapGo: ['Swap', 'Tukar'], gSwapNo: ['You have {m} repeats. You need {n} to choose this one.', 'Anda ada {m} ulangan. Perlu {n} untuk pilih yang ini.'],
  gBack: ['Back to the machine', 'Kembali ke mesin'], gMachItem: ['Gachapon', 'Gachapon'], gTomorrow: ['Skip to tomorrow', 'Langkau ke esok'], gBackIn: ['Put away again', 'Disimpan semula'], gOut: ['Back to your room', 'Kembali ke bilik'], gNewDay: ['A new day', 'Hari baru']
};
const ICONS = {
  token: '<svg class="token" viewBox="0 0 20 20" aria-hidden="true"><rect x="1" y="1" width="18" height="18" rx="5.500" fill="#ff9ccf"/><circle cx="10" cy="10" r="5" fill="none" stroke="#5e1840" stroke-width="2"/><path d="M5 10h10" stroke="#5e1840" stroke-width="2"/></svg>',
  wipe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="15" height="9" rx="2.500"/><path d="M7 15h.01M11 16.500h.01M14 14.500h.01"/><circle cx="17.500" cy="5.500" r="2.500"/><circle cx="10.500" cy="6.500" r="1.500"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.3 1.500 1 2.300 2 2.500C10 9 10.500 5.500 12 3Z"/></svg>'
};
/* called once from room.js, before any phone is drawn */
function join(items, words) {
  for (const k in TEXT) { if (k in words) console.error('Text used twice: ' + k); words[k] = TEXT[k] } items.corner.push(['gacha', ...TEXT.gMachItem, 0]); for (const p of PRIZES) items[p.cat].push([p.id, ...p.t, 'C']);
}
/* a small shake in the hand; browsers allow it only after a real tap */
const buzz = ms => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms) };
const owns = (c, p) => c.got.includes(p.id), rnd = l => l[Math.floor(Math.random() * l.length)];
/* one capsule. In the real app the server does this. left = capsules since the last Epic or Legendary */
function draw(left, roll = Math.random() * 100) {
  const C = RULES.chance; let lv; if (left >= RULES.sure - 1) lv = roll < 100 * C.legend / (C.legend + C.epic) ? 'legend' : 'epic'; else { let a = 0; lv = LEVELS.find(l => (a += C[l]) > roll) || 'common' } return rnd(PRIZES.filter(p => p.lv === lv));
}
const back = n => Math.floor(n / 7) * 7;

/* ---------- one phone ---------- */
function care(app) {
  const { S, el, ui, scene, still, look, owned } = app, $ = s => el.querySelector(s), fishless = () => !S.fish.length, newbie = fishless() || S.logged;
  /* clean, fed and look count days since: the last clean, your last feeding, and the last time anyone fed the fish */
  const C = S.care = { streak: still ? 12 : newbie ? 0 : 5, clean: still || newbie ? 0 : 1, fed: still ? 0 : 1, look: still || newbie ? 0 : 1, done: !!still, missed: 0, tokens: newbie && !still ? 0 : 2, left: 4, reps: 0, got: [], cap: { ph: 'idle' }, ...S.care };
  const own = p => owned.add(p.cat + p.id); C.got.forEach(id => own(prizeOf(id)));
  const mine = () => !S.visit && !S.demo && !fishless(), dirtLv = () => mine() ? [0, .34, .66, 1][Math.min(3, C.clean)] : 0, paleLv = () => mine() ? Math.min(3, C.look) : 0;
  const due = k => !fishless() && C[k] > 0, dayN = n => n === 1 ? w('gDay1') : w('gDays', { n }), all = () => C.got.length === PRIZES.length;

  /* the home screen */
  function dock() {
    const c = due('clean'), f = due('fed'), b = (a, ic, t, on, main) => `<button class="${main ? 'main' : ''}" data-a="${a}">${IC[ic]}<span>${w(t)}</span>${on ? '<i></i>' : ''}</button>`;
    return `<div class="carerow"><button class="cpill" data-a="care">${IC.flame}${C.streak ? dayN(C.streak) : w('gStart')}</button><button class="cpill" data-a="capsule" aria-label="${w('gTokN', { n: C.tokens })}">${IC.token}${C.tokens}</button></div>
    <div class="dock">${b('clean', 'wipe', 'gClean', c, c)}${b('feed', 'feed', 'feed', f, f && !c)}${b('decorate', 'brush', 'decorate', 0, !c && !f)}<button data-a="turn" aria-label="${w(S.land ? 'turnUp' : 'turnWide')}">${IC.turn}</button></div>`;
  }
  /* the dirt and the pale fish, drawn over the tank that room.js made */
  const film = document.createElement('canvas'), suds = document.createElement('canvas'), rag = CapsuleArt.sponge(); film.className = 'film'; suds.className = 'suds'; rag.className = 'rag'; scene.insertBefore(film, $('.tf')); scene.append(suds, rag); let filmKey = '';
  function paint() {
    const T = RoomArt.TANKS[look().tank], G = RoomArt.geo(S.land), lv = dirtLv(), k = [look().tank, lv, !!S.land].join(); $('.sw').dataset.pale = paleLv();
    if (k === filmKey) return; filmKey = k; for (const c of [film, suds]) Object.assign(c.style, { left: G.CX - T.w / 2 + 'px', top: RoomArt.TOP - T.h + 'px', width: T.w + 'px', height: T.h + 'px' }); film.style.opacity = 1; film.hidden = !lv; CapsuleArt.dirt(film, T.w, T.h, lv, T.path); suds.width = T.w / 2; suds.height = T.h / 2;
  }
  function inside() {
    const is = ui.querySelector('.is'); if (!is) return; is.dataset.pale = paleLv(); if (S.arrange) return; const lv = dirtLv(); if (!lv) return; const m = document.createElement('canvas'); m.className = 'murk'; CapsuleArt.dirt(m, 1800, 800, lv); is.after(m);
    ui.querySelector('.inside .bottom').insertAdjacentHTML('beforebegin', `<button class="cpill murkgo" data-a="clean">${IC.wipe}${w('gClean')}</button>`);
  }

  /* cleaning: rub the glass, and the last bits go by themselves */
  let rub = null;
  function wipeView() { return `<div class="wiping"></div><div class="fadetop"></div>${app.status}<div class="topbar wipetop"><h2>${w('gCleanT')}<small>${w('gCleanP')}</small></h2></div><div class="wipebar" role="progressbar" aria-label="${w('gCleanT')}"><i></i></div><div class="wipefoot"><button class="btn soft" data-a="wipeStop">${w('gLater')}</button><button class="btn main" data-a="wipeAll">${IC.wipe}${w('gCleanAll')}</button></div>` }
  function startRub() {
    const T = RoomArt.TANKS[look().tank], g = film.getContext('2d'), im = g.getImageData(0, 0, film.width, film.height).data, spots = []; for (let y = 4; y < T.h; y += 9) for (let x = 4; x < T.w; x += 9) if (im[((y >> 1) * film.width + (x >> 1)) * 4 + 3] > 0) spots.push({ x, y });
    rub = { T, g, spots, n: spots.length, last: null, foam: [], sg: suds.getContext('2d') }; const pad = ui.querySelector('.wiping'); if (still) return;
    const at = e => { const r = film.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * T.w, (e.clientY - r.top) / r.height * T.h] }; let on = false;
    pad.onpointerdown = e => { if (!rub || rub.auto) return; on = true; pad.setPointerCapture(e.pointerId); rub.last = null; wipe(...at(e)) }; pad.onpointermove = e => { if (on && rub && !rub.auto) wipe(...at(e)) }; pad.onpointerup = pad.onpointercancel = () => { on = false; if (rub) rub.last = null };
    const foam = () => { if (!rub) return; const s = rub.sg; s.clearRect(0, 0, suds.width, suds.height); rub.foam = rub.foam.filter(b => (b.l -= .03) > 0); for (const b of rub.foam) { b.y -= .12; s.fillStyle = `rgba(214,242,250,${Math.min(.85, b.l)})`; s.fillRect(b.x | 0, b.y | 0, b.s, b.s) } requestAnimationFrame(foam) }; foam();
  }
  const HAND = 32;
  function wipe(x, y) {
    if (!rub) return; const { g, last, T } = rub, n = last ? Math.max(1, Math.ceil(Math.hypot(x - last[0], y - last[1]) / 9)) : 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for (let i = 1; i <= n; i++) { const px = last ? last[0] + (x - last[0]) * i / n : x, py = last ? last[1] + (y - last[1]) * i / n : y, r = HAND / 2; for (let j = -r; j <= r; j++) { const q = Math.round(Math.sqrt(r * r - j * j) + (j & 1)); g.fillRect(Math.round(px / 2) - q, Math.round(py / 2) + j, q * 2, 1) } rub.spots = rub.spots.filter(s => Math.hypot(s.x - px, s.y - py) > HAND); if (Math.random() < .8 && px > 0 && px < T.w && py > 0 && py < T.h) rub.foam.push({ x: px / 2 + (Math.random() - .5) * 24, y: py / 2 + (Math.random() - .5) * 20, s: 2 + (Math.random() * 3 | 0), l: 1 }) }
    g.globalCompositeOperation = 'source-over'; rub.last = [x, y]; Object.assign(rag.style, { left: parseFloat(film.style.left) + x - 34 + 'px', top: parseFloat(film.style.top) + y - 26 + 'px', display: 'block' });
    const done = 1 - rub.spots.length / rub.n, bar = ui.querySelector('.wipebar'); if (bar) { bar.firstChild.style.width = Math.min(100, done / .8 * 100) + '%'; bar.setAttribute('aria-valuenow', Math.round(Math.min(1, done / .8) * 100)) } if (done >= .8) wiped();
  }
  function wiped() {
    rub = null; film.style.opacity = 0; C.clean = 0; buzz(20);
    ui.insertAdjacentHTML('beforeend', `<div class="glints" aria-hidden="true">${[[28, 30], [64, 18], [46, 62], [80, 56], [16, 74]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;animation-delay:${i * 90}ms"></i>`).join('')}</div>`);
    setTimeout(() => { if (app.dead() || S.view !== 'home' || !S.wiping) return; endRub(); app.quiet(IC.check + w('gCleaned')); finish(900) }, still ? 0 : 750);
  }
  function endRub() { rub = null; S.wiping = false; rag.style.display = 'none'; suds.getContext('2d').clearRect(0, 0, suds.width, suds.height); filmKey = ''; app.render() }

  /* both jobs done: one more day, and the token */
  let ft; function finish(ms) {
    if (C.clean || C.fed || C.done || fishless()) return; C.done = true; C.missed = 0; C.streak++; const week = C.streak % 7 === 0, n = RULES.daily + (week ? RULES.weekly : 0); C.tokens += n; if (S.view === 'home' && !S.wiping) refresh();
    const tell = tries => { if (app.dead()) return; const busy = ui.querySelector('.pops') || !['home', 'inside'].includes(S.view); if (busy) { if (tries) ft = setTimeout(() => tell(tries - 1), 1200); return }
      if (week) { app.pop(`<div class="weekwin">${IC.token}${IC.token}${IC.token}</div><h2>${w('gFull')}</h2><p>${w('gFullP', { n: C.streak })}</p>${gain(n)}<div class="stack"><button class="btn main" data-a="capsule">${w('gMach')}</button><button class="btn text" data-a="unpop">${w('close')}</button></div>`); ui.querySelector('.pops').classList.add('carepop') }
      else app.quiet(`${w('gToday', { n: C.streak })}<span class="plus">${IC.token}+${n}</span><button data-a="capsule">${w('gUse')}</button>`, 7000) }; clearTimeout(ft); ft = setTimeout(() => tell(10), ms);
  }
  const gain = n => `<div class="gain">${IC.token}<b>+${n === 1 ? '1 token' : w('gTok', { n })}</b><span>${w('gNow', { n: C.tokens })}</span></div>`;
  /* redraw only the buttons, so the fish and any message stay */
  function refresh() { const r = ui.querySelector('.carerow'), d = ui.querySelector('.dock'); if (r && d) { d.remove(); r.outerHTML = dock() } }

  function sheet() {
    const c = due('clean'), f = due('fed'), in7 = C.streak % 7 || (C.streak && C.done ? 7 : 0), row = (ic, t, on, a, go) => `<li>${IC[ic]}<em>${w(t)}</em>${on ? `<button class="mini" data-a="${a}">${w(go)}</button>` : `<span class="got">${IC.check}${w('gDone')}</span>`}</li>`;
    ui.querySelector('.toast')?.remove(); app.pop(`<h2>${C.streak > 1 ? w('gRow', { n: C.streak }) : w('gRow' + C.streak)}</h2><p>${w(c && f ? 'gBoth' : c ? 'gOnlyClean' : f ? 'gOnlyFeed' : 'gAll')}</p>
    <ol class="week">${[1, 2, 3, 4, 5, 6, 7].map(i => `<li class="${i <= in7 ? 'on' : ''}${i === in7 + 1 && !C.done ? ' next' : ''}"><i>${i <= in7 ? IC.check : i === 7 ? IC.token : i}</i></li>`).join('')}</ol><p class="wknote">${w('gWeek', { n: RULES.weekly })}</p>
    <ul>${row('wipe', 'gJobClean', c, 'clean', 'gGoClean')}${row('feed', 'gJobFeed', f, 'careFeed', 'gGoFeed')}</ul>
    <div class="gain">${IC.token}<b>${C.done ? w('gGot') : w('gEarn', { n: RULES.daily })}</b><span>${w('gHave', { n: C.tokens })}</span></div><p class="kind">${w('gKind', { n: RULES.waits })}</p>
    <div class="stack">${S.view === 'capsule' ? `<button class="btn soft" data-a="unpop">${w('close')}</button>` : `<button class="btn soft" data-a="capsule">${w('gMach')}</button><button class="btn text" data-a="unpop">${w('close')}</button>`}</div>`); ui.querySelector('.pops').classList.add('carepop');
  }

  /* ---------- the machine ---------- */
  const M = C.cap; let anim = 0, turned = 0, turning = null; const calm = () => still || matchMedia('(prefers-reduced-motion: reduce)').matches, REST = { x: 195, y: 440, d: 88 };
  const chip = () => `<span class="cpill tokn" role="img" aria-label="${w('gTokOnly', { n: C.tokens })}">${IC.token}${C.tokens}</span>`;
  function say() {
    if (M.ph === 'in') return [w('gTurn'), w('gTurnP'), `<button class="btn main" data-a="capTurn">${w('gTurn')}</button>`]; if (M.ph === 'out') return [w('gOpenP'), '&nbsp;', `<button class="btn main" data-a="capOpen">${w('gOpen')}</button>`]; if (M.ph === 'busy') return [w('gWait'), '&nbsp;', `<button class="btn main" disabled>${w('gWait')}</button>`];
    if (all()) return [w('gAllGot'), w('gAllGotP'), '']; if (!C.tokens) return [w('gNo'), C.done ? w('gNoDone') : '&nbsp;', C.done ? '' : `<button class="btn main" data-a="care">${w('gNoGo')}</button>`]; return [w('gIdle'), w('gHave', { n: C.tokens }), `<button class="btn main" data-a="capIn">${IC.token}${w('gIn')}</button>`];
  }
  function page() {
    return `<div class="explore news capsule">${app.status}<div class="bar"><button class="icon" data-a="capBack" aria-label="${w('gOut')}">${IC.back}</button><h2>${w('gMach')}</h2>${chip()}</div><div class="stagebox"><canvas class="capstage" width="390" height="500" role="img" aria-label="${w('gMach')}"></canvas></div><div class="capfoot">${foot()}</div></div>`;
  }
  const foot = () => { const [h, p, b] = say(); return `<div role="status"><h3>${h}</h3><p>${p}</p></div>${b}<button class="btn text" data-a="prizes">${w('gList')}</button>` };
  function redo() { const f = ui.querySelector('.capfoot'); if (!f) return; f.innerHTML = foot(); ui.querySelector('.tokn').outerHTML = chip() }
  const cv = () => ui.querySelector(".capstage"), show = o => { const c = cv(); if (c) CapsuleArt.stage(c, o) }, capAt = o => ({ lv: prizeOf(M.prize).lv, ...REST, turn: .3, gap: 0, ...o });
  function tween(ms, step, then) { const id = ++anim; if (calm()) { step(1); return then?.() } const t0 = performance.now(), go = t => { if (id !== anim || app.dead() || !cv()) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); step(k); if (k < 1) requestAnimationFrame(go); else then?.() }; requestAnimationFrame(go) }
  function machineReady() {
    if (M.ph === 'busy') M.ph = M.prize ? 'out' : 'in'; anim++; turned = 0; const c = cv(); redo(); show(M.ph === 'out' ? { cap: capAt() } : {}); if (still) return;
    const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 390, (e.clientY - r.top) / r.height * 500] }, ang = ([x, y]) => Math.atan2(y - CapsuleArt.KNOB[1], x - CapsuleArt.KNOB[0]);
    c.onpointerdown = e => { const p = at(e); if (M.ph === 'out' && Math.hypot(p[0] - REST.x, p[1] - REST.y) < 60) return acts.capOpen(); if (M.ph === 'in' && Math.hypot(p[0] - CapsuleArt.KNOB[0], p[1] - CapsuleArt.KNOB[1]) < 62) { turning = ang(p); c.setPointerCapture(e.pointerId) } };
    c.onpointermove = e => { if (turning === null || M.ph !== 'in') return; const a = ang(at(e)); let d = a - turning; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turning = a; const was = turned; turned = Math.max(0, turned + d); if (Math.floor(was / .8) !== Math.floor(turned / .8)) buzz(12); show({ turn: turned }); if (turned > 5.900) { turning = null; fall() } };
    c.onpointerup = c.onpointercancel = () => { if (turning === null) return; turning = null; const from = turned; if (M.ph === 'in') tween(250, k => { turned = from * (1 - k); show({ turn: turned }) }) };
  }
  /* the prize is decided here, then the capsule rolls out */
  function fall() {
    if (M.ph !== 'in') return; const p = draw(C.left); M.prize = p.id; M.ph = 'busy'; C.left = p.lv === 'epic' || p.lv === 'legend' ? 0 : C.left + 1; redo(); const O = CapsuleArt.OUT, end = Math.PI * 2;
    tween(1500, k => { const t = k * 1.5; if (t < .5) return show({ turn: end, shake: t + .01 }); if (t < .72) { const q = (t - .5) / .22; return show({ turn: end, cap: capAt({ x: O[0], y: O[1] - 34 + 26 * q * q, d: 34, inside: 1, turn: q }) }) }
      const q = Math.min(1, (t - .72) / .7), drop = Math.min(1, q / .42), hop = q > .42 ? Math.abs(Math.sin((q - .42) / .58 * Math.PI * 2)) * 34 * (1 - q) * 1.4 : 0; show({ turn: end, cap: capAt({ y: O[1] - 8 + (REST.y - O[1] + 8) * drop * drop - hop, d: 34 + (REST.d - 34) * drop, turn: 1 + q * 5.583 }) }) },
      () => { M.ph = 'out'; buzz(30); show({ cap: capAt() }); redo(); ui.querySelector('[data-a=capOpen]')?.focus({ preventScroll: true }) });
  }
  function opened() {
    const p = prizeOf(M.prize), rep = owns(C, p); if (rep) C.reps++; else { C.got.push(p.id); own(p) } M.ph = 'idle'; M.prize = null; redo(); result(p, rep); show({});
  }
  const picInto = (box, p) => { if (p.cat === 'corner' || p.cat === 'lamp') thumbs[p.cat + p.id] = thumbs[p.cat + p.id]?.prize ? thumbs[p.cat + p.id] : CapsuleArt.picture(p.cat, p.id); thumbInto(box, p.cat, p.id, look()) };
  const catName = p => { const q = CATS.find(c => c[0] === p.cat); return q[1 + lang] }, repsSay = () => C.reps === 1 ? w('gReps1') : w('gReps', { n: C.reps });
  function result(p, rep) {
    const again = C.tokens && !all() ? `<button class="btn ${rep ? 'main' : 'soft'}" data-a="capAgain">${IC.token}${w('gAgain')}</button>` : '';
    app.pop(`<div class="prizepic ${p.lv}"><span class="pic"></span></div><h2>${p.t[lang]}${rep ? '' : `<span class="btag">${w('gNew')}</span>`}</h2><p class="rar ${p.lv}">${w('lvl_' + p.lv)}</p><p>${rep ? w('gRep') + '. ' + w('gRepP') : w('gGoes', { c: catName(p) })}</p>${rep ? `<div class="gain reps">${IC.token.replace('token', 'token old')}<b>${repsSay()}</b></div>` : ''}<div class="stack">${rep ? again || `<button class="btn main" data-a="unpop">${w('close')}</button>` : `<button class="btn main" data-put="${p.id}">${w(p.cat === 'inside' ? 'gPutTank' : 'gPutRoom')}</button>${again}`}<button class="btn text" data-a="${rep ? 'prizes' : 'unpop'}">${w(rep ? 'gList' : 'gKeep')}</button></div>`);
    ui.querySelector('.pops').classList.add('prizepop'); picInto(ui.querySelector('.prizepic .pic'), p);
  }
  /* placing it, with a way back */
  let before = null;
  function put(p) {
    before = { use: { ...S.use } }; delete S.tryOn[p.cat]; S.use = { ...S.use, [p.cat]: p.cat === 'inside' ? [...new Set([...S.use.inside, p.id])] : p.id }; S.view = p.cat === 'inside' ? 'inside' : 'home'; S.whole = p.cat === 'inside' && !!S.land; app.pop(''); app.render();
    if (p.cat === 'inside') { const q = RoomArt.pieces(look()).find(q => q.id === p.id); app.lookAt(q.x * 2); app.act.arrange(); app.choose(p.id + ',0') } const hid = RoomArt.OPEN[S.use.wall] && ['window', 'picture'].includes(p.cat);
    app.quiet(IC.check + (hid ? w('gHid') : w(p.cat === 'inside' ? 'gPlacedT' : 'gPlaced', { n: p.t[lang] })) + `<button data-a="prizeUndo">${w('undo')}</button>`, 6000);
  }

  /* prizes and chances */
  function prizes() {
    const k = Math.max(1, RULES.sure - C.left), n = C.got.length;
    return `<div class="explore news capsule prizes">${app.status}<div class="bar"><button class="icon" data-a="capsule" aria-label="${w('gBack')}">${IC.back}</button><h2>${w('gList')}</h2></div><div class="newslist"><div class="pset"><b>${w('gSet')}</b><span>${w('gSetP', { n, m: PRIZES.length })}</span></div>
    ${C.reps ? `<div class="gain reps">${IC.token.replace('token', 'token old')}<b>${repsSay()}</b></div>` : ''}
    ${[...LEVELS].reverse().map(l => `<h3><span class="rar ${l}">${w('lvl_' + l)}</span><em>${w('gPct', { n: RULES.chance[l] })}</em></h3><div class="pgrid">${PRIZES.filter(p => p.lv === l).map(p => { const o = owns(C, p); return `<button data-prize="${p.id}" class="${l}${o ? ' own' : ''}"><span class="pic"></span><b>${p.t[lang]}</b><small>${o ? `<span class="got">${IC.check}${w('gYours')}</span>` : w('gSwapN', { n: RULES.swap[l] })}</small></button>` }).join('')}</div>`).join('')}
    <div class="fair"><p>${w('gFair2', { n: RULES.sure, k })}</p><p>${w('gFair3')}</p><p>${w('gFair1')}</p></div></div></div>`;
  }
  function one(p) {
    const o = owns(C, p), n = RULES.swap[p.lv], ok = C.reps >= n; app.pop(`<div class="prizepic ${p.lv}"><span class="pic"></span></div><h2>${p.t[lang]}</h2><p class="rar ${p.lv}">${w('lvl_' + p.lv)}</p><p>${o ? w('gGoes', { c: catName(p) }) : ok ? w('gSwapT') + ' ' + w('gSwapP', { n, m: C.reps }) : w('gSwapNo', { n, m: C.reps })}</p><div class="stack">${o ? `<button class="btn main" data-put="${p.id}">${w(p.cat === 'inside' ? 'gPutTank' : 'gPutRoom')}</button>` : ok ? `<button class="btn main" data-swapfor="${p.id}">${w('gSwapGo')}</button>` : ''}<button class="btn text" data-a="unpop">${w('close')}</button></div>`);
    ui.querySelector('.pops').classList.add('prizepop'); picInto(ui.querySelector('.prizepic .pic'), p);
  }

  /* one night passes. Nothing is lost; a long gap only moves the streak to the last full week */
  function night() {
    if (!C.done && !fishless()) { C.missed++; if (C.missed === RULES.waits + 1) C.streak = back(C.streak) } C.done = false; C.clean++; C.fed++; C.look++; S.fed = false; app.friends.forEach(p => p.fedToday = false);
    clearTimeout(ft); app.pop(''); if (S.wiping) { S.wiping = false; rag.style.display = 'none'; rub = null } app.render(); app.quiet(w('gNewDay'));
  }
  const acts = {
    care() { sheet() }, careFeed() { app.pop(''); if (S.view !== 'home') { S.view = 'home'; app.render() } app.act.feed() },
    clean() { app.pop(''); if (!C.clean) return app.quiet(w('gCleanYet')); Object.assign(S, { view: 'home', whole: false, from: '', wiping: true }); app.render() },
    wipeStop() { endRub() }, wipeAll() { if (!rub || rub.auto) return; const { T } = rub; rub.auto = 1; rub.last = null; const rows = Math.ceil(T.h / 44), t0 = performance.now(), ms = calm() ? 1 : 1300, path = k => { const q = k * rows, r = Math.min(rows - 1, Math.floor(q)), f = q - r; return [r % 2 ? T.w * (1 - f) : T.w * f, (r + .5) * T.h / rows] }; let last = 0; const go = t => { if (!rub || app.dead()) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); for (let i = last; i < k && rub; i += .01) wipe(...path(i)); last = k; if (k < 1) requestAnimationFrame(go); else if (rub) wiped() }; requestAnimationFrame(go) },
    capsule() { app.pop(''); S.view = 'capsule'; app.render() }, capBack() { anim++; S.view = 'home'; app.render() }, prizes() { app.pop(''); S.view = 'prizes'; app.render() },
    capIn() { if (M.ph !== 'idle' || !C.tokens || all()) return; C.tokens--; M.ph = 'busy'; M.prize = null; redo(); const [x, y] = CapsuleArt.SLOT; tween(650, k => { const q = 1 - (1 - k) ** 3; show(k < 1 ? { token: [330 - (330 - x) * q, 470 - (470 - y) * q] } : {}) }, () => { M.ph = 'in'; turned = 0; buzz(15); show({}); redo(); ui.querySelector('[data-a=capTurn]')?.focus({ preventScroll: true }) }) },
    capTurn() { if (M.ph !== 'in') return; const from = turned; tween(900, k => { turned = from + (6.283 - from) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2); show({ turn: turned }) }, fall) },
    capOpen() { if (M.ph !== 'out') return; M.ph = 'open'; tween(620, k => show({ cap: capAt(k < .35 ? { turn: .3 + Math.sin(k * 50) * .12 } : { gap: (k - .35) / .65 * 130 }) }), opened) },
    capAgain() { app.pop(''); if (S.view !== 'capsule') { S.view = 'capsule'; app.render() } acts.capIn() }, prizeUndo() { if (!before) return; S.use = before.use; before = null; S.arrange = false; if (S.view === 'inside') S.view = 'home'; app.render(); app.quiet(IC.check + w('gBackIn')) }
  };
  Object.assign(app.act, acts); const feed0 = app.act.feed; app.act.feed = () => { const v = S.visit; feed0(); if (v || fishless()) return; C.look = C.fed = 0; paint(); const is = ui.querySelector('.is'); if (is) is.dataset.pale = 0; if (S.view === 'home') refresh(); finish(1700) };
  return {
    dock, paint, inside, page, prizes, wipeView, night,
    after() { if (S.view === 'capsule') machineReady(); if (S.view === 'prizes') ui.querySelectorAll('[data-prize]').forEach(b => { const p = prizeOf(b.dataset.prize); picInto(b.querySelector('.pic'), p) }); if (S.wiping && S.view === 'home') { film.style.opacity = 1; startRub() } },
    first() { if (S.careSheet) sheet(); if (S.gotPrize) result(prizeOf(S.gotPrize), S.gotRep); if (S.onePrize) one(prizeOf(S.onePrize)); if (S.half) { startRub(); rub.auto = 1; for (let i = 0; i < 40; i++) { const k = i / 40 * 2.4, r = Math.floor(k), f = k - r, T = rub.T; wipe(r % 2 ? T.w * (1 - f) : T.w * f, 24 + r * 44) } }
      if (!still && !S.first && C.missed && !fishless()) setTimeout(() => { if (!app.dead() && S.view === 'home') app.quiet(C.missed <= RULES.waits ? w('gWaited', { n: C.streak }) : C.streak ? w('gFell', { n: C.streak }) : w('gFell0'), 6000) }, 700) },
    click(e) { const d = k => e.target.closest(`[data-${k}]`)?.dataset[k], a = d('put'), b = d('prize'), s = d('swapfor'); if (a) { put(prizeOf(a)); return true } if (b) { one(prizeOf(b)); return true } if (s) { const p = prizeOf(s), n = RULES.swap[p.lv]; if (C.reps < n || owns(C, p)) return true; C.reps -= n; C.got.push(p.id); own(p); app.render(); result(p, false); return true } return false },
    tap(x, y, G) { if (S.view !== 'home' || S.visit || look().corner !== 'gacha' || !(x > G.KX && x < G.KX + 98 && y > 470 && y < 650)) return false; acts.capsule(); return true },
    friendFed() { C.look = 0; paint() },
    reset() { Object.assign(C, { streak: 0, clean: 0, fed: 1, look: 0, done: false, missed: 0, tokens: 0, left: 0, reps: 0, got: [] }); M.ph = 'idle'; M.prize = null; filmKey = '' }
  };
}

/* ---------- buttons and example screens for the preview page ---------- */
function screens(shops, groups, still, lived, own) {
  const base = { use: lived, own }, late = { ...lived, corner: 'gacha' };
  shops.push(['Away for 3 days', '3 hari tidak masuk', { ...base, care: { streak: 12, clean: 4, fed: 4, look: 4, missed: 3, tokens: 1 } }], ['Lots of tokens', 'Banyak token', { ...base, use: late, care: { streak: 12, clean: 0, fed: 0, look: 0, done: true, tokens: 30, reps: 4, got: ['marbles', 'stool'] } }], ['One day before a full week', 'Sehari sebelum seminggu penuh', { ...base, care: { streak: 6, clean: 1, fed: 1, look: 1, tokens: 1 } }]);
  const some = { streak: 12, tokens: 3, reps: 6, got: ['marbles', 'conch', 'stool', 'fan', 'congkak', 'phonebox'] }, s = (a, b, o) => still(a, b, { ...base, ...o });
  groups.push([['Daily care', 'Jagaan harian'], ['The tank slowly turns green and hungry fish turn pale. Cleaning and feeding puts it right at once. No fish is ever lost.', 'Tangki perlahan-lahan menjadi hijau dan ikan lapar menjadi pucat. Cuci dan beri makan terus memulihkannya. Tiada ikan yang hilang.'], [
    s('The next day', 'Keesokan hari', { care: { streak: 5, clean: 1, fed: 1, look: 1, done: false } }), s('After three days or more', 'Selepas tiga hari atau lebih', { care: { streak: 12, clean: 3, fed: 3, look: 3, done: false } }),
    s('Cleaning the glass', 'Mencuci kaca', { wiping: true, half: 1, care: { streak: 12, clean: 3, fed: 0, look: 0, done: false } }), s('Inside a dirty tank', 'Dalam tangki kotor', { view: 'inside', care: { streak: 12, clean: 3, fed: 3, look: 3, done: false } }),
    s('Today’s jobs', 'Tugas hari ini', { careSheet: 1, care: { streak: 5, clean: 1, fed: 0, look: 0, done: false } }), s('All done', 'Semua selesai', { careSheet: 1, care: { streak: 13, tokens: 3 } })]],
  [['Capsule machine', 'Mesin kapsul'], ['Tokens come only from daily care. The capsule colour shows the level of the prize.', 'Token hanya datang daripada jagaan harian. Warna kapsul menunjukkan tahap hadiah.'], [
    s('Ready for a token', 'Sedia untuk token', { view: 'capsule', care: some }), s('A capsule came out', 'Kapsul sudah keluar', { view: 'capsule', care: { ...some, cap: { ph: 'out', prize: 'phonebox' } } }), s('A new prize', 'Hadiah baru', { view: 'capsule', care: some, gotPrize: 'lighthouse' }), s('One you already have', 'Yang sudah ada', { view: 'capsule', care: { ...some, reps: 7 }, gotPrize: 'stool', gotRep: 1 }),
    s('Prizes and chances', 'Hadiah dan peluang', { view: 'prizes', care: some }), s('Choosing a prize with repeats', 'Pilih hadiah dengan ulangan', { view: 'prizes', care: some, onePrize: 'anchor' }), s('No tokens left', 'Token habis', { view: 'capsule', care: { ...some, tokens: 0, done: false, clean: 1, fed: 1, look: 1 } }),
    s('Prizes in a room', 'Hadiah dalam bilik', { use: { ...lived, wall: 'fireflies', window: '', picture: 'floats', lamp: 'lantern', corner: 'arcade', rug: 'dam', inside: ['weed', 'lighthouse', 'congkak', 'marbles'] }, care: some }), s('The machine at home', 'Mesin di rumah', { use: late, care: some }), s('Capsule machine, sideways', 'Mesin kapsul, melintang', { land: 1, view: 'capsule', care: some }), s('Dirty tank, sideways', 'Tangki kotor, melintang', { land: 1, care: { streak: 12, clean: 3, fed: 3, look: 3, done: false } })]]);
}
return { join, ICONS, care, screens, draw, RULES, PRIZES };
})();
