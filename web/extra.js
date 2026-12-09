/* =====================================================================
   Darkbet-Erweiterung (App-Version)
   Neue Spiele: Rubbellos, Video-Poker, Münzwurf, Baccarat, Hühnerlauf
   Dazu: Login-Serie, Gratis-Dreh, Tages-Events, Happy Hour, Shop,
   Erfolge mit Belohnung, Feier-Bildschirme, Startbildschirm, neue Töne.
   Alles Spielgeld. Läuft im selben Bereich wie das Original-Skript.
   ===================================================================== */

GAMES.push(
  { id: 'scratch', name: 'Rubbellos', desc: 'Freirubbeln, drei gleiche gewinnen.', fact: 'Bis 250×', tint: '#f0c75e' },
  { id: 'poker', name: 'Video-Poker', desc: 'Jacks or Better: halten und tauschen.', fact: 'Royal Flush 250×', tint: '#6fc3ff' },
  { id: 'coin', name: 'Münzwurf', desc: 'Kopf oder Zahl – jede Serie verdoppelt.', fact: 'Bis 20 Würfe', tint: '#dba642' },
  { id: 'baccarat', name: 'Baccarat', desc: 'Spieler oder Bank – wer kommt näher an 9?', fact: 'Gleich zahlt 8:1', tint: '#ee4b45' },
  { id: 'chicken', name: 'Hühnerlauf', desc: 'Spur für Spur über die Straße.', fact: 'Bis 15 Spuren', tint: '#f08a4b' },
);
['scratch', 'poker', 'coin', 'baccarat', 'chicken'].forEach(id => TITLES[id] = GAMES.find(g => g.id === id).name);
Object.assign(TITLES, { shop: 'Shop', erfolge: 'Erfolge' });
Object.assign(CAT, { scratch: 'slots', poker: 'table', baccarat: 'table' });

/* ---------- Neue Töne ---------- */
Object.assign(sfx, {
  scratch: () => noise(0.06, 0.28, 2600 + Math.random() * 1400, 'bandpass'),
  flip: () => { for (let i = 0; i < 6; i++) tone(1800 + i * 90, 0.03, 'triangle', 0.25, null, i * 0.09); },
  step: () => { tone(420, 0.05, 'square', 0.25); tone(630, 0.06, 'square', 0.2, null, 0.05); },
  honk: () => { tone(330, 0.22, 'sawtooth', 0.6); tone(262, 0.3, 'sawtooth', 0.6, null, 0.18); noise(0.4, 1.2, 300, 'lowpass', 0.12); },
  chime: () => chord([784, 988, 1175, 1568], 0.09, 'sine', 0.9, 0.5),
  levelup: () => { chord([392, 523, 659, 784, 1047], 0.07, 'triangle', 1, 0.5); chord([784, 1047, 1319], 0.1, 'sine', 0.6, 0.6); sfx.coin(0.55); },
  buy: () => { sfx.coin(); tone(880, 0.12, 'sine', 0.5, 1320, 0.12); },
});

/* ---------- Mehr Erfolge, mit Belohnung ---------- */
ACH.push(
  ['scratch_win', 'Glückslos', 'Gewinne mit einem Rubbellos.'],
  ['scratch_7', 'Goldrausch', 'Rubbel dreimal die 7 frei.'],
  ['poker_flush', 'Gut gemischt', 'Hab im Video-Poker einen Flush oder besser.'],
  ['poker_quads', 'Vierling', 'Hab im Video-Poker vier Gleiche.'],
  ['coin_5', 'Münzmeister', 'Triff 5 Münzwürfe in Folge.'],
  ['coin_10', 'Kopfsache', 'Triff 10 Münzwürfe in Folge.'],
  ['bac_tie', 'Patt', 'Gewinne einen Unentschieden-Einsatz beim Baccarat.'],
  ['bac_natural', 'Natürliche Neun', 'Gewinne Baccarat mit einer 9 aus zwei Karten.'],
  ['chick_10', 'Mutiges Huhn', 'Schaffe 10 Spuren im Hühnerlauf.'],
  ['chick_all', 'Auf der anderen Seite', 'Bring das Huhn über alle 15 Spuren.'],
  ['streak_3', 'Wiederkommer', 'Hol dir 3 Tage am Stück die Login-Belohnung.'],
  ['streak_7', 'Treue Seele', 'Hol dir 7 Tage am Stück die Login-Belohnung.'],
  ['spin_1000', 'Hauptpreis', 'Triff beim Gratis-Dreh die 1.000 $.'],
  ['event_game', 'Spiel des Tages', 'Spiele eine Runde im Spiel des Tages.'],
  ['happy_hour', 'Feierabend', 'Spiele eine Runde in der Happy Hour.'],
  ['shop_first', 'Shopping', 'Kaufe etwas im Shop.'],
  ['shop_5', 'Sammler', 'Besitze 5 Shop-Artikel.'],
  ['level_10', 'Stammtisch', 'Erreiche Level 10.'],
  ['level_25', 'Legende', 'Erreiche Level 25.'],
  ['rounds_500', 'Dauerbrenner', 'Spiele 500 Runden.'],
  ['rounds_2000', 'Inventar', 'Spiele 2.000 Runden.'],
  ['big_win', 'Volltreffer', 'Lande einen großen Gewinn (10× oder 2.000 $).'],
  ['mult_100', 'Hundertfach', 'Gewinne mit Multiplikator 100× oder mehr.'],
  ['balance_100k', 'Sechsstellig', 'Besitze 100.000 $.'],
  ['wager_100k', 'Umsatzkönig', 'Setze insgesamt 100.000 $.'],
);
const ACH_REWARD_EXTRA = { balance_100k: 5000, wager_100k: 3000, level_25: 5000, rounds_2000: 3000, mult_100: 2500, chick_all: 2000, scratch_7: 2000, poker_quads: 1500, streak_7: 1500, spin_1000: 500, coin_10: 1500, balance_10k: 1000, level_10: 1500 };
const ACH_REWARD = key => ACH_REWARD_EXTRA[key] || 250;
unlock = (a, key) => {
  if (a.ach[key]) return;
  a.ach[key] = true;
  const def = ACH.find(x => x[0] === key), r = ACH_REWARD(key);
  credit(a, r, 'Erfolg');
  if (def) setTimeout(() => { toast(`Erfolg: <b>${def[1]}</b> · +${num(r)} $`, 'win', 3200); sfx.chime(); renderTop('up'); if (page === 'erfolge') renderErfolge(); }, 700);
};

/* ---------- Mehr Tagesaufgaben ---------- */
QUESTS.push(
  () => ({ t: 'rounds', goal: 40, reward: 400, text: 'Spiele 40 Runden' }),
  () => ({ t: 'wager', goal: 5000, reward: 450, text: 'Setze insgesamt 5.000 $' }),
  () => ({ t: 'wins', goal: 20, reward: 500, text: 'Gewinne 20 Runden' }),
  () => { const g = GAMES.slice(-5)[rint(5)]; return { t: 'game', g: g.id, goal: 8, reward: 250, text: `Spiele 8 Runden ${g.name}` }; },
  () => { const g = GAMES.slice(-5)[rint(5)]; return { t: 'gamewin', g: g.id, goal: 3, reward: 300, text: `Gewinne 3 Runden ${g.name}` }; },
);

/* ---------- Events: Spiel des Tages, Happy Hour, Wochenende ---------- */
const dayIndex = () => Math.floor(new Date(today() + 'T12:00:00').getTime() / 864e5);
function eventNow() {
  const d = new Date(), h = d.getHours(), wd = d.getDay();
  const n = dayIndex(), game = GAMES[(n * 7 + 3) % GAMES.length];
  return { game, happy: h >= 18 && h < 21, weekend: wd === 0 || wd === 6 };
}
function xpBoost(g) { const e = eventNow(); return (g === e.game.id ? 2 : 1) * (e.happy ? 1.5 : 1); }

/* ---------- Nach jeder Runde: Events, Erfolge, Feiern ---------- */
const _settleOrig = settle;
settle = function (g, bet, payout, o = {}) {
  const a = active(), lv0 = levelOf(a.xp).level;
  const r = _settleOrig(g, bet, payout, o);
  const s = a.stats, e = eventNow(), lv1 = levelOf(a.xp).level;
  if (g === e.game.id) unlock(a, 'event_game');
  if (e.happy) unlock(a, 'happy_hour');
  if (lv1 >= 10) unlock(a, 'level_10');
  if (lv1 >= 25) unlock(a, 'level_25');
  if (s.roundsPlayed >= 500) unlock(a, 'rounds_500');
  if (s.roundsPlayed >= 2000) unlock(a, 'rounds_2000');
  if (r.win && r.mult >= 100) unlock(a, 'mult_100');
  if (a.balance >= 100000) unlock(a, 'balance_100k');
  if (s.wagered >= 100000) unlock(a, 'wager_100k');
  const big = r.win && (r.mult >= 10 || r.profit >= 2000);
  if (big) unlock(a, 'big_win');
  save();
  if (big && !o.noCelebrate) celebrate(r.mult >= 50 ? 'MEGA-GEWINN' : 'GROSSER GEWINN', signed(r.profit), `${TITLES[g]} · ${fx(r.mult)}`);
  else if (lv1 > lv0) { celebrate('LEVEL ' + lv1, 'Aufgestiegen!', `Belohnung: +${num(100 * lv1)} $`); sfx.levelup(); }
  return r;
};

/* ---------- Feier-Bildschirm ---------- */
let celT = 0;
function celebrate(kicker, big, sub) {
  const el = $('#celebrate');
  $('#celKicker').textContent = kicker; $('#celBig').textContent = big; $('#celSub').textContent = sub;
  el.hidden = false; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  confetti(); try { navigator.vibrate && navigator.vibrate([40, 60, 40, 60, 120]); } catch (e) {}
  clearTimeout(celT); celT = setTimeout(closeCelebrate, 3200);
}
function closeCelebrate() { const el = $('#celebrate'); el.classList.remove('show'); clearTimeout(celT); setTimeout(() => { if (!el.classList.contains('show')) el.hidden = true; }, 260); }

/* ---------- Gemeinsame Karten-Helfer ---------- */
const SUITS = ['♠', '♥', '♦', '♣'];
function freshDeck(decks = 1) {
  const d = [];
  for (let k = 0; k < decks; k++) for (const s of SUITS) for (const r of RANKS) d.push({ r, s });
  for (let i = d.length - 1; i > 0; i--) { const j = rint(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const cardHtml = (c, cls = '') => bjCard(c).replace('class="card', `class="card ${cls}`);

/* =====================================================================
   Rubbellos
   ===================================================================== */
const SC_SYM = [['7', 250, 4, '#ee4b45'], ['★', 50, 20, '#dba642'], ['♦', 20, 50, '#6fc3ff'], ['☾', 10, 100, '#c9a0ff'], ['♣', 5, 300, '#62d9a3'], ['♥', 2, 1000, '#ff8d86'], ['$', 1, 1500, '#f4eadc']];
const SCR = { on: false, bet: 0, grid: [], win: -1, revealed: false, cleared: 0, n: 0, last: 0 };
function scratchTicket() {
  let r = rint(10000), win = -1;
  for (let i = 0; i < SC_SYM.length; i++) { if (r < SC_SYM[i][2]) { win = i; break; } r -= SC_SYM[i][2]; }
  const cells = [], count = SC_SYM.map(() => 0);
  if (win >= 0) { for (let k = 0; k < 3; k++) cells.push(win); count[win] = 3; }
  while (cells.length < 9) { const s = rint(SC_SYM.length); if (s !== win && count[s] < 2) { cells.push(s); count[s]++; } }
  for (let i = cells.length - 1; i > 0; i--) { const j = rint(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  return { cells, win };
}
function scratchPaint(cover) {
  const cv = $('#scratchCanvas'), box = cv.parentElement, w = box.clientWidth, h = box.clientHeight;
  if (!w) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
  if (!cover) return;
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#b8862c'); g.addColorStop(0.35, '#f3d48a'); g.addColorStop(0.55, '#c8963a'); g.addColorStop(1, '#f0c75e');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.globalAlpha = 0.16; c.fillStyle = '#5b3d0c';
  for (let i = 0; i < 140; i++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  c.globalAlpha = 0.5; c.font = '700 15px "Instrument Sans", sans-serif'; c.textAlign = 'center';
  for (let y = 34; y < h; y += 48) for (let x = (y / 48 % 2) * 60 + 30; x < w + 60; x += 120) c.fillText('$ $ $', x, y);
  c.globalAlpha = 1; c.fillStyle = '#3a2408'; c.font = '600 22px Fraunces, Georgia, serif';
  c.fillText(SCR.on ? 'Hier rubbeln' : 'Los kaufen', w / 2, h / 2 + 8);
}
function scratchGrid() {
  $('#sgrid').innerHTML = SCR.grid.map((s, i) => `<div class="scell${SCR.revealed && s === SCR.win ? ' hit' : ''}" style="color:${SC_SYM[s][3]}"><b>${SC_SYM[s][0]}</b><small>${SC_SYM[s][1]}×</small></div>`).join('');
}
function scratchUI() {
  $('#scratchBtn').disabled = SCR.on; $('#scratchAll').disabled = !SCR.on; betInput('scratch').disabled = SCR.on;
  $('#scratchBtn').textContent = SCR.on ? 'Erst freirubbeln …' : 'Los kaufen';
}
function scratchBuy() {
  if (SCR.on) return;
  const bet = getBet('scratch'); if (!takeBet(bet)) return;
  const t = scratchTicket();
  Object.assign(SCR, { on: true, bet, grid: t.cells, win: t.win, revealed: false, n: SCR.n + 1 });
  $('#scratchFoot').textContent = `Los Nr. ${String(active().fair.nonce).padStart(6, '0')} · Einsatz ${money(bet)}`;
  $('#scratchCanvas').classList.remove('gone');
  scratchGrid(); scratchPaint(true); sfx.card();
  setStatus('scratchStatus', 'Rubbel die Felder mit dem Finger frei.'); scratchUI();
}
function scratchFinish() {
  if (!SCR.on) return;
  SCR.on = false; SCR.revealed = true;
  $('#scratchCanvas').classList.add('gone');
  scratchGrid();
  const m = SCR.win >= 0 ? SC_SYM[SCR.win][1] : 0;
  const r = settle('scratch', SCR.bet, SCR.bet * m, { label: m ? `3× ${SC_SYM[SCR.win][0]}` : 'Niete' });
  if (m) { unlock(active(), 'scratch_win'); if (SCR.win === 0) unlock(active(), 'scratch_7'); }
  setStatus('scratchStatus', m ? `Dreimal ${SC_SYM[SCR.win][0]}! ${signed(r.profit)}.` : `Leider eine Niete. ${money(SCR.bet)} weg.`, m ? 'win' : 'lose');
  scratchUI();
}
function scratchCheck() {
  const cv = $('#scratchCanvas'), c = cv.getContext('2d');
  const d = c.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, n = 0;
  for (let i = 3; i < d.length; i += 4 * 24) { n++; if (d[i] < 40) clear++; }
  if (clear / n > 0.55) scratchFinish();
}
function initScratch() {
  $('#scratchPays').innerHTML = SC_SYM.map(s => `<div><dt><span style="color:${s[3]};font-weight:700">${s[0]} ${s[0]} ${s[0]}</span></dt><dd>${s[1]}×</dd></div>`).join('');
  $('#scratchBtn').onclick = scratchBuy; $('#scratchAll').onclick = scratchFinish;
  const cv = $('#scratchCanvas'); let down = false, last = null, moves = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const rub = e => {
    if (!down || !SCR.on) return;
    const c = cv.getContext('2d'), p = pos(e);
    c.globalCompositeOperation = 'destination-out'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 38;
    c.beginPath(); c.moveTo(...(last || p)); c.lineTo(...p); c.stroke(); last = p;
    if (++moves % 3 === 0) sfx.scratch();
    if (moves % 12 === 0) { scratchCheck(); try { navigator.vibrate && navigator.vibrate(4); } catch (x) {} }
  };
  cv.addEventListener('pointerdown', e => { if (!SCR.on) return; down = true; last = null; cv.setPointerCapture(e.pointerId); rub(e); });
  cv.addEventListener('pointermove', rub);
  const up = () => { if (down) { down = false; last = null; if (SCR.on) scratchCheck(); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  SCR.grid = Array.from({ length: 9 }, (_, i) => i % SC_SYM.length); scratchGrid();
  hooks.scratch = () => requestAnimationFrame(() => scratchPaint(!SCR.revealed));
  scratchUI();
}

/* =====================================================================
   Video-Poker (Jacks or Better)
   ===================================================================== */
const VP_PAY = [['Royal Flush', 250], ['Straight Flush', 50], ['Vierling', 25], ['Full House', 9], ['Flush', 6], ['Straße', 4], ['Drilling', 3], ['Zwei Paare', 2], ['Buben oder besser', 1]];
const VP = { phase: 'idle', deck: [], hand: [], held: [false, false, false, false, false], bet: 0 };
const vpVal = c => c.r === 'A' ? 14 : c.r === 'K' ? 13 : c.r === 'Q' ? 12 : c.r === 'J' ? 11 : +c.r;
function vpRank(h) {
  const v = h.map(vpVal).sort((a, b) => a - b), flush = h.every(c => c.s === h[0].s);
  const cnt = {}; v.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const groups = Object.entries(cnt).map(([k, n]) => [n, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const uniq = groups.length === 5, wheel = v.join() === '2,3,4,5,14';
  const straight = uniq && (v[4] - v[0] === 4 || wheel);
  if (straight && flush) return v[0] === 10 ? 0 : 1;
  if (groups[0][0] === 4) return 2;
  if (groups[0][0] === 3 && groups[1][0] === 2) return 3;
  if (flush) return 4;
  if (straight) return 5;
  if (groups[0][0] === 3) return 6;
  if (groups[0][0] === 2 && groups[1][0] === 2) return 7;
  if (groups[0][0] === 2 && groups[0][1] >= 11) return 8;
  return -1;
}
function vpUI(hit = -1) {
  $('#vpPay').innerHTML = VP_PAY.map(([n, m], i) => `<div class="${i === hit ? 'on' : ''}"><span>${n}</span><b>${m}×</b></div>`).join('');
  $('#vpHand').innerHTML = VP.hand.length ? VP.hand.map((c, i) => `<button class="vp-slot${VP.held[i] ? ' held' : ''}" data-i="${i}" ${VP.phase === 'hold' ? '' : 'disabled'}><em>Halten</em>${cardHtml(c)}</button>`).join('')
    : Array.from({ length: 5 }, () => `<div class="vp-slot"><div class="card back"></div></div>`).join('');
  const btn = $('#pokerBtn');
  btn.textContent = VP.phase === 'hold' ? 'Tauschen' : 'Karten geben';
  betInput('poker').disabled = VP.phase === 'hold';
}
function vpDeal() {
  const bet = getBet('poker'); if (!takeBet(bet)) return;
  VP.deck = freshDeck(); VP.hand = VP.deck.splice(0, 5); VP.held = [false, false, false, false, false]; VP.bet = bet; VP.phase = 'hold';
  const r = vpRank(VP.hand); sfx.card();
  // Vorschlag: Paare, Drillinge usw. automatisch halten
  if (r >= 0) { const cnt = {}; VP.hand.forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1); VP.held = VP.hand.map(c => r <= 5 && r !== 2 ? true : cnt[c.r] > 1); }
  $('#vpRank').textContent = r >= 0 ? VP_PAY[r][0] + ' auf der Hand' : '';
  setStatus('pokerStatus', r >= 0 ? 'Vorschlag ist markiert. Tippe Karten zum Halten an, dann tauschen.' : 'Tippe die Karten an, die du halten willst.');
  vpUI(r);
}
function vpDraw() {
  VP.hand = VP.hand.map((c, i) => VP.held[i] ? c : VP.deck.shift());
  VP.phase = 'idle'; sfx.card();
  const r = vpRank(VP.hand), m = r >= 0 ? VP_PAY[r][1] : 0;
  const res = settle('poker', VP.bet, VP.bet * m, { label: r >= 0 ? VP_PAY[r][0] : 'Nichts' });
  if (r >= 0 && r <= 4) unlock(active(), 'poker_flush');
  if (r >= 0 && r <= 2) unlock(active(), 'poker_quads');
  $('#vpRank').textContent = r >= 0 ? VP_PAY[r][0] : 'Kein Gewinn';
  setStatus('pokerStatus', r >= 0 ? `${VP_PAY[r][0]}: ${signed(res.profit)}.` : `Nichts dabei. ${money(VP.bet)} weg.`, r >= 0 ? (res.profit >= 0 ? 'win' : '') : 'lose');
  VP.held = [false, false, false, false, false]; vpUI(r);
}
function initPoker() {
  $('#pokerBtn').onclick = () => VP.phase === 'hold' ? vpDraw() : vpDeal();
  $('#vpHand').addEventListener('click', e => {
    const b = e.target.closest('.vp-slot[data-i]'); if (!b || VP.phase !== 'hold') return;
    const i = +b.dataset.i; VP.held[i] = !VP.held[i]; b.classList.toggle('held', VP.held[i]); sfx.click();
  });
  vpUI();
}

/* =====================================================================
   Münzwurf
   ===================================================================== */
const CF = { on: false, bet: 0, steps: 0, busy: false, rot: 0, trail: [] };
const cfMult = k => 1.98 ** k;
function coinUI() {
  const btn = $('#coinBtn');
  $('#coinSteps').textContent = CF.steps; $('#coinMult').textContent = fx(cfMult(CF.steps)); $('#coinNext').textContent = fx(cfMult(CF.steps + 1));
  ['#coinH', '#coinT'].forEach(id => $(id).disabled = !CF.on || CF.busy || CF.steps >= 20);
  btn.classList.toggle('cash', CF.on); btn.classList.toggle('primary', !CF.on);
  btn.textContent = CF.on ? (CF.steps ? `${money(CF.bet * cfMult(CF.steps))} auszahlen` : 'Kopf oder Zahl …') : 'Runde starten';
  btn.disabled = CF.busy || (CF.on && !CF.steps); betInput('coin').disabled = CF.on;
  $('#coinTrail').innerHTML = CF.trail.slice(-12).map(t => `<span class="${t[1] ? 'ok' : 'no'}">${t[0] ? 'Z' : 'K'}</span>`).join('');
}
function coinStart() {
  const bet = getBet('coin'); if (!takeBet(bet)) return;
  Object.assign(CF, { on: true, bet, steps: 0, trail: [] }); sfx.click();
  setStatus('coinStatus', 'Kopf oder Zahl?'); coinUI();
}
async function coinThrow(pick) {
  if (!CF.on || CF.busy) return;
  CF.busy = true; coinUI();
  const side = rint(2), ok = side === pick, coin = $('#coin');
  CF.rot += 1800 + ((side ? 180 : 0) - (CF.rot % 360) + 360) % 360;
  coin.style.transform = `rotateY(${CF.rot}deg)`; coin.classList.remove('land'); sfx.flip();
  await sleep(calm() ? 50 : 1100);
  coin.classList.add('land');
  CF.trail.push([side, ok]); CF.busy = false;
  if (!ok) {
    CF.on = false; settle('coin', CF.bet, 0, { label: `${CF.steps} Treffer` });
    setStatus('coinStatus', `${side ? 'Zahl' : 'Kopf'} – daneben. ${money(CF.bet)} weg.`, 'lose');
  } else {
    CF.steps++; sfx.streak(CF.steps);
    if (CF.steps >= 5) unlock(active(), 'coin_5');
    if (CF.steps >= 10) unlock(active(), 'coin_10');
    if (CF.steps >= 20) { coinCash(); return; }
    setStatus('coinStatus', `${side ? 'Zahl' : 'Kopf'}! ${CF.steps} in Folge – weiter oder auszahlen?`, 'win');
  }
  coinUI();
}
function coinCash() {
  if (!CF.on || !CF.steps) return;
  CF.on = false; const r = settle('coin', CF.bet, CF.bet * cfMult(CF.steps), { label: `${CF.steps} Treffer` });
  setStatus('coinStatus', `Ausgezahlt nach ${CF.steps} Treffern: ${signed(r.profit)}.`, 'win'); coinUI();
}
function initCoin() {
  $('#coinBtn').onclick = () => CF.on ? coinCash() : coinStart();
  $('#coinH').onclick = () => coinThrow(0); $('#coinT').onclick = () => coinThrow(1);
  coinUI();
}

/* =====================================================================
   Baccarat
   ===================================================================== */
const BAC = { side: 'p', busy: false, shoe: [], road: [] };
const bacVal = c => c.r === 'A' ? 1 : ['10', 'J', 'Q', 'K'].includes(c.r) ? 0 : +c.r;
const bacSum = h => h.reduce((s, c) => s + bacVal(c), 0) % 10;
function bacDraw() { if (BAC.shoe.length < 30) BAC.shoe = freshDeck(8); return BAC.shoe.pop(); }
function bacRoad() { $('#bacRoad').innerHTML = BAC.road.slice(-24).map(x => `<span class="${x}">${x === 'p' ? 'S' : x === 'b' ? 'B' : 'G'}</span>`).join(''); }
async function bacPlay() {
  if (BAC.busy) return;
  const bet = getBet('baccarat'); if (!takeBet(bet)) return;
  BAC.busy = true; $('#bacBtn').disabled = true; betInput('baccarat').disabled = true;
  const P = [], B = [], show = async () => {
    $('#bacP').innerHTML = P.map(c => cardHtml(c)).join(''); $('#bacB').innerHTML = B.map(c => cardHtml(c)).join('');
    $('#bacPSum').textContent = P.length ? bacSum(P) : ''; $('#bacBSum').textContent = B.length ? bacSum(B) : '';
    sfx.card(); await sleep(calm() ? 30 : 380);
  };
  $('#bacPSide').className = 'bac-side'; $('#bacBSide').className = 'bac-side';
  P.push(bacDraw()); await show(); B.push(bacDraw()); await show(); P.push(bacDraw()); await show(); B.push(bacDraw()); await show();
  const natural = bacSum(P) >= 8 || bacSum(B) >= 8;
  let p3 = null;
  if (!natural) {
    if (bacSum(P) <= 5) { p3 = bacDraw(); P.push(p3); await show(); }
    const b = bacSum(B), v = p3 ? bacVal(p3) : -1;
    const bankDraws = p3 === null ? b <= 5 : b <= 2 || (b === 3 && v !== 8) || (b === 4 && v >= 2 && v <= 7) || (b === 5 && v >= 4 && v <= 7) || (b === 6 && (v === 6 || v === 7));
    if (bankDraws) { B.push(bacDraw()); await show(); }
  }
  const ps = bacSum(P), bs = bacSum(B), res = ps > bs ? 'p' : bs > ps ? 'b' : 't';
  BAC.road.push(res); bacRoad();
  $('#bacPSide').classList.toggle('won', res === 'p'); $('#bacBSide').classList.toggle('won', res === 'b');
  const side = BAC.side;
  const payout = res === 't' ? (side === 't' ? bet * 9 : bet) : side === res ? (side === 'b' ? bet * 1.95 : bet * 2) : 0;
  const r = settle('baccarat', bet, payout, { label: res === 'p' ? `Spieler ${ps}:${bs}` : res === 'b' ? `Bank ${bs}:${ps}` : `Gleich ${ps}` });
  if (res === 't' && side === 't') unlock(active(), 'bac_tie');
  if (r.win && ((res === 'p' && P.length === 2 && ps === 9) || (res === 'b' && B.length === 2 && bs === 9))) unlock(active(), 'bac_natural');
  const who = res === 'p' ? `Spieler gewinnt ${ps} zu ${bs}` : res === 'b' ? `Bank gewinnt ${bs} zu ${ps}` : `Gleichstand ${ps} zu ${bs}`;
  setStatus('bacStatus', `${who}. ${r.profit ? signed(r.profit) : 'Einsatz zurück'}.`, r.win ? 'win' : r.profit < 0 ? 'lose' : '');
  BAC.busy = false; $('#bacBtn').disabled = false; betInput('baccarat').disabled = false;
  return true;
}
function initBaccarat() {
  seg('bacSide', v => BAC.side = v);
  $('#bacBtn').onclick = bacPlay; bacRoad();
}

/* =====================================================================
   Hühnerlauf
   ===================================================================== */
const CH_LANES = 15, CH_P = { easy: 0.92, medium: 0.84, hard: 0.7 };
const CK = { on: false, bet: 0, lane: 0, diff: 'medium', dead: -1, busy: false };
const chMult = k => k ? 0.99 / CH_P[CK.diff] ** k : 1;
const CHICK = `<svg viewBox="0 0 40 40" class="chick"><ellipse cx="20" cy="25" rx="12" ry="11" fill="#fff6e6"/><circle cx="26" cy="13" r="7.5" fill="#fff6e6"/><path d="M33 13l5 2-5 2z" fill="#f2a33a"/><circle cx="28" cy="11.500" r="1.400" fill="#1b0f14"/><path d="M24 5.500c1-3 3-3 3.500 0 1-2.500 3-2 2.500.5" fill="#ee4b45"/><path d="M14 35v4M22 35v4" stroke="#f2a33a" stroke-width="2.200" stroke-linecap="round"/><path d="M9 24c3 3 7 3 10 0" fill="none" stroke="#e8d8bc" stroke-width="2"/></svg>`;
const CAR = `<svg viewBox="0 0 40 60" class="car"><rect x="5" y="4" width="30" height="52" rx="9" fill="#ee4b45"/><rect x="9" y="14" width="22" height="12" rx="3" fill="#1b0f14" opacity=".7"/><rect x="9" y="36" width="22" height="9" rx="3" fill="#1b0f14" opacity=".55"/><rect x="8" y="1" width="7" height="4" rx="1.500" fill="#ffd36b"/><rect x="25" y="1" width="7" height="4" rx="1.500" fill="#ffd36b"/></svg>`;
function chickRoad(scroll = true) {
  const road = $('#road'); let h = `<div class="lane start">${CK.lane === 0 && CK.dead < 0 ? CHICK : ''}<small>Start</small></div>`;
  for (let i = 1; i <= CH_LANES; i++) {
    const here = CK.lane === i && CK.dead < 0, dead = CK.dead === i, done = i < CK.lane || (i === CK.lane && CK.dead < 0);
    h += `<div class="lane${done ? ' done' : ''}${dead ? ' dead' : ''}${i === CK.lane + 1 && CK.on ? ' next' : ''}"><span class="lm">${fx(chMult(i))}</span>${here ? CHICK : ''}${dead ? CAR + '<b class="splat">✕</b>' : ''}<i class="cone"></i></div>`;
  }
  h += `<div class="lane goal"><small>Ziel</small></div>`;
  road.innerHTML = h;
  if (scroll) { const cur = road.children[Math.max(0, (CK.dead > 0 ? CK.dead : CK.lane))]; if (cur) road.parentElement.scrollTo({ left: cur.offsetLeft - road.parentElement.clientWidth / 2 + cur.offsetWidth / 2, behavior: calm() ? 'auto' : 'smooth' }); }
}
let chickLock = () => {};
function chickUI() {
  const btn = $('#chickBtn');
  $('#chickLanes').textContent = `${CK.lane} von ${CH_LANES}`; $('#chickMult').textContent = fx(chMult(CK.lane));
  $('#chickChance').textContent = CK.on ? Math.round(CH_P[CK.diff] * 100) + ' %' : '–';
  $('#chickStep').disabled = !CK.on || CK.busy;
  $('#chickStep').textContent = CK.on ? `Nächste Spur (${fx(chMult(CK.lane + 1))})` : 'Nächste Spur';
  btn.classList.toggle('cash', CK.on); btn.classList.toggle('primary', !CK.on);
  btn.textContent = CK.on ? (CK.lane ? `${money(CK.bet * chMult(CK.lane))} auszahlen` : 'Erst eine Spur laufen …') : 'Loslaufen';
  btn.disabled = CK.busy || (CK.on && !CK.lane); betInput('chicken').disabled = CK.on; chickLock(CK.on);
}
function chickStart() {
  const bet = getBet('chicken'); if (!takeBet(bet)) return;
  Object.assign(CK, { on: true, bet, lane: 0, dead: -1 }); sfx.click();
  setStatus('chickStatus', 'Tippe auf „Nächste Spur“ oder auf die markierte Spur.'); chickRoad(); chickUI();
}
async function chickStep() {
  if (!CK.on || CK.busy) return;
  CK.busy = true; chickUI();
  const next = CK.lane + 1, safe = rnd() < CH_P[CK.diff];
  await sleep(calm() ? 20 : 220);
  if (!safe) {
    CK.on = false; CK.dead = next; CK.busy = false; sfx.honk();
    try { navigator.vibrate && navigator.vibrate([80, 40, 120]); } catch (e) {}
    settle('chicken', CK.bet, 0, { label: `Spur ${next}` });
    setStatus('chickStatus', `Auf Spur ${next} erwischt. ${money(CK.bet)} weg.`, 'lose');
    chickRoad(); return chickUI();
  }
  CK.lane = next; CK.busy = false; sfx.step();
  if (CK.lane >= 10) unlock(active(), 'chick_10');
  if (CK.lane >= CH_LANES) { unlock(active(), 'chick_all'); chickRoad(); return chickCash(); }
  setStatus('chickStatus', `Spur ${CK.lane} geschafft – weiter oder auszahlen?`, 'win');
  chickRoad(); chickUI();
}
function chickCash() {
  if (!CK.on || !CK.lane) return;
  CK.on = false; const r = settle('chicken', CK.bet, CK.bet * chMult(CK.lane), { label: `${CK.lane} Spuren` });
  setStatus('chickStatus', `Nach ${CK.lane} Spuren ausgezahlt: ${signed(r.profit)}.`, 'win'); chickRoad(false); chickUI();
}
function initChicken() {
  const s = seg('chickDiff', v => { CK.diff = v; chickRoad(false); chickUI(); }); chickLock = on => s.lock(on);
  $('#chickBtn').onclick = () => CK.on ? chickCash() : chickStart();
  $('#chickStep').onclick = chickStep;
  $('#road').addEventListener('click', e => { const l = e.target.closest('.lane.next'); if (l) chickStep(); });
  hooks.chicken = () => chickRoad(false);
  chickRoad(false); chickUI();
}

/* =====================================================================
   Tägliche Belohnungen: Login-Serie und Gratis-Dreh
   ===================================================================== */
const STREAK = [100, 150, 250, 400, 600, 800, 1500];
const DSEG = [50, 150, 75, 300, 100, 500, 75, 1000, 150, 250];
function streakInfo(a) {
  const s = a.streak && typeof a.streak === 'object' ? a.streak : (a.streak = { last: '', n: 0 });
  const t = dayIndex(), last = s.last ? Math.floor(new Date(s.last + 'T12:00:00').getTime() / 864e5) : -99;
  const claimed = last === t, alive = claimed || last === t - 1;
  const n = alive ? s.n : 0, idx = claimed ? (n - 1) % 7 : n % 7;
  return { s, claimed, n, idx, reward: STREAK[idx] * (eventNow().weekend ? 2 : 1) };
}
const spunToday = a => a.spin === today();
function dailyRender() {
  const a = active(), st = streakInfo(a), weekend = eventNow().weekend;
  $('#dailyHint').textContent = weekend ? 'Wochenende: Die Login-Serie zahlt heute doppelt.' : 'Komm jeden Tag wieder – die Serie wird jeden Tag wertvoller.';
  $('#streakDays').innerHTML = STREAK.map((r, i) => {
    const done = i < st.idx || (st.claimed && i === st.idx), cur = i === st.idx;
    return `<div class="sday${done ? ' done' : ''}${cur && !st.claimed ? ' cur' : ''}${i === 6 ? ' big' : ''}"><small>Tag ${i + 1}</small><b>${num(r * (weekend ? 2 : 1))}</b><i>${done ? '✓' : '$'}</i></div>`;
  }).join('');
  $('#streakBtn').disabled = st.claimed;
  $('#streakBtn').textContent = st.claimed ? `Heute abgeholt · Serie: ${st.n} ${st.n === 1 ? 'Tag' : 'Tage'}` : `Tag ${st.idx + 1} abholen: +${num(st.reward)} $`;
  $('#dailySpin').disabled = spunToday(a) || DW.busy;
  $('#dailySpin').textContent = spunToday(a) ? 'Heute schon gedreht – morgen wieder' : 'Gratis drehen';
  dwDraw();
}
function claimStreak() {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  const st = streakInfo(a); if (st.claimed) return;
  st.s.n = st.n + 1; st.s.last = today();
  credit(a, st.reward, `Login-Serie Tag ${st.idx + 1}`);
  if (st.s.n >= 3) unlock(a, 'streak_3');
  if (st.s.n >= 7) unlock(a, 'streak_7');
  save(); sfx.chime(); sfx.coin(0.2); confetti(); toast(`Login-Serie Tag ${st.idx + 1}: <b>+${num(st.reward)} $</b>`, 'win');
  renderTop('up'); dailyRender(); refresh();
}
const DW = { rot: 0, busy: false };
function dwDraw() {
  const cv = $('#dailyWheel'), c = cv.getContext('2d'), W = cv.width, r = W / 2 - 10, n = DSEG.length, per = Math.PI * 2 / n;
  c.clearRect(0, 0, W, W); c.save(); c.translate(W / 2, W / 2); c.rotate(DW.rot);
  const cols = ['#6b1626', '#2c0d17', '#5a4212', '#2c0d17', '#11392f', '#2c0d17', '#15315c', '#8a1f2c', '#2c0d17', '#431624'];
  for (let i = 0; i < n; i++) {
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -Math.PI / 2 + i * per - per / 2, -Math.PI / 2 + i * per + per / 2); c.closePath();
    c.fillStyle = DSEG[i] === 1000 ? '#dba642' : cols[i]; c.fill(); c.strokeStyle = 'rgba(244,234,220,.25)'; c.lineWidth = 2; c.stroke();
    c.save(); c.rotate(i * per); c.fillStyle = DSEG[i] === 1000 ? '#23160a' : '#f4eadc'; c.font = `700 ${DSEG[i] >= 1000 ? 34 : 30}px "Instrument Sans", sans-serif`; c.textAlign = 'center';
    c.fillText(num(DSEG[i]), 0, -r + 52); c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.strokeStyle = '#dba642'; c.lineWidth = 8; c.stroke();
  c.beginPath(); c.arc(0, 0, 46, 0, Math.PI * 2); c.fillStyle = '#20121a'; c.fill(); c.stroke();
  c.fillStyle = '#dba642'; c.font = '700 26px Fraunces, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 0, 2);
  c.restore();
}
async function dailySpin() {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  if (spunToday(a) || DW.busy) return;
  DW.busy = true; a.spin = today(); save(); dailyRender();
  const n = DSEG.length, per = Math.PI * 2 / n;
  const w = [8, 16, 14, 7, 16, 4, 14, 1, 12, 8]; let k = rint(w.reduce((x, y) => x + y)), idx = 0;
  for (; idx < n; idx++) { k -= w[idx]; if (k < 0) break; }
  const from = DW.rot, target = from + Math.PI * 2 * 6 + ((-idx * per - from) % (Math.PI * 2) + Math.PI * 4) % (Math.PI * 2);
  const t0 = performance.now(), dur = calm() ? 200 : 4200; let lastSeg = -1;
  await new Promise(done => {
    const step = now => {
      const f = Math.min(1, (now - t0) / dur), e = 1 - (1 - f) ** 4; DW.rot = from + (target - from) * e; dwDraw();
      const segNow = Math.floor(((-DW.rot / per) % n + n + 0.5) % n); if (segNow !== lastSeg) { lastSeg = segNow; sfx.tick(); }
      if (f < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  const prize = DSEG[idx];
  credit(a, prize, 'Gratis-Dreh'); if (prize >= 1000) unlock(a, 'spin_1000');
  save(); DW.busy = false; renderTop('up'); dailyRender(); refresh();
  if (prize >= 500) celebrate('GRATIS-DREH', '+' + money(prize), 'Glück gehabt!'); else { sfx.win(); toast(`Gratis-Dreh: <b>+${money(prize)}</b>`, 'win'); }
}
function openDaily() { dailyRender(); const d = $('#dlgDaily'); if (!d.open) d.showModal(); }
const dailyPending = a => !streakInfo(a).claimed || !spunToday(a);

/* =====================================================================
   Shop
   ===================================================================== */
const SHOP = {
  back: { name: 'Kartenrücken', items: [
    ['bordeaux', 'Bordeaux', 0, 'repeating-linear-gradient(45deg,#7c1d2a 0 6px,#96283a 6px 12px)'],
    ['nacht', 'Mitternacht', 1500, 'repeating-linear-gradient(45deg,#13294d 0 6px,#1d3a6b 6px 12px)'],
    ['gold', 'Goldprägung', 4000, 'repeating-linear-gradient(135deg,#8c6420 0 5px,#d6a64a 5px 10px)'],
    ['smaragd', 'Smaragd', 4000, 'radial-gradient(circle at 30% 30%,#2b8a65,#0c3326)'],
    ['neon', 'Neon', 9000, 'linear-gradient(135deg,#ff3cac,#784ba0 50%,#2b86c5)'],
    ['karo', 'Schachbrett', 6000, 'conic-gradient(#1b0f14 25%,#f4eadc 0 50%,#1b0f14 0 75%,#f4eadc 0) 0 0/16px 16px'],
  ] },
  felt: { name: 'Tischfilz', items: [
    ['klassik', 'Klassisch grün', 0, '#11392f,#0a2620'],
    ['royal', 'Königsblau', 3000, '#15315c,#0d2142'],
    ['wein', 'Weinrot', 3000, '#4a1626,#2a0c16'],
    ['nacht', 'Schwarzer Samt', 7500, '#26222a,#0e0c10'],
    ['lila', 'Violett', 7500, '#3d2160,#1e0f33'],
    ['gold', 'Champagner', 20000, '#6b5320,#2f230b'],
  ] },
  title: { name: 'Titel', items: [
    ['', 'Kein Titel', 0],
    ['Glückspilz', 'Glückspilz', 2000],
    ['Kartenhai', 'Kartenhai', 5000],
    ['Nachteule', 'Nachteule', 5000],
    ['Risikoprofi', 'Risikoprofi', 12000],
    ['High Roller', 'High Roller', 30000],
    ['Casino-Legende', 'Casino-Legende', 100000],
  ] },
};
function shopState(a) {
  const s = a.shop && typeof a.shop === 'object' ? a.shop : (a.shop = {});
  if (!Array.isArray(s.owned)) s.owned = [];
  ['back', 'felt', 'title'].forEach(k => { if (typeof s[k] !== 'string') s[k] = SHOP[k].items[0][0]; });
  return s;
}
function applyLook() {
  const s = shopState(active()), root = document.documentElement;
  const back = SHOP.back.items.find(x => x[0] === s.back) || SHOP.back.items[0];
  root.style.setProperty('--card-back', back[3]);
  const felt = SHOP.felt.items.find(x => x[0] === s.felt);
  if (felt && s.felt !== 'klassik') { const [f1, f2] = felt[3].split(','); root.style.setProperty('--felt', f1); root.style.setProperty('--felt-deep', f2); }
  else { root.style.removeProperty('--felt'); root.style.removeProperty('--felt-deep'); }
  const t = $('#whoTitle'); if (t) { t.textContent = s.title; t.hidden = !s.title; }
}
function renderShop() {
  const a = active(), s = shopState(a);
  $('#shopBody').innerHTML = Object.entries(SHOP).map(([k, cat]) => `<h2 class="sect">${cat.name}</h2><div class="shop-grid">${cat.items.map(([id, name, price, look]) => {
    const own = !price || s.owned.includes(k + ':' + id), on = s[k] === id;
    const prev = k === 'back' ? `<div class="sp-card" style="background:${look}"></div>` : k === 'felt' ? `<div class="sp-felt" style="background:radial-gradient(120% 90% at 50% 0%,${look})"></div>` : `<div class="sp-title">${id ? esc(id) : '—'}</div>`;
    return `<button class="shop-item${on ? ' on' : ''}" data-shop="${k}:${id}">${prev}<b>${name}</b><small>${on ? 'Ausgewählt' : own ? 'Auswählen' : money(price)}</small></button>`;
  }).join('')}</div>`).join('');
}
function shopTap(key) {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  const [k, id] = key.split(':'), item = SHOP[k].items.find(x => x[0] === id), s = shopState(a);
  const own = !item[2] || s.owned.includes(key);
  if (!own) {
    if (a.balance < item[2]) return toast(`Dafür fehlen dir noch ${money(item[2] - a.balance)}.`);
    if (!confirm(`„${item[1]}“ für ${money(item[2])} kaufen?`)) return;
    a.balance -= item[2]; s.owned.push(key);
    a.tx.unshift({ t: Date.now(), l: 'Shop: ' + item[1], a: -item[2] }); a.tx.length = Math.min(a.tx.length, 40);
    unlock(a, 'shop_first'); if (s.owned.length >= 5) unlock(a, 'shop_5');
    sfx.buy(); toast(`Gekauft: <b>${item[1]}</b>`, 'win'); renderTop('down');
  } else sfx.click();
  s[k] = id; save(); applyLook(); renderShop();
}

/* =====================================================================
   Erfolge-Seite
   ===================================================================== */
function renderErfolge() {
  const a = active(), got = ACH.filter(x => a.ach[x[0]]).length, pct = got / ACH.length;
  $('#achCount').textContent = `${got} von ${ACH.length} Erfolgen`;
  $('#achRing').style.setProperty('--p', (pct * 100).toFixed(1));
  $('#achRing').textContent = Math.round(pct * 100) + ' %';
  $('#achList').innerHTML = ACH.map(([k, n, d]) => `<div class="ach-item${a.ach[k] ? ' got' : ''}"><i>${a.ach[k] ? '★' : '☆'}</i><div><b>${n}</b><small>${d}</small></div><em>+${num(ACH_REWARD(k))} $</em></div>`)
    .sort((x, y) => (y.includes(' got') ? 1 : 0) - (x.includes(' got') ? 1 : 0)).join('');
}

/* =====================================================================
   Lobby: Event-Karten, Abzeichen, Spiel-Grafiken
   ===================================================================== */
Object.assign(ART, {
  scratch: `<rect x="16" y="24" width="88" height="72" rx="10" fill="currentColor"/><rect x="16" y="24" width="88" height="22" rx="10" fill="#fff" opacity=".2"/>
    ${[0, 1, 2].map(i => `<rect x="${24 + i * 26}" y="52" width="22" height="34" rx="5" fill="${i === 1 ? IVORY : '#b8862c'}"/>`).join('')}<text x="61" y="76" text-anchor="middle" font-size="20" font-weight="700" font-family="Georgia,serif" fill="#c8242a">7</text>
    <circle cx="92" cy="96" r="10" fill="#dba642" stroke="${INK}" stroke-width="2"/><path d="M78 86l-8-8" stroke="${IVORY}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  poker: `${[-2, -1, 0, 1, 2].map(i => `<g transform="rotate(${i * 11} 60 110)"><rect x="44" y="26" width="32" height="48" rx="5" fill="${IVORY}" stroke="${INK}" stroke-opacity=".2"/><text x="49" y="42" font-size="13" font-weight="700" font-family="Georgia,serif" fill="${i % 2 ? '#c8242a' : INK}">${['10', 'J', 'Q', 'K', 'A'][i + 2]}</text></g>`).join('')}
    <rect x="22" y="86" width="76" height="18" rx="9" fill="currentColor"/><text x="60" y="99" text-anchor="middle" font-size="11" font-weight="700" font-family="system-ui,sans-serif" fill="${INK}">ROYAL</text>`,
  coin: `<ellipse cx="60" cy="100" rx="30" ry="6" fill="#000" opacity=".3"/><circle cx="60" cy="58" r="36" fill="#8c6420"/><circle cx="60" cy="54" r="36" fill="currentColor"/><circle cx="60" cy="54" r="28" fill="none" stroke="#8c6420" stroke-width="3" stroke-dasharray="4 4"/>
    <text x="60" y="66" text-anchor="middle" font-size="34" font-weight="700" font-family="Georgia,serif" fill="#5a3d0c">K</text><path d="M28 30q8-14 22-18" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".5"/>`,
  baccarat: `<rect x="12" y="78" width="96" height="22" rx="11" fill="#11392f"/><g transform="rotate(-10 40 60)"><rect x="20" y="24" width="38" height="54" rx="6" fill="${IVORY}"/><text x="26" y="42" font-size="15" font-weight="700" font-family="Georgia,serif" fill="${INK}">9</text></g>
    <g transform="rotate(9 80 60)"><rect x="62" y="24" width="38" height="54" rx="6" fill="${IVORY}"/><text x="68" y="42" font-size="15" font-weight="700" font-family="Georgia,serif" fill="#c8242a">8</text></g><circle cx="60" cy="90" r="9" fill="currentColor"/>`,
  chicken: `<rect x="6" y="40" width="108" height="56" rx="6" fill="#2a2630"/><path d="M6 68h108" stroke="${IVORY}" stroke-width="3" stroke-dasharray="10 8" opacity=".6"/>
    <g transform="translate(36 22) scale(1.300)">${CHICK.replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(84 46) scale(.7) rotate(90 20 30)">${CAR.replace(/<\/?svg[^>]*>/g, '').replace('#ee4b45', 'currentColor')}</g>`,
});
function lobbyExtras() {
  const box = $('#p-lobby .promos'); if (!box) return;
  const e = eventNow(), a = active(), st = streakInfo(a);
  let ev = $('#promoEvent'), dl = $('#promoDaily');
  if (!dl) { dl = document.createElement('article'); dl.id = 'promoDaily'; dl.className = 'promo pd'; box.prepend(dl); }
  if (!ev) { ev = document.createElement('article'); ev.id = 'promoEvent'; ev.className = 'promo pe'; dl.after(ev); }
  const pending = dailyPending(a);
  dl.innerHTML = `<h2>Tägliche Belohnungen</h2><p>Login-Serie: ${st.claimed ? `${st.n} ${st.n === 1 ? 'Tag' : 'Tage'} – heute erledigt` : `Tag ${st.idx + 1} wartet (+${num(st.reward)} $)`}. ${spunToday(a) ? 'Gratis-Dreh erledigt.' : 'Gratis-Dreh verfügbar!'}</p>
    <div class="row"><button class="btn ${pending ? 'primary' : ''}" data-daily>${pending ? 'Jetzt abholen' : 'Ansehen'}</button></div>${pending ? '<span class="dot-badge"></span>' : ''}`;
  ev.style.setProperty('--tint', e.game.tint);
  ev.innerHTML = `<h2>Event heute</h2><p><b>Spiel des Tages:</b> ${e.game.name} mit doppelten XP.${e.happy ? ' <b>Happy Hour</b> läuft: +50 % XP auf alles bis 21 Uhr.' : ' Happy Hour täglich 18–21 Uhr.'}${e.weekend ? ' <b>Wochenende:</b> Login-Serie zahlt doppelt.' : ''}</p>
    <div class="row"><button class="btn primary" data-go="${e.game.id}">${e.game.name} spielen</button></div>`;
  decorateTiles();
}
function decorateTiles() {
  const e = eventNow();
  $$('.gtile').forEach(t => {
    const id = t.querySelector('[data-go]')?.dataset.go;
    if (id === e.game.id && !t.querySelector('.ev-badge')) t.insertAdjacentHTML('beforeend', '<span class="ev-badge">2× XP</span>');
    if (['scratch', 'poker', 'coin', 'baccarat', 'chicken'].includes(id) && !t.querySelector('.new-badge')) t.insertAdjacentHTML('beforeend', '<span class="new-badge">Neu</span>');
  });
}

/* =====================================================================
   Start der Erweiterung
   ===================================================================== */
function initExtra() {
  initScratch(); initPoker(); initCoin(); initBaccarat(); initChicken();
  autoplay('bacAuto', 'baccarat', bacPlay);
  const lobbyHook = hooks.lobby; hooks.lobby = () => { lobbyHook(); lobbyExtras(); };
  hooks.shop = renderShop; hooks.erfolge = renderErfolge;
  const profHook = hooks.profil; hooks.profil = () => { profHook && profHook(); applyLook(); };
  new MutationObserver(decorateTiles).observe($('#games'), { childList: true });
  new MutationObserver(decorateTiles).observe($('#recentGames'), { childList: true });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-daily]')) { sfx.click(); openDaily(); }
    const s = e.target.closest('[data-shop]'); if (s) shopTap(s.dataset.shop);
  });
  $('#streakBtn').onclick = claimStreak; $('#dailySpin').onclick = dailySpin;
  $('#celebrate').onclick = closeCelebrate;
  // Titel neben dem Namen oben
  const who = $('#who'); if (who && !$('#whoTitle')) who.insertAdjacentHTML('afterend', '<em id="whoTitle" class="who-title" hidden></em>');
  applyLook();
  // Kontowechsel: Look neu setzen
  const top = renderTop; renderTop = flash => { top(flash); applyLook(); };
}
function afterStart() {
  const sp = $('#splash');
  setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); }, calm() ? 100 : 1300);
  setTimeout(() => { const a = active(); if (!isLocked(a) && dailyPending(a) && !$('dialog[open]')) openDaily(); }, calm() ? 200 : 1650);
}
