/* Joins the catch screens (catch-flow.js, used as it is) to the room. The room opens catch-in-room.html in a frame and calls openCatch. */
let room = null; // { lang, see, tank: [{ name, src, w, cm }], max, done(catch), close() }
window.openCatch = o => { room = o; lang = o.lang; document.documentElement.lang = ['en', 'ms'][lang]; go('cam', { place: o.see }) };

/* a new photo starts with clean details; a full tank asks which fish to move before the new one goes in */
const goOn = go;
go = (screen, more = {}) => {
  if (screen === 'pick' && more.from) Object.assign(more, { out: null, bait: '', method: '', fate: '', place: room?.see });
  if (screen === 'tank' && room && room.tank.length >= room.max && me.out == null) screen = 'full';
  goOn(screen, more);
};
/* the full tank screen, with the fish that are really in the tank */
S.full = st => { const f = inText(fishName(st));
  return `<div class="bar"><button class="icon" data-go="measure" aria-label="${t('back')}">${ico.back}</button><h2>${t('fullT')}</h2></div><p class="lead">${t('fullP', { f })}</p>
    <div class="swap"><div class="tankgrid">${room.tank.map((q, i) => `<button data-out="${i}" aria-pressed="${st.out === i}"><img src="${q.src}" alt="" style="width:${Math.min(150, q.w)}px">${esc(q.name)}, ${q.cm} cm</button>`).join('')}</div></div>
    <div class="foot"><button class="btn main" data-go="tank" ${st.out == null ? 'disabled' : ''}>${st.out == null ? t('pickOne') : t('swap', { f })}</button><button class="btn text" data-book>${t('toBook', { f })}</button></div>` };

function finish(stored) {
  const ok = me.from === 'cam' && !me.kept && me.fish !== '?', kg = parseFloat(String(me.kg || '').replace(',', '.'));
  room.done({ name: me.fish, kind: (ART[me.fish] || {}).kind, cm: Math.round(+me.len), kg: kg > 0 ? kg : undefined, bait: me.bait, method: me.method, see: me.place || 'area', fate: me.fate || (me.fish === 'Kelah' ? 'released' : ''), ok, why: ok ? '' : me.fish === '?' ? 'unnamed' : me.kept ? 'kept' : 'gallery', coins: ok ? 30 : 20, out: stored ? null : me.out, stored });
}
/* taps that leave the catch screens, caught before catch-flow.js sees them */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !room) return; const stop = () => { e.stopPropagation(); e.preventDefault() };
  if (me.screen === 'cam' && b.closest('.top') && b === b.parentElement.firstElementChild) { stop(); room.close() }
  else if (me.screen === 'tank' && b.dataset.go === 'cam') { stop(); finish(false) }
  else if ('book' in b.dataset) { stop(); finish(true) }
  else if (b.dataset.out) { stop(); const y = live.querySelector('.swap').scrollTop; me.out = +b.dataset.out; draw(live, me); live.querySelector('.swap').scrollTop = y; live.querySelector(`[data-out="${me.out}"]`).focus({ preventScroll: true }) }
}, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && me.screen === 'cam') room?.close() });
