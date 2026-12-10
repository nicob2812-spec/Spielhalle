/* =====================================================================
   Darkbet-Erweiterung, Teil 5: Tresor, XP-Boost
   ===================================================================== */
GAMES.push({ id: 'safe', name: 'Tresor', desc: 'Errate den Code und knack den Safe.', fact: 'Bis 960×', tint: '#9fb4c8' });
TITLES.safe = 'Tresor'; CAT.safe = 'orig';
ACH.push(['safe_3', 'Meisterdieb', 'Knack den Tresor mit allen drei Ziffern.'], ['boost', 'Turbo', 'Kauf einen XP-Boost.']);
Object.assign(ACH_REWARD_EXTRA, { safe_3: 5000, boost: 300 });

const SF = { code: [0, 0, 0], n: 1, busy: false };
const SF_MULT = { 1: 9.6, 2: 96, 3: 960 };
function sfRender(real, hits) {
  $('#safeDials').innerHTML = SF.code.map((d, i) => {
    const used = i < SF.n, shown = real ? real[i] : '?';
    return `<div class="sdial${used ? '' : ' off'}${hits ? (hits[i] === true ? ' hit' : hits[i] === false ? ' miss' : '') : ''}">
      <button class="sd-up" data-sd="${i}:1" ${used && !SF.busy ? '' : 'disabled'} aria-label="Ziffer ${i + 1} hoch">▲</button>
      <b>${d}</b><small>${used ? shown : '–'}</small>
      <button class="sd-dn" data-sd="${i}:-1" ${used && !SF.busy ? '' : 'disabled'} aria-label="Ziffer ${i + 1} runter">▼</button></div>`;
  }).join('');
}
async function sfPlay() {
  if (SF.busy) return;
  const bet = getBet('safe'); if (!takeBet(bet)) return;
  SF.busy = true; $('#safeBtn').disabled = true; sfRender();
  const real = [rint(10), rint(10), rint(10)];
  $('#safeDoor').className = 'safe-door spin';
  if (!calm()) for (let k = 0; k < 10; k++) { sfRender([rint(10), rint(10), rint(10)]); sfx.tick && sfx.tick(); await sleep(70); }
  const hits = SF.code.map((d, i) => i < SF.n ? d === real[i] : null);
  const ok = hits.slice(0, SF.n).every(Boolean);
  sfRender(real, hits);
  $('#safeDoor').className = 'safe-door ' + (ok ? 'open' : 'shut');
  const m = ok ? SF_MULT[SF.n] : 0;
  const r = settle('safe', bet, bet * m, { label: `Code ${real.slice(0, SF.n).join('')}` });
  if (ok && SF.n === 3) unlock(active(), 'safe_3');
  setStatus('safeStatus', ok ? `Geknackt! Code ${real.slice(0, SF.n).join('')}: ${signed(r.profit)}.` : `Falsch. Der Code war ${real.slice(0, SF.n).join('')}.`, ok ? 'win' : 'lose');
  await sleep(calm() ? 10 : 400);
  SF.busy = false; $('#safeBtn').disabled = false; return true;
}
function initSafe() {
  seg('safeN', v => { SF.n = +v; $('#safeMult').textContent = fx(SF_MULT[SF.n]); $('#safeChance').textContent = (100 / Math.pow(10, SF.n)).toLocaleString('de-DE') + ' %'; sfRender(); });
  $('#safeDials').addEventListener('click', e => {
    const b = e.target.closest('[data-sd]'); if (!b || SF.busy) return;
    const [i, d] = b.dataset.sd.split(':').map(Number); SF.code[i] = (SF.code[i] + d + 10) % 10; sfx.click(); sfRender();
  });
  $('#safeBtn').onclick = sfPlay; autoplay('safeAuto', 'safe', sfPlay);
  sfRender();
}
ART.safe = `<rect x="14" y="14" width="92" height="92" rx="10" fill="currentColor"/><rect x="22" y="22" width="76" height="76" rx="6" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="3"/>
  <circle cx="60" cy="60" r="22" fill="${INK}" opacity=".85"/><circle cx="60" cy="60" r="16" fill="none" stroke="${IVORY}" stroke-width="3" stroke-dasharray="3 5"/><path d="M60 60l10-8" stroke="#dba642" stroke-width="4" stroke-linecap="round"/>
  <rect x="92" y="44" width="8" height="32" rx="3" fill="${INK}" opacity=".6"/>`;

/* ---------- XP-Boost im Shop ---------- */
const BOOSTS = [['30', '30 Minuten', 30, 1200], ['60', '1 Stunde', 60, 2000], ['180', '3 Stunden', 180, 5000]];
const boostLeft = a => Math.max(0, (a.boostUntil || 0) - Date.now());
const _xpBoost5 = xpBoost;
xpBoost = g => _xpBoost5(g) * (boostLeft(active()) > 0 ? 2 : 1);
function boostHtml() {
  const a = active(), left = boostLeft(a);
  return `<div class="boost"><div class="boost-ico">⚡</div><div><h2>XP-Boost</h2><p>${left ? `<b>Aktiv:</b> doppelte XP noch ${Math.ceil(left / 60000)} Min. Kaufen verlängert.` : 'Doppelte XP auf jede Runde. Stapelt sich mit Spiel des Tages und Happy Hour.'}</p>
    <div class="row">${BOOSTS.map(([id, n, , p]) => `<button class="btn" data-boost="${id}">${n}<small>${money(p)}</small></button>`).join('')}</div></div></div>`;
}
function buyBoost(id) {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  const b = BOOSTS.find(x => x[0] === id); if (!b) return;
  if (a.balance < b[3]) return toast(`Dafür fehlen dir noch ${money(b[3] - a.balance)}.`);
  if (!confirm(`XP-Boost ${b[1]} für ${money(b[3])} kaufen?`)) return;
  a.balance -= b[3]; a.tx.unshift({ t: Date.now(), l: 'Shop: XP-Boost ' + b[1], a: -b[3] }); a.tx.length = Math.min(a.tx.length, 40);
  a.boostUntil = Math.max(Date.now(), a.boostUntil || 0) + b[2] * 60000;
  unlock(a, 'boost'); save(); sfx.buy(); toast(`XP-Boost aktiv: <b>${b[1]}</b>`, 'win'); renderTop('down'); renderShop();
}
function initExtra5() {
  initSafe();
  const deco5 = () => $$('.gtile').forEach(t => { if (t.querySelector('[data-go]')?.dataset.go === 'safe' && !t.querySelector('.new-badge')) t.insertAdjacentHTML('beforeend', '<span class="new-badge">Neu</span>'); });
  new MutationObserver(deco5).observe($('#games'), { childList: true }); deco5();
  const _rs5 = renderShop;
  renderShop = () => { _rs5(); let bx = $('#boostBox'); if (!bx) { bx = document.createElement('div'); bx.id = 'boostBox'; $('#mysteryBox').after(bx); } bx.innerHTML = boostHtml(); };
  hooks.shop = renderShop;
  document.addEventListener('click', e => { const b = e.target.closest('[data-boost]'); if (b) buyBoost(b.dataset.boost); });
  // Boost-Anzeige oben
  setInterval(() => { const a = active(), on = boostLeft(a) > 0; document.body.classList.toggle('xp-boost', on); }, 5000);
  document.body.classList.toggle('xp-boost', boostLeft(active()) > 0);
}
