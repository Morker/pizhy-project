/* Added to room-phone.html in the APK only: joins the page to the phone (MainActivity.java). */
(() => {
  const phone = window.PizhyPhone, seen = q => q && q.offsetParent !== null && !q.disabled;
  document.addEventListener('turned', () => phone?.turned(document.querySelector('#live').classList.contains('land')));

  /* the phone's back button: close what is open, else go back a page, else say false so the app goes to the background */
  window.pizhyBack = () => {
    const begin = document.querySelector('.begin'), app = window.liveApp; if (!begin.hidden || !app) return false;
    const frame = document.querySelector('.catchframe');
    if (frame) { const d = frame.contentDocument, b = [...d.querySelectorAll('.live .phone .top button:first-child, .live .phone .bar .icon, .live .phone .icon.back')].find(seen); if (b) b.click(); return true }
    const ui = document.querySelector('#live .ui'), was = ui.innerHTML;
    ui.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); if (ui.innerHTML !== was) return true;
    const S = app.S; if (S.sheet) { S.sheet = null; app.render(); return true }
    if (S.view === 'home' && !S.visit) return false;
    const b = [...ui.querySelectorAll('button')].filter(seen).find(b => /^(Back|Kembali)\b/.test(b.getAttribute('aria-label') || b.textContent.trim()));
    const c = b || ['home', 'out', 'done', 'leave'].map(a => ui.querySelector(`[data-a="${a}"]`)).find(seen); if (c) { c.click(); return true }
    return false;
  };

  /* sharing and saving pictures */
  if (!phone) return;
  const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f) });
  navigator.canShare = d => !!d?.files?.length;
  navigator.share = async d => { if (!phone.share(await b64(d.files[0]), d.text || '')) throw new Error('share') };
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (!this.download) return click.call(this); fetch(this.href).then(r => r.blob()).then(b64).then(s => phone.save(s, this.download)) };
})();
