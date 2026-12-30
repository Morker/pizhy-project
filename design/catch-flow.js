/* Pizhy catch flow: one set of screens, used by the live phone and by the still frames. */
const PLAIN_FISH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="88" viewBox="0 0 120 44"><path d="M4 8 L26 20 C44 6 82 2 116 22 C82 42 44 38 26 24 L4 36 L10 22 Z" fill="#8aa5b5"/><circle cx="101" cy="19" r="2.4" fill="#0b2a45"/></svg>');

/* ---------- words: [English, Bahasa Melayu] ---------- */
const W = {
  logCatch: ['Log a catch', 'Rekod tangkapan'],
  camTip: ['Fit the whole fish in, side on', 'Pastikan seluruh ikan nampak dari sisi'],
  camBadge: ['Photos taken here can earn a verified badge', 'Foto dari sini boleh dapat lencana disahkan'],
  close: ['Close', 'Tutup'], back: ['Back', 'Kembali'], flash: ['Flash off', 'Lampu kilat tutup'], gallery: ['Choose from gallery', 'Pilih dari galeri'], shutter: ['Take photo', 'Ambil foto'],
  deniedT: ['The camera is turned off for Pizhy', 'Kamera dimatikan untuk Pizhy'],
  deniedP: ['Turn it on in your phone settings, or choose a photo you already have.', 'Hidupkan dalam tetapan telefon, atau pilih foto yang sudah ada.'],
  openSettings: ['Open phone settings', 'Buka tetapan telefon'],
  which: ['Which fish is it?', 'Ikan apa ini?'],
  search: ['Search fish name', 'Cari nama ikan'],
  all: ['All', 'Semua'], fresh: ['Freshwater', 'Air tawar'], brackish: ['Brackish', 'Air payau'], sea: ['Sea', 'Laut'],
  dontKnow: ["I don't know this fish", 'Saya tak kenal ikan ini'],
  unknown: ['Unknown fish', 'Ikan tidak dikenali'],
  noneT: ['No fish called “{q}”', 'Tiada ikan bernama “{q}”'],
  noneP: ['Try another spelling or its English name. You can also add it as an unknown fish and name it later.', 'Cuba ejaan lain atau nama Inggeris. Anda juga boleh tambah sebagai ikan tidak dikenali dan namakan kemudian.'],
  drag: ['Drag the tail, or tap the number to type', 'Tarik ekor, atau tekan nombor untuk taip'],
  need: ['Set the length to go on', 'Isi panjang ikan untuk teruskan'],
  tooLong: ['Check the number. 600 cm is the limit', 'Semak nombor. Had ialah 600 cm'],
  length: ['Length in cm', 'Panjang dalam cm'], shorter: ['1 cm shorter', 'Kurang 1 cm'], longer: ['1 cm longer', 'Tambah 1 cm'],
  weight: ['Weight', 'Berat'], optional: ['optional', 'pilihan'],
  check: ['Check my catch', 'Semak tangkapan'],
  plain: ["{f} isn't drawn yet. It will swim as a plain fish for now.", '{f} belum dilukis. Buat masa ini ia berenang sebagai ikan biasa.'],
  release: ['Kelah is protected in many waters. Please release it.', 'Kelah dilindungi di banyak kawasan. Sila lepaskan semula.'],
  checking: ['Is this {f}?', 'Adakah ini {f}?'],
  checkingP: ['Comparing your photo with the fish you picked.', 'Membandingkan foto dengan ikan yang anda pilih.'],
  checkingU: ['Checking your photo', 'Menyemak foto anda'], checkingUP: ['Making sure there is a fish in it.', 'Memastikan ada ikan dalam foto.'],
  slowP: ['This is taking longer than usual. You can add the fish now and we will check it later.', 'Ini mengambil masa lebih lama. Anda boleh tambah ikan sekarang dan kami semak kemudian.'],
  addNow: ['Add now, check later', 'Tambah sekarang, semak kemudian'],
  added: ['Your {f} is in the tank', '{F} anda sudah masuk akuarium'],
  verified: ['Verified. Your photo matches {f}', 'Disahkan. Foto anda sepadan dengan {f}'],
  galleryNote: ['Matches {f}. Only in-app camera photos get the verified badge', 'Sepadan dengan {f}. Hanya foto kamera Pizhy dapat lencana disahkan'],
  keptNote: ['Added as {f}, without the verified badge', 'Ditambah sebagai {f}, tanpa lencana disahkan'],
  unknownNote: ['Name it any time from its catch card', 'Namakan bila-bila masa dari kad tangkapan'],
  coins: ['{n} coins earned', '{n} syiling diterima'],
  later: ['No signal. We will check the photo when you are back online', 'Tiada isyarat. Kami semak foto apabila anda dalam talian'],
  laterCoins: ['Your coins come after the check', 'Syiling diberi selepas semakan'],
  seeTank: ['See my tank', 'Lihat akuarium'],
  addDetails: ['Add bait, spot and more', 'Tambah umpan, lokasi dan lain-lain'],
  looksT: ['This looks like {o}. Change it?', 'Ini nampak seperti {o}. Tukar?'],
  change: ['Change to {o}', 'Tukar kepada {o}'], keep: ['Keep {f}', 'Kekalkan {f}'],
  changeS: ['Gets the verified badge', 'Dapat lencana disahkan'], changeG: ['Matches your photo', 'Sepadan dengan foto anda'], keepS: ['Added without the badge', 'Ditambah tanpa lencana'],
  noFishT: ['No fish found in this photo', 'Tiada ikan dalam foto ini'],
  noFishP: ['Take another photo with the whole fish showing, side on. We kept your details: {f}, {n} cm.', 'Ambil foto lain yang menunjukkan seluruh ikan dari sisi. Maklumat anda disimpan: {f}, {n} cm.'],
  unsafeT: ["This photo can't be used", 'Foto ini tidak boleh digunakan'],
  unsafeP: ['Photos with nudity or violence are not allowed on Pizhy. Choose a different photo of your catch.', 'Foto bogel atau ganas tidak dibenarkan di Pizhy. Pilih foto lain untuk tangkapan anda.'],
  again: ['Take another photo', 'Ambil foto lain'],
  fullT: ['Your tank is full', 'Akuarium anda penuh'],
  fullP: ['Pick a fish to move to your collection, so your {f} can go in.', 'Pilih seekor ikan untuk dipindahkan ke koleksi supaya {f} anda boleh masuk.'],
  swap: ['Swap in my {f}', 'Masukkan {f} saya'], pickOne: ['Pick a fish to move', 'Pilih ikan untuk dipindahkan'],
  toBook: ['Put my {f} in the collection', 'Simpan {f} saya dalam koleksi'],
  detailsT: ['Catch details', 'Butiran tangkapan'],
  detailsP: ['All optional. You can change them any time.', 'Semua pilihan. Boleh diubah bila-bila masa.'],
  bait: ['Bait', 'Umpan'], prawn: ['Live prawn', 'Udang hidup'], lure: ['Lure', 'Gewang'], squid: ['Squid', 'Sotong'], other: ['Other', 'Lain-lain'],
  method: ['Method', 'Cara'], casting: ['Casting', 'Casting'], jig: ['Jigging', 'Jigging'], troll: ['Trolling', 'Menunda'], bottom: ['Bottom', 'Dasar'],
  where: ['Who can see the place?', 'Siapa boleh lihat lokasi?'], nobody: ['Nobody', 'Tiada'], state: ['State', 'Negeri'], area: ['Area', 'Kawasan'], exact: ['Exact', 'Tepat'],
  whereP: ['Others see “Kuala Selangor”. The exact spot stays with you.', 'Orang lain nampak “Kuala Selangor”. Lokasi tepat hanya untuk anda.'],
  whereN: ['Only you can see where you caught it.', 'Hanya anda boleh lihat lokasi tangkapan.'],
  whereS: ['Others see “Selangor”. The exact spot stays with you.', 'Orang lain nampak “Selangor”. Lokasi tepat hanya untuk anda.'],
  whereE: ['Everyone can see the exact spot on the map.', 'Semua orang boleh lihat lokasi tepat pada peta.'],
  fate: ['What happened to it?', 'Apa jadi dengan ikan ini?'], kept: ['Kept', 'Disimpan'], released: ['Released', 'Dilepaskan'],
  save: ['Save details', 'Simpan butiran'],
};

/* ---------- fish: Malay | English | water (names from docs/product-plan.md, still to be checked) ---------- */
const FISH = `Siakap|Barramundi|b;Siakap merah|Mangrove jack|b;Peacock bass|Peacock bass|f;Toman|Giant snakehead|f;Alu-alu|Barracuda|s;Arapaima|Arapaima|f;Aya|Longtail tuna|s;Baung|Bagrid catfish|f;Bawal air tawar|Pacu|f;Bawal putih / hitam|Silver / black pomfret|s;Belida|Clown knifefish|f;Bulan-bulan|Tarpon|b;Cupak / GT|Giant trevally|s;Duri / belukang|Sea catfish|b;Gelama|Croaker|b;Haruan|Striped snakehead|f;Ikan merah|Red snapper|s;Jelawat|Sultan fish|f;Jenahak|Golden snapper|b;Kalui|Giant gourami|f;Kelah|Malaysian mahseer|f;Keli|Walking catfish|f;Kembung|Indian mackerel|s;Kerapu|Grouper|bs;Kerisi|Threadfin bream|s;Ketambak|Emperor|s;Kitang|Spotted scat|b;Kurau|Fourfinger threadfin|s;Lampam jawa|Silver barb|f;Lampam sungai|Tinfoil barb|f;Layaran|Sailfish|s;Pari|Stingray|s;Patin|Pangasius catfish|f;Puyu|Climbing perch|f;Red-tail catfish|Red-tail catfish|f;Sebarau|Hampala barb|f;Selar|Scad|s;Sembilang|Eel-tailed catfish|b;Senangin|Threadfin|b;Talang|Queenfish|s;Tenggiri|Spanish mackerel|s;Tengas|Tengas mahseer|f;Tilapia|Tilapia|f;Tongkol|Kawakawa|s;Yu|Shark|s`
  .split(';').map(r => { const [ms, en, w] = r.split('|'); return { ms, en, w }; });
// Only the four approved sprites. cm = the real length each picture stands for (2 px = 1 cm).
const ART = {
  'Siakap': { src: 'assets/fish-siakap.png', w: 142, h: 55, cm: 70, kind: 'siakap' },
  'Siakap merah': { src: 'assets/fish-siakapmerah.png', w: 122, h: 63, cm: 60, kind: 'merah' },
  'Peacock bass': { src: 'assets/fish-peacock.png', w: 122, h: 46, cm: 60, kind: 'peacock' },
  'Toman': { src: 'assets/fish-toman.png', w: 142, h: 43, cm: 70, kind: 'toman' },
};
const PLAIN = { src: PLAIN_FISH, w: 120, h: 44, cm: 60, kind: 'plain' };
const art = f => ART[f] || PLAIN;

/* ---------- icons ---------- */
const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const ico = {
  x: I('<path d="M6 6l12 12M18 6L6 18"/>'), back: I('<path d="M15 5l-7 7 7 7"/>'),
  flash: I('<path d="M13 3L6 13h5l-1 8 7-10h-5z"/><path d="M4 4l16 16"/>'), gallery: I('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'),
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'),
  ok: I('<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.3l3 3 6-6.3" stroke="var(--sheet)" stroke-width="2.4"/>'),
  wait: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.4l3.4 2"/>'), info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.4v.1"/>'),
  water: I('<path d="M12 3v8M8.500 7.500L12 11l3.500-3.500M3 16c2 0 2.500-1.500 4.500-1.500S10 16 12 16s2.500-1.500 4.500-1.500S19 16 21 16M3 20.500c2 0 2.500-1.500 4.500-1.500s2.500 1.500 4.500 1.500 2.500-1.500 4.500-1.500 2.500 1.500 4.500 1.500"/>'),
  coin: '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#e89a10"/><circle cx="13" cy="13" r="8" fill="none" stroke="#ffe2a0" stroke-width="2"/></svg>',
  hidden: I('<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6z"/><path d="M4 4l16 16"/>'),
};
const PHOTO = '<img src="assets/catch-siakap.png" alt="">';

/* ---------- helpers ---------- */
let lang = 0;
const fishName = st => st.fish === '?' ? t('unknown') : st.fish;
const inText = n => n.charAt(0).toLowerCase() + n.slice(1);
function t(k, v = {}) { let s = W[k][lang]; for (const a in v) s = s.split('{' + a + '}').join(v[a]); return s; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const status = (st, dark) => `<div class="status ${dark ? 'on-dark' : 'over-photo'}"><span>7:42</span>${st.offline
  ? '<svg width="20" height="18" viewBox="0 0 20 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 16L16 3v13z"/><path d="M3 3l14 14"/></svg>'
  : '<svg width="20" height="18" viewBox="0 0 20 18" fill="currentColor"><path d="M2 16L17 2v14z"/></svg>'}</div>`;
const fact = (icon, text, cls = '') => `<li class="${cls}">${icon}<span>${text}</span></li>`;

/* ---------- screens ---------- */
const S = {
  cam: st => `<div class="view">${PHOTO}<div class="shade"></div>
    <div class="top"><button class="icon" aria-label="${t('close')}">${ico.x}</button><h2>${t('logCatch')}</h2><button class="icon" aria-label="${t('flash')}">${ico.flash}</button></div>
    <svg class="guide" width="390" height="190" fill="none" stroke-linecap="round" aria-hidden="true">${['#fff" stroke-width="8', 'currentColor" stroke-width="4'].map(s => `<path stroke="${s}" d="M10 38V22a12 12 0 0 1 12-12h22M346 10h22a12 12 0 0 1 12 12v16M380 152v16a12 12 0 0 1-12 12h-22M44 180H22a12 12 0 0 1-12-12v-16"/>`).join('')}</svg>
    <p class="tip">${t('camTip')}</p></div>
    <div class="controls"><div class="row"><button class="side" data-go="gallery" aria-label="${t('gallery')}">${ico.gallery}</button><button class="shutter" data-go="shoot" aria-label="${t('shutter')}"></button><span style="width:56px"></span></div><p>${t('camBadge')}</p></div>`,

  denied: () => `<div class="stage covered">${I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/><path d="M3 3l18 18"/>', 'stroke-width="1.5"')}</div>
    <div class="sheet"><h2>${t('deniedT')}</h2><p>${t('deniedP')}</p><div class="stack"><button class="btn main">${t('openSettings')}</button><button class="btn soft" data-go="gallery">${t('gallery')}</button></div></div>`,

  pick: st => `<div class="bar"><button class="icon" data-go="cam" aria-label="${t('back')}">${ico.back}</button><h2>${t('which')}</h2></div>
    <div class="shot">${PHOTO}</div>
    <div class="search">${ico.search}<input type="search" aria-label="${t('search')}" placeholder="${t('search')}" value="${esc(st.q || '')}"></div>
    <div class="waters">${[['', 'all'], ['f', 'fresh'], ['b', 'brackish'], ['s', 'sea']].map(([k, l]) => `<button data-water="${k}" aria-pressed="${(st.water || '') === k}">${t(l)}</button>`).join('')}</div>
    <div class="list">${rows(st)}</div>
    <div class="foot"><button class="btn soft" data-fish="?">${t('dontKnow')}</button></div>`,

  measure: st => { const a = art(st.fish), en = (FISH.find(f => f.ms === st.fish) || {}).en;
    return `<div class="stage"><button class="icon back" data-go="pick" aria-label="${t('back')}">${ico.back}</button>
      <h2 class="name">${fishName(st)}${en && en !== st.fish ? `<small>${en}</small>` : ''}</h2>
      <div class="lay"><img class="${a === PLAIN ? '' : 'px'}" src="${a.src}" alt=""></div><div class="tapewrap"></div>
      <button class="tail" role="slider" aria-label="${t('length')}" aria-valuemin="1" aria-valuemax="600"></button></div>
    <div class="num"><button class="step" data-step="-1" aria-label="${t('shorter')}">${ico.minus}</button><label><input type="number" inputmode="numeric" min="1" max="600" placeholder="0" value="${st.len || ''}" aria-label="${t('length')}"><span>cm</span></label><button class="step" data-step="1" aria-label="${t('longer')}">${ico.plus}</button></div>
    <p class="hint" aria-live="polite"></p>
    ${st.fish === 'Kelah' ? `<div class="note release">${ico.water}<span>${t('release')}</span></div>` : ''}
    ${a === PLAIN && st.fish !== '?' ? `<div class="note">${ico.info}<span>${t('plain', { f: st.fish })}</span></div>` : ''}
    ${st.fish === 'Kelah' ? '' : `<label class="weight"><span>${t('weight')} <small>${t('optional')}</small></span><div><input class="kg" type="text" inputmode="decimal" value="${esc(st.kg || '')}">kg</div></label>`}
    <div class="foot"><button class="btn main go" data-go="scan">${t('check')}</button></div>`; },

  scan: st => `<div class="stage"><div class="compare"><div class="photo">${PHOTO}</div><div class="ask"><img class="${ART[st.fish] ? 'px' : ''}" src="${art(st.fish).src}" alt=""></div></div></div>
    <div class="sheet"><h2>${st.fish === '?' ? t('checkingU') : t('checking', { f: inText(fishName(st)) })}</h2><p aria-live="polite">${t(st.slow ? 'slowP' : st.fish === '?' ? 'checkingUP' : 'checkingP')}</p><div class="progress"><i></i></div>${st.slow ? `<div class="stack"><button class="btn soft" data-go="later">${t('addNow')}</button></div>` : ''}</div>`,

  tank: st => { const f = inText(fishName(st)), v = { f, F: fishName(st) };
    const facts = st.offline ? fact(ico.wait, t('later'), 'wait') + fact(ico.coin, t('laterCoins'))
      : (st.fish === '?' ? fact(ico.info, t('unknownNote')) : st.kept ? fact(ico.info, t('keptNote', v)) : st.from === 'gallery' ? fact(ico.info, t('galleryNote', v)) : fact(ico.ok, t('verified', v), 'ok'))
        + fact(ico.coin, t('coins', { n: st.fish === '?' || st.kept || st.from === 'gallery' ? 20 : 30 }));
    return `<div class="stage"><canvas role="img" aria-label="${fishName(st)}, ${st.len} cm"></canvas><span class="tag">${fishName(st)}, ${st.len} cm</span></div>
    <div class="sheet"><h2>${t('added', v)}</h2><ul class="facts">${facts}</ul><div class="stack"><button class="btn main" data-go="cam">${t('seeTank')}</button><button class="btn text" data-go="details">${t('addDetails')}</button></div></div>`; },

  mismatch: st => { const o = 'Siakap', f = inText(st.fish);
    return `<div class="stage"><div class="fullphoto">${PHOTO}</div></div>
    <div class="sheet"><h2>${t('looksT', { o: inText(o) })}</h2><div class="stack">
      <button class="choice first" data-go="change"><img class="px" src="${art(o).src}" alt=""><div><b>${t('change', { o: inText(o) })}</b><span>${t(st.from === 'gallery' ? 'changeG' : 'changeS')}</span></div></button>
      <button class="choice" data-go="keep"><img class="px" src="${art(st.fish).src}" alt=""><div><b>${t('keep', { f })}</b><span>${t('keepS')}</span></div></button></div></div>`; },

  nofish: st => `<div class="stage"><div class="board-empty"><svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 330L390 296V500H0z" fill="#051a2e" fill-opacity=".14"/><path d="M0 330L390 296" stroke="#051a2e" stroke-opacity=".25" stroke-width="3"/></svg></div></div>
    <div class="sheet bad"><h2>${t('noFishT')}</h2><p>${t('noFishP', { f: inText(fishName(st)), n: st.len })}</p><div class="stack"><button class="btn main" data-go="cam">${t('again')}</button><button class="btn soft" data-go="gallery">${t('gallery')}</button></div></div>`,

  unsafe: () => `<div class="stage"><div class="covered">${ico.hidden.replace('stroke-width="2"', 'stroke-width="1.5"')}</div></div>
    <div class="sheet bad"><h2>${t('unsafeT')}</h2><p>${t('unsafeP')}</p><div class="stack"><button class="btn main" data-go="cam">${t('again')}</button><button class="btn soft" data-go="gallery">${t('gallery')}</button></div></div>`,

  full: st => { const f = inText(fishName(st)), tank = [['Peacock bass', 48], ['Siakap', 62], ['Siakap merah', 41], ['Peacock bass', 55], ['Siakap', 45], ['Siakap merah', 60], ['Siakap', 70], ['Peacock bass', 37], ['Siakap merah', 52], ['Siakap', 58]];
    return `<div class="bar"><button class="icon" data-go="measure" aria-label="${t('back')}">${ico.back}</button><h2>${t('fullT')}</h2></div><p class="lead">${t('fullP', { f })}</p>
    <div class="swap"><div class="tankgrid">${tank.map(([n, c], i) => `<button data-out="${i}" aria-pressed="${st.out === i}"><img src="${art(n).src}" alt="" style="width:${Math.round(art(n).w * c / art(n).cm)}px">${n}, ${c} cm</button>`).join('')}</div></div>
    <div class="foot"><button class="btn main" data-go="tank" ${st.out == null ? 'disabled' : ''}>${st.out == null ? t('pickOne') : t('swap', { f })}</button><button class="btn text" data-go="cam">${t('toBook', { f })}</button></div>`; },

  details: st => { const g = (key, def, items, cls) => `<div class="${cls}">${items.map(i => `<button data-set="${key}" data-val="${i}" aria-pressed="${(st[key] || def) === i}">${t(i)}</button>`).join('')}</div>`;
    const place = st.place || 'area';
    return `<div class="bar"><button class="icon" data-go="tank" aria-label="${t('back')}">${ico.back}</button><h2>${t('detailsT')}</h2></div><p class="lead">${t('detailsP')}</p>
    <div class="form"><fieldset style="margin-top:4px"><legend>${t('bait')}</legend>${g('bait', '', ['prawn', 'lure', 'squid', 'other'], 'opts')}</fieldset>
      <fieldset><legend>${t('method')}</legend>${g('method', '', ['casting', 'jig', 'troll', 'bottom', 'other'], 'opts')}</fieldset>
      <fieldset><legend>${t('where')}</legend>${g('place', 'area', ['nobody', 'state', 'area', 'exact'], 'seg')}<p>${t({ nobody: 'whereN', state: 'whereS', area: 'whereP', exact: 'whereE' }[place])}</p></fieldset>
      <fieldset><legend>${t('fate')}</legend>${g('fate', st.fish === 'Kelah' ? 'released' : '', ['kept', 'released'], 'seg')}</fieldset></div>
    <div class="foot"><button class="btn main" data-go="tank">${t('save')}</button></div>`; },
};
function rows(st) {
  const q = (st.q || '').trim().toLowerCase();
  const hit = FISH.filter(f => (!st.water || f.w.includes(st.water)) && (!q || (f.ms + ' ' + f.en).toLowerCase().includes(q)));
  if (!hit.length) return `<div class="nofish"><h3>${t('noneT', { q: esc(st.q) })}</h3><p>${t('noneP')}</p></div>`;
  return hit.map(f => `<button class="fishrow" data-fish="${f.ms}"><span class="pic"><img src="${art(f.ms).src}" alt=""></span><div><b>${f.ms}</b>${f.en !== f.ms ? `<span>${f.en}</span>` : ''}</div></button>`).join('');
}

/* ---------- the measuring board ---------- */
function measure(ph, st) {
  const len = +st.len || 0, show = Math.min(600, len || 50), a = art(st.fish);
  // The fish grows on a fixed tape until it fills the board; after that the tape zooms out.
  const pc = Math.min(284 / 70, 312 / show), x0 = 24, w = show * pc;
  const lay = ph.querySelector('.lay'); lay.style.width = w + 'px'; lay.style.opacity = len ? 1 : .35;
  ph.querySelector('.tail').style.left = x0 + w + 'px';
  const slider = ph.querySelector('.tail'); slider.setAttribute('aria-valuenow', len); slider.setAttribute('aria-valuetext', len + ' cm');
  const big = [10, 20, 50, 100].find(b => b * pc >= 36) || 100, small = big / 10, max = Math.ceil(366 / pc);
  let s = `<svg width="390" height="92" aria-hidden="true"><g fill="currentColor">`;
  for (let c = 0; c <= max; c += small) { const n = Math.round(c / small), h = n % 10 === 0 ? 40 : n % 5 === 0 ? 28 : 16; s += `<rect x="${(x0 + c * pc - (h > 30 ? 1.25 : .75)).toFixed(1)}" y="0" width="${h > 30 ? 2.5 : 1.5}" height="${h}"/>`; if (n % 10 === 0 && x0 + c * pc < 374) s += `<text x="${(x0 + c * pc).toFixed(1)}" y="68" text-anchor="middle">${c}</text>`; }
  ph.querySelector('.tapewrap').innerHTML = s + '</g></svg>';
  ph.querySelector('.num input').style.width = Math.max(1, String(st.len || '0').length) * .47 + .04 + 'em';
  const bad = len > 600; ph.querySelector('.hint').textContent = bad ? t('tooLong') : len ? t('drag') : t('need');
  ph.querySelector('.go').disabled = !len || bad;
}

/* ---------- tanks ---------- */
const tanks = new Map();
const seen = new IntersectionObserver(es => es.forEach(e => { const k = tanks.get(e.target); if (k) k.on = e.isIntersecting; }));
function startTank(ph, st) {
  const cv = ph.querySelector('canvas'), stage = cv.parentElement, h = stage.clientHeight, a = art(st.fish), tag = ph.querySelector('.tag');
  cv.style.height = h + 'px';
  const mates = ['peacock', 'merah', 'siakap'].filter(k => k !== a.kind).slice(0, 2);
  const newest = { kind: a.kind, ...(a.kind === 'plain' || a.kind === 'toman' ? { src: a.src, w: a.w, h: a.h } : {}), k: Math.max(16, Math.min(300, st.len)) / a.cm, x: st.still ? 190 : -40, y: h * .5, cruise: 30 };
  const tk = SwimTank(cv, { w: 390, h, bg: 'assets/tank-bg-tall.png', fish: [newest, { kind: mates[0], k: .75, x: 300, y: h * .22, th: Math.PI, cruise: 20 }, { kind: mates[1], k: .8, x: 80, y: h * .74, cruise: 18 }] });
  const rec = { on: true, step(dt) { tk.frame(dt); const f = tk.fish[0], w = tag.offsetWidth; const x = Math.max(12, Math.min(378 - w, f.x - w / 2)), y = Math.max(44, f.y - f.h * f.k * .5 - 44); tag.style.transform = `translate(${x}px,${y}px)`; } };
  tanks.set(cv, rec); seen.observe(cv);
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let last = 0;
requestAnimationFrame(function loop(now) { const dt = Math.min(.04, (now - last) / 1000 || 0); last = now;
  for (const [cv, k] of tanks) { if (!cv.isConnected) { seen.unobserve(cv); tanks.delete(cv); } else if (k.on && dt && !(calm && (k.t = (k.t || 0) + dt) > 4)) k.step(dt); }
  requestAnimationFrame(loop); });

/* ---------- draw one phone ---------- */
const KIND = { cam: 'cam', denied: '', pick: '', measure: 'measure', scan: '', tank: 'result', mismatch: 'result', nofish: 'result', unsafe: 'result', full: '', details: '' };
function draw(ph, st) {
  ph.className = 'phone ' + KIND[st.screen]; ph.innerHTML = status(st, !['mismatch', 'scan', 'nofish'].includes(st.screen)) + S[st.screen](st);
  if (st.screen === 'measure') measure(ph, st);
  if (st.screen === 'tank') startTank(ph, st);
}

/* ---------- live phone ---------- */
const live = document.querySelector('.live .phone'); let me = { screen: 'cam', from: 'cam' }, timer;
function go(screen, more = {}) { clearTimeout(timer); Object.assign(me, more, { screen }); draw(live, me);
  if (screen === 'scan') timer = setTimeout(() => { if (me.fish !== 'Siakap' && me.fish !== '?') go('mismatch'); else go('tank'); }, 2000); }
live.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) ({ shoot: () => go('pick', { from: 'cam', q: '', water: '', len: '', kg: '', kept: false, offline: false, fish: null }), gallery: () => go('pick', { from: 'gallery', q: '', water: '', len: '', kg: '', kept: false, offline: false, fish: null }), change: () => go('tank', { fish: 'Siakap', kept: false }), keep: () => go('tank', { kept: true }), later: () => go('tank', { offline: true }) }[d.go] || (() => go(d.go)))();
  else if (d.fish) go('measure', { fish: d.fish });
  else if (d.water != null) { me.water = d.water; live.querySelectorAll('[data-water]').forEach(x => x.setAttribute('aria-pressed', x === b)); live.querySelector('.list').innerHTML = rows(me); }
  else if (d.step) setLen(Math.max(1, Math.min(600, (+me.len || 50) + +d.step)));
  else if (d.set) { const top = live.querySelector('.form').scrollTop; me[d.set] = d.val; draw(live, me); live.querySelector('.form').scrollTop = top; } });
function setLen(v) { me.len = v; const i = live.querySelector('.num input'); if (+i.value !== v) i.value = v; measure(live, me); }
live.addEventListener('input', e => { if (e.target.type === 'search') { me.q = e.target.value; live.querySelector('.list').innerHTML = rows(me); } else if (e.target.closest('.num')) { me.len = e.target.value; measure(live, me); } else if (e.target.classList.contains('kg')) me.kg = e.target.value; });
live.addEventListener('pointerdown', e => { const h = e.target.closest('.tail'); if (!h) return; h.setPointerCapture(e.pointerId); const x0 = e.clientX, l0 = +me.len || 50, pc = Math.min(284 / 70, 312 / l0);
  const mv = ev => setLen(Math.max(1, Math.min(600, Math.round(l0 + (ev.clientX - x0) / pc)))); h.addEventListener('pointermove', mv); h.addEventListener('pointerup', () => h.removeEventListener('pointermove', mv), { once: true }); });
live.addEventListener('keydown', e => { if (!e.target.classList.contains('tail')) return; const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (s) { e.preventDefault(); setLen(Math.max(1, Math.min(600, (+me.len || 50) + s))); } });

/* ---------- still frames ---------- */
const sk = { fish: 'Siakap', len: 70, from: 'cam', still: true }, mm = { ...sk, fish: 'Siakap merah', len: 60 };
const GROUPS = window.THEME_GROUPS || [
  ['The normal way', 'Four short steps from photo to tank. Only the photo, the fish and the length are needed.', [
    ['Take the photo', { screen: 'cam' }], ['Pick the fish', { screen: 'pick' }], ['Set the length', { ...sk, screen: 'measure' }], ['The scan checks it', { ...sk, screen: 'scan' }], ['It matches: added and verified', { ...sk, screen: 'tank' }], ['Extra details, if they want', { ...sk, screen: 'details', bait: 'prawn', method: 'casting', fate: 'released' }]]],
  ['Other scan results', 'A different answer never blocks the catch. Only a photo with no fish, or an unsafe one, is refused.', [
    ['Looks like another fish', { ...mm, screen: 'mismatch' }], ['They kept their choice', { ...mm, screen: 'tank', kept: true }], ['Photo came from the gallery', { ...sk, screen: 'tank', from: 'gallery' }], ['No fish in the photo', { ...sk, screen: 'nofish' }], ['Unsafe photo', { ...sk, screen: 'unsafe' }], ['No signal', { ...sk, screen: 'tank', offline: true }]]],
  ['When something is different', 'Empty, slow and special cases.', [
    ['Camera not allowed', { screen: 'denied' }], ['Fish name not found', { screen: 'pick', q: 'sardin' }], ['Length not set yet', { screen: 'measure', fish: 'Peacock bass' }], ['Fish not drawn yet, and protected', { screen: 'measure', fish: 'Kelah', len: 45 }], ['Slow scan', { ...sk, screen: 'scan', slow: true }], ['Tank already has 10 fish', { ...sk, screen: 'full', out: 2 }]]],
];
const board = document.querySelector('.board');
function drawAll() {
  board.innerHTML = GROUPS.map(([h, p, fr, cls = '']) => `<section class="group ${cls}"><h2>${h}</h2><p>${p}</p><div class="frames">${fr.map(([c]) => `<figure><figcaption>${c}</figcaption><div class="shrink"><div class="phone" inert></div></div></figure>`).join('')}</div></section>`).join('');
  const ph = board.querySelectorAll('.phone'); GROUPS.flatMap(g => g[2]).forEach(([, st], i) => draw(ph[i], { ...st })); draw(live, me);
  document.querySelectorAll('.lang button').forEach((b, i) => b.setAttribute('aria-pressed', i === lang));
}
document.querySelectorAll('.lang button').forEach((b, i) => b.onclick = () => { lang = i; drawAll(); });
drawAll();
