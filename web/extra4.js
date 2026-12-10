/* =====================================================================
   Darkbet-Erweiterung, Teil 4: Ballon, Sternschnuppen
   ===================================================================== */
GAMES.push({ id: 'balloon', name: 'Ballon', desc: 'Aufpumpen, bis du dich nicht mehr traust.', fact: 'Bis über 1000×', tint: '#ff7a8a' });
TITLES.balloon = 'Ballon'; CAT.balloon = 'orig';
ACH.push(['bal_20', 'Lungenvolumen', 'Pumpe einen Ballon 20-mal auf, ohne dass er platzt.'], ['star_10', 'Sternenfänger', 'Fange 10 Sternschnuppen.']);
Object.assign(ACH_REWARD_EXTRA, { bal_20: 2000, star_10: 1000 });
Object.assign(sfx, {
  pump: n => tone(220 + n * 22, 0.12, 'triangle', 0.4, 300 + n * 24),
  pop: () => { noise(0.25, 1, 2500, 'highpass'); tone(90, 0.2, 'sine', 0.8, 40); },
});

const BL_Q = { easy: 0.06, medium: 0.12, hard: 0.22 }, BL_MAX = 40;
const BL = { on: false, busy: false, bet: 0, n: 0, diff: 'medium' };
const blMult = n => n ? Math.floor(0.98 / Math.pow(1 - BL_Q[BL.diff], n) * 100) / 100 : 1;
let blLock = () => {};
function blDraw(popped) {
  const b = $('#balloon'), sc = 0.5 + Math.min(1, BL.n / 22) * 0.6;
  b.style.setProperty('--s', popped ? 0 : sc);
  b.style.setProperty('--bc', BL.n > 15 ? '#c8242a' : BL.n > 8 ? '#ee4b45' : '#ff7a8a');
  b.classList.toggle('tense', BL.on && BL.n > 10);
  b.classList.toggle('popped', !!popped);
  $('#balMult').textContent = fx(blMult(BL.n));
}
function blUI() {
  const btn = $('#balBtn');
  $('#balPumps').textContent = BL.n; $('#balRisk').textContent = Math.round(BL_Q[BL.diff] * 100) + ' %';
  $('#balPump').disabled = !BL.on || BL.busy;
  $('#balPump').textContent = BL.on ? `Pumpen (${fx(blMult(BL.n + 1))})` : 'Pumpen';
  btn.classList.toggle('cash', BL.on); btn.classList.toggle('primary', !BL.on);
  btn.textContent = BL.on ? (BL.n ? `${money(BL.bet * blMult(BL.n))} auszahlen` : 'Erst pumpen …') : 'Ballon holen';
  btn.disabled = BL.busy || (BL.on && !BL.n); betInput('balloon').disabled = BL.on; blLock(BL.on);
}
function blStart() {
  const bet = getBet('balloon'); if (!takeBet(bet)) return;
  Object.assign(BL, { on: true, bet, n: 0 }); $('#balBurst').innerHTML = ''; sfx.click();
  setStatus('balStatus', 'Tippe auf „Pumpen“ oder direkt auf den Ballon.'); blDraw(); blUI();
}
async function blPump() {
  if (!BL.on || BL.busy) return;
  BL.busy = true; blUI();
  const safe = rnd() >= BL_Q[BL.diff];
  sfx.pump(BL.n); $('#balloon').classList.add('puff');
  await sleep(calm() ? 20 : 260); $('#balloon').classList.remove('puff');
  if (!safe) {
    BL.on = false; BL.busy = false; sfx.pop();
    try { navigator.vibrate && navigator.vibrate([120, 40, 60]); } catch (e) {}
    $('#balBurst').innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 360 / 14}deg;--d:${60 + rint(60)}px"></i>`).join('');
    blDraw(true);
    settle('balloon', BL.bet, 0, { label: `geplatzt bei ${BL.n + 1}` });
    setStatus('balStatus', `PENG! Beim ${BL.n + 1}. Stoß geplatzt. ${money(BL.bet)} weg.`, 'lose');
    return blUI();
  }
  BL.n++; BL.busy = false; blDraw();
  if (BL.n >= 20) unlock(active(), 'bal_20');
  if (BL.n >= BL_MAX) return blCash();
  setStatus('balStatus', `${BL.n} Stöße – ${fx(blMult(BL.n))}. Weiter oder auszahlen?`, 'win'); blUI();
}
function blCash() {
  if (!BL.on || !BL.n) return;
  BL.on = false; const r = settle('balloon', BL.bet, BL.bet * blMult(BL.n), { label: `${BL.n} Stöße` });
  setStatus('balStatus', `Nach ${BL.n} Stößen ausgezahlt: ${signed(r.profit)}.`, 'win');
  $('#balloon').classList.add('fly');
  setTimeout(() => { $('#balloon').classList.remove('fly'); BL.n = 0; blDraw(); blUI(); }, calm() ? 10 : 900);
  blUI();
}
function initBalloon() {
  const s = seg('balDiff', v => { BL.diff = v; blDraw(); blUI(); }); blLock = on => s.lock(on);
  $('#balBtn').onclick = () => BL.on ? blCash() : blStart();
  $('#balPump').onclick = blPump; $('#balloon').onclick = () => BL.on && blPump();
  blDraw(); blUI();
}

/* ---------- Sternschnuppen: ab und zu fliegt ein Stern durchs Bild ---------- */
const STAR_DAY_MAX = 12;
function starState(a) { if (!a.stars || a.stars.day !== today()) a.stars = { day: today(), n: 0, total: (a.stars && a.stars.total) || 0 }; return a.stars; }
function shootingStar() {
  const a = active(); if (document.hidden || calm() || isLocked(a) || starState(a).n >= STAR_DAY_MAX || $('.shoot-star')) return;
  const s = document.createElement('button'); s.className = 'shoot-star'; s.setAttribute('aria-label', 'Sternschnuppe fangen');
  s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6z" fill="#ffd77a"/></svg>';
  const y0 = 90 + Math.random() * (innerHeight * 0.45), ltr = Math.random() < 0.5;
  s.style.top = y0 + 'px'; document.body.append(s);
  const anim = s.animate([{ transform: `translateX(${ltr ? -60 : innerWidth + 20}px) translateY(0) rotate(0)` }, { transform: `translateX(${ltr ? innerWidth + 20 : -60}px) translateY(${80 + Math.random() * 80}px) rotate(${ltr ? 540 : -540}deg)` }], { duration: 5200, easing: 'linear' });
  anim.onfinish = () => s.remove();
  s.onclick = e => {
    e.stopPropagation(); anim.pause();
    const a2 = active(), st = starState(a2), amt = [50, 75, 100, 150, 250, 500][Math.min(5, Math.floor(rnd() * rnd() * 6.99))];
    st.n++; st.total++; credit(a2, amt, 'Sternschnuppe'); if (st.total >= 10) unlock(a2, 'star_10'); save();
    sfx.chime(); flyCoins(10, s.getBoundingClientRect()); renderTop('up');
    toast(`Sternschnuppe gefangen: <b>+${money(amt)}</b>`, 'win', 2200);
    s.classList.add('caught'); setTimeout(() => s.remove(), 400);
  };
}
ART.balloon = `<path d="M60 112v-22" stroke="${IVORY}" stroke-width="2"/><path d="M60 8C36 8 22 28 22 48c0 24 20 38 34 44l-3 6h14l-3-6c14-6 34-20 34-44C98 28 84 8 60 8z" fill="currentColor"/><ellipse cx="46" cy="32" rx="8" ry="13" fill="#fff" opacity=".35" transform="rotate(-25 46 32)"/><path d="M100 30l4-8M106 40l8-2M98 18l2-9" stroke="${IVORY}" stroke-width="3" stroke-linecap="round"/>`;
function initExtra4() {
  initBalloon();
  const deco4 = () => $$('.gtile').forEach(t => { if (t.querySelector('[data-go]')?.dataset.go === 'balloon' && !t.querySelector('.new-badge')) t.insertAdjacentHTML('beforeend', '<span class="new-badge">Neu</span>'); });
  new MutationObserver(deco4).observe($('#games'), { childList: true }); deco4();
  setInterval(() => { if (!BL.on && Math.random() < 0.22) shootingStar(); }, 20000);
  window.__dbStar = shootingStar;
}

/* ---------- Avatare im Shop ---------- */
SHOP.avatar = { name: 'Avatar', items: [['', 'Standard', 0], ['😎', 'Cool', 1500], ['🦊', 'Fuchs', 2000], ['🤖', 'Roboter', 3000], ['🐺', 'Wolf', 3500], ['💀', 'Totenkopf', 5000], ['🦄', 'Einhorn', 6000], ['🦁', 'Löwe', 8000], ['🐉', 'Drache', 12000], ['👑', 'Krone', 25000]] };
const _shopState4 = shopState;
shopState = a => { const s = _shopState4(a); if (typeof s.avatar !== 'string') s.avatar = ''; return s; };
const _applyLook4 = applyLook;
applyLook = () => {
  _applyLook4();
  const av = shopState(active()).avatar;
  $$('button.who, .tabbar [data-go="profil"]').forEach(b => {
    let e = b.querySelector('.who-ava'); if (!e) { e = document.createElement('i'); e.className = 'who-ava'; b.querySelector('svg').after(e); }
    e.textContent = av; b.classList.toggle('has-ava', !!av);
  });
};
