/* =====================================================================
   Darkbet-Erweiterung, Teil 3
   Kartenkrieg, Zwischenzug, Sammelalbum, Mystery-Box
   ===================================================================== */

GAMES.push(
  { id: 'war', name: 'Kartenkrieg', desc: 'Höhere Karte gewinnt. Bei Gleichstand: Krieg!', fact: 'Gewinn zahlt 2×', tint: '#ee4b45' },
  { id: 'between', name: 'Zwischenzug', desc: 'Liegt die dritte Karte dazwischen?', fact: 'Bis 12,48×', tint: '#6fc3ff' },
);
['war', 'between'].forEach(id => TITLES[id] = GAMES.find(g => g.id === id).name);
Object.assign(CAT, { war: 'table', between: 'table' });
ACH.push(
  ['war_win', 'Kriegsheld', 'Gewinne einen Krieg im Kartenkrieg.'],
  ['betw_tight', 'Nadelöhr', 'Gewinne beim Zwischenzug mit nur einer Karte Lücke.'],
  ['album_set', 'Sammler', 'Vervollständige ein Set im Sammelalbum.'],
  ['album_all', 'Vollständig', 'Vervollständige das ganze Sammelalbum.'],
  ['mystery', 'Überraschung!', 'Öffne eine Mystery-Box.'],
);
Object.assign(ACH_REWARD_EXTRA, { war_win: 750, betw_tight: 1500, album_set: 1500, album_all: 10000, mystery: 500 });
const cardVal = c => c.r === 'A' ? 14 : RANKS.indexOf(c.r) + 1;
const randCard = () => ({ r: RANKS[rint(13)], s: SUITS[rint(4)] });

/* =====================================================================
   Kartenkrieg
   ===================================================================== */
const WAR = { busy: false, bet: 0, wait: null, deck: [] };
const warDraw = () => { if (WAR.deck.length < 20) WAR.deck = freshDeck(6); return WAR.deck.pop(); };
function warLock(on) { $('#warBtn').disabled = on; betInput('war').disabled = on; }
async function warPlay(auto) {
  if (WAR.busy) return;
  const bet = getBet('war'); if (!takeBet(bet)) return;
  WAR.busy = true; warLock(true); WAR.bet = bet;
  $('#warP').innerHTML = ''; $('#warD').innerHTML = ''; $('#warVs').className = 'war-vs';
  const p = warDraw(), d = warDraw();
  sfx.card && sfx.card(); $('#warP').innerHTML = cardHtml(p, 'deal'); await sleep(calm() ? 10 : 320);
  sfx.card && sfx.card(); $('#warD').innerHTML = cardHtml(d, 'deal'); await sleep(calm() ? 10 : 320);
  const vp = cardVal(p), vd = cardVal(d);
  if (vp !== vd) {
    const r = settle('war', bet, vp > vd ? bet * 2 : 0, { label: `${p.r} gegen ${d.r}` });
    setStatus('warStatus', vp > vd ? `${p.r} schlägt ${d.r}: ${signed(r.profit)}.` : `${d.r} schlägt ${p.r}. ${money(bet)} weg.`, vp > vd ? 'win' : 'lose');
    WAR.busy = false; warLock(false); return true;
  }
  $('#warVs').className = 'war-vs tie'; setStatus('warStatus', `Gleichstand mit ${p.r}! Krieg oder aufgeben?`);
  if (!calm()) sfx.bell && sfx.bell();
  const choice = auto ? 'war' : await new Promise(res => { $('#warChoice').hidden = false; WAR.wait = res; });
  $('#warChoice').hidden = true; WAR.wait = null;
  if (choice === 'give') {
    const r = settle('war', bet, bet / 2, { label: 'aufgegeben' });
    setStatus('warStatus', `Aufgegeben: ${signed(r.profit)}.`, 'lose');
  } else if (!takeBet(bet)) {
    const r = settle('war', bet, bet / 2, { label: 'aufgegeben' });
    setStatus('warStatus', `Zu wenig Guthaben für den Krieg, automatisch aufgegeben: ${signed(r.profit)}.`, 'lose');
  } else {
    // drei Karten verdeckt "begraben", dann die Kriegskarten
    $('#warP').innerHTML += '<div class="card back burn"></div>'.repeat(3); $('#warD').innerHTML += '<div class="card back burn"></div>'.repeat(3);
    for (let i = 0; i < 6; i++) warDraw();
    await sleep(calm() ? 10 : 500);
    const p2 = warDraw(), d2 = warDraw();
    $('#warP').innerHTML = cardHtml(p, 'small') + cardHtml(p2, 'deal'); await sleep(calm() ? 10 : 350);
    $('#warD').innerHTML = cardHtml(d, 'small') + cardHtml(d2, 'deal'); await sleep(calm() ? 10 : 350);
    const win = cardVal(p2) >= cardVal(d2);
    const r = settle('war', bet * 2, win ? bet * 3 : 0, { label: `Krieg ${p2.r} gegen ${d2.r}` });
    if (win) unlock(active(), 'war_win');
    setStatus('warStatus', win ? `Krieg gewonnen mit ${p2.r}! ${signed(r.profit)}.` : `Krieg verloren, ${d2.r} schlägt ${p2.r}. ${money(bet * 2)} weg.`, win ? 'win' : 'lose');
  }
  WAR.busy = false; warLock(false); return true;
}
function initWar() {
  $('#warBtn').onclick = () => warPlay(false);
  $('#warGo').onclick = () => WAR.wait && WAR.wait('war');
  $('#warGive').onclick = () => WAR.wait && WAR.wait('give');
  autoplay('warAuto', 'war', () => warPlay(true));
  $('#warP').innerHTML = '<div class="card back"></div>'; $('#warD').innerHTML = '<div class="card back"></div>';
}

/* =====================================================================
   Zwischenzug
   ===================================================================== */
const BW = { a: null, b: null, busy: false };
const bwSpread = () => Math.abs(cardVal(BW.a) - cardVal(BW.b)) - 1;
const bwMult = s => s > 0 ? Math.floor(0.96 * 13 / s * 100) / 100 : 0;
function bwDeal(quiet) {
  if (BW.busy) return;
  do { BW.a = randCard(); BW.b = randCard(); } while (bwSpread() < 1);
  if (cardVal(BW.a) > cardVal(BW.b)) [BW.a, BW.b] = [BW.b, BW.a];
  $('#betwA').innerHTML = cardHtml(BW.a, quiet ? '' : 'deal'); $('#betwB').innerHTML = cardHtml(BW.b, quiet ? '' : 'deal');
  $('#betwC').innerHTML = '<div class="card back"></div>'; $('#betwMid').className = 'betw-mid';
  const s = bwSpread();
  $('#betwOdds').textContent = fx(bwMult(s));
  $('#betwChance').textContent = `${s} von 13 Rängen passen (${(s / 13 * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %)`;
  if (!quiet) sfx.click();
}
async function bwPlay() {
  if (BW.busy) return;
  const bet = getBet('between'); if (!takeBet(bet)) return;
  BW.busy = true; $('#betwBtn').disabled = true; $('#betwNew').disabled = true; betInput('between').disabled = true;
  const s = bwSpread(), m = bwMult(s);
  // dritte Karte: Rang gleichverteilt über 13 Ränge (Ass hoch)
  const c = randCard(), v = cardVal(c), lo = cardVal(BW.a), hi = cardVal(BW.b), ok = v > lo && v < hi;
  $('#betwMid').className = 'betw-mid flip'; await sleep(calm() ? 10 : 260);
  $('#betwC').innerHTML = cardHtml(c, 'deal'); $('#betwMid').className = 'betw-mid ' + (ok ? 'in' : 'out');
  const r = settle('between', bet, ok ? bet * m : 0, { label: `${BW.a.r}–${BW.b.r}: ${c.r}` });
  if (ok && s === 1) unlock(active(), 'betw_tight');
  setStatus('betwStatus', ok ? `${c.r} liegt dazwischen! ${fx(m)}: ${signed(r.profit)}.` : `${c.r} liegt nicht dazwischen. ${money(bet)} weg.`, ok ? 'win' : 'lose');
  await sleep(calm() ? 10 : 1100);
  BW.busy = false; $('#betwBtn').disabled = false; $('#betwNew').disabled = false; betInput('between').disabled = false;
  bwDeal(); return true;
}
function initBetween() { $('#betwNew').onclick = () => bwDeal(); $('#betwBtn').onclick = bwPlay; bwDeal(true); }

/* =====================================================================
   Sammelalbum
   ===================================================================== */
const ALBUM = [
  { name: 'Nachtleben', reward: 2000, cards: [['moon', '🌙', 'Vollmond'], ['cocktail', '🍸', 'Martini'], ['neon', '💡', 'Neonschild'], ['jazz', '🎷', 'Saxofon'], ['taxi', '🚕', 'Nachttaxi'], ['owl', '🦉', 'Nachteule']] },
  { name: 'Glückssymbole', reward: 3000, cards: [['clover', '🍀', 'Kleeblatt'], ['horse', '🧲', 'Hufeisen'], ['seven', '7️⃣', 'Glückssieben'], ['star', '⭐', 'Sternschnuppe'], ['cat', '🐈‍⬛', 'Schwarze Katze'], ['dice', '🎲', 'Goldwürfel']] },
  { name: 'Schätze', reward: 4500, cards: [['gem', '💎', 'Diamant'], ['crown', '👑', 'Krone'], ['coin', '🪙', 'Golddublone'], ['ring', '💍', 'Siegelring'], ['chest', '🧰', 'Schatztruhe'], ['bar', '🥇', 'Goldbarren']] },
  { name: 'Legenden', reward: 7500, cards: [['dragon', '🐉', 'Drache'], ['phoenix', '🔥', 'Phönix'], ['unicorn', '🦄', 'Einhorn'], ['wizard', '🧙', 'Magier'], ['rocket', '🚀', 'Mondrakete'], ['joker', '🃏', 'Der Joker']] },
];
const ALBUM_ALL = 15000;
const albumOf = a => (a.album && typeof a.album === 'object' && !Array.isArray(a.album)) ? a.album : (a.album = { have: {}, sets: [], all: false });
function albumDropChance(bet) { return 1 / 14 + Math.min(1, bet / 500) / 14; }
function albumDrop(a, bet) {
  if (rnd() >= albumDropChance(bet)) return;
  const al = albumOf(a);
  // höhere Sets sind seltener
  const w = [45, 30, 17, 8]; let r = rnd() * 100, si = 0; for (; si < 3; si++) { r -= w[si]; if (r < 0) break; }
  const set = ALBUM[si], card = set.cards[rint(set.cards.length)];
  const fresh = !al.have[card[0]]; al.have[card[0]] = (al.have[card[0]] || 0) + 1;
  setTimeout(() => toast(`${fresh ? 'Neue Sammelkarte' : 'Doppelte Karte'}: <b>${card[1]} ${card[2]}</b> <small>(${set.name})</small>`, fresh ? 'win' : '', 2600), 1500);
  albumCheck(a);
}
function albumCheck(a) {
  const al = albumOf(a);
  ALBUM.forEach((set, i) => {
    if (al.sets.includes(i) || !set.cards.every(c => al.have[c[0]])) return;
    al.sets.push(i); credit(a, set.reward, `Album-Set ${set.name}`); unlock(a, 'album_set');
    setTimeout(() => celebrate('SET KOMPLETT', '+' + money(set.reward), set.name), 2200);
  });
  if (!al.all && al.sets.length === ALBUM.length) { al.all = true; credit(a, ALBUM_ALL, 'Sammelalbum komplett'); unlock(a, 'album_all'); setTimeout(() => celebrate('ALBUM KOMPLETT', '+' + money(ALBUM_ALL), 'Du hast alle 24 Karten!'), 3200); }
}
function albumDupes(a) { const h = albumOf(a).have; return Object.values(h).reduce((s, n) => s + Math.max(0, n - 1), 0); }
function albumTrade() {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  const al = albumOf(a), missing = ALBUM.flatMap(s => s.cards).filter(c => !al.have[c[0]]);
  if (albumDupes(a) < 5 || !missing.length) return;
  let left = 5; for (const k of Object.keys(al.have)) while (left && al.have[k] > 1) { al.have[k]--; left--; }
  const c = missing[rint(missing.length)]; al.have[c[0]] = 1;
  toast(`Getauscht: <b>${c[1]} ${c[2]}</b>`, 'win'); sfx.chime();
  albumCheck(a); save(); renderTop('up'); renderErfolge();
}
function albumHtml(a) {
  const al = albumOf(a), total = ALBUM.reduce((s, x) => s + x.cards.length, 0), got = ALBUM.flatMap(s => s.cards).filter(c => al.have[c[0]]).length;
  const dupes = albumDupes(a);
  return `<h2 class="sect">Sammelalbum <small class="alb-count">${got}/${total}</small></h2>
    <p class="note" style="margin-bottom:12px">Beim Spielen fallen ab und zu Sammelkarten, bei höheren Einsätzen öfter. Volle Sets zahlen aus, das ganze Album ${money(ALBUM_ALL)}.</p>
    ${ALBUM.map((set, i) => `<div class="alb-set${al.sets.includes(i) ? ' done' : ''}"><div class="alb-head"><b>${set.name}</b><span>${al.sets.includes(i) ? '✓ eingelöst' : '+' + money(set.reward)}</span></div>
      <div class="alb-grid">${set.cards.map(([k, e, n]) => `<div class="alb-card${al.have[k] ? ' have' : ''}" title="${n}"><i>${al.have[k] ? e : '?'}</i><small>${al.have[k] ? n : '???'}</small>${al.have[k] > 1 ? `<em>×${al.have[k]}</em>` : ''}</div>`).join('')}</div></div>`).join('')}
    <div class="row alb-trade"><button class="btn${dupes >= 5 ? ' primary' : ''}" data-albtrade ${dupes >= 5 && got < total ? '' : 'disabled'}>5 Doppelte gegen eine fehlende tauschen</button><span class="note">${dupes} Doppelte</span></div>`;
}

/* =====================================================================
   Mystery-Box im Shop
   ===================================================================== */
const MYSTERY_PRICE = 3000;
function mysteryHtml() {
  return `<div class="mystery"><div class="mb-box" id="mbBox"><svg viewBox="0 0 100 100"><rect x="14" y="40" width="72" height="50" rx="6" fill="#5b2a8a"/><rect x="8" y="28" width="84" height="18" rx="5" fill="#7a3db8"/><rect x="44" y="28" width="12" height="62" fill="#dba642"/><path d="M50 28c-8-14-26-14-22-2 2 5 14 4 22 2zm0 0c8-14 26-14 22-2-2 5-14 4-22 2z" fill="#dba642"/><text x="50" y="76" text-anchor="middle" font-size="26" font-weight="700" fill="#fff" font-family="Georgia,serif">?</text></svg></div>
    <div><h2>Mystery-Box</h2><p>Ein zufälliger Gegenstand aus dem Shop, den du noch nicht hast, mit etwas Glück auch die teuren. Hast du schon alles, gibt es Spielgeld.</p><button class="btn primary" id="mbBuy">Öffnen für ${money(MYSTERY_PRICE)}</button></div></div>`;
}
async function mysteryOpen() {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  if (a.balance < MYSTERY_PRICE) return toast(`Dafür fehlen dir noch ${money(MYSTERY_PRICE - a.balance)}.`);
  const s = shopState(a);
  a.balance -= MYSTERY_PRICE; a.tx.unshift({ t: Date.now(), l: 'Shop: Mystery-Box', a: -MYSTERY_PRICE }); a.tx.length = Math.min(a.tx.length, 40);
  renderTop('down'); $('#mbBuy').disabled = true;
  const box = $('#mbBox'); box.classList.add('shake'); sfx.tick && sfx.tick();
  await sleep(calm() ? 10 : 1100); box.classList.remove('shake'); box.classList.add('pop');
  const pool = Object.entries(SHOP).flatMap(([k, cat]) => cat.items.filter(x => x[2] && !s.owned.includes(k + ':' + x[0])).map(x => [k, x]));
  let msg;
  if (pool.length) {
    // teure Sachen seltener: Gewicht = 1 / Wurzel(Preis)
    const ws = pool.map(([, x]) => 1 / Math.sqrt(x[2])), sum = ws.reduce((p, q) => p + q, 0);
    let r = rnd() * sum, i = 0; for (; i < pool.length - 1; i++) { r -= ws[i]; if (r < 0) break; }
    const [k, x] = pool[i]; s.owned.push(k + ':' + x[0]);
    msg = [`${SHOP[k].name}: ${x[1]}`, `Wert ${money(x[2])} · im Shop auswählbar`];
  } else { const c = 2000 + rint(5) * 1000; credit(a, c, 'Mystery-Box'); msg = ['+' + money(c), 'Du hattest schon alles.']; }
  unlock(a, 'mystery'); save();
  celebrate('MYSTERY-BOX', msg[0], msg[1]); confetti && confetti();
  renderTop('up'); renderShop();
  setTimeout(() => { const b = $('#mbBox'); if (b) b.classList.remove('pop'); const btn = $('#mbBuy'); if (btn) btn.disabled = false; }, 900);
}

/* ---------- Runde: Sammelkarten ---------- */
const _settle3 = settle;
settle = function (g, bet, payout, o = {}) { const r = _settle3(g, bet, payout, o); albumDrop(active(), bet); save(); return r; };

/* ---------- Grafiken + Start ---------- */
Object.assign(ART, {
  war: `<g transform="rotate(-14 42 64)"><rect x="18" y="26" width="44" height="64" rx="7" fill="${IVORY}"/><text x="25" y="47" font-size="18" font-weight="700" font-family="Georgia,serif" fill="${INK}">K</text><text x="40" y="76" text-anchor="middle" font-size="26" fill="${INK}">♠</text></g>
    <g transform="rotate(14 78 64)"><rect x="58" y="26" width="44" height="64" rx="7" fill="${IVORY}"/><text x="65" y="47" font-size="18" font-weight="700" font-family="Georgia,serif" fill="#c8242a">K</text><text x="80" y="76" text-anchor="middle" font-size="26" fill="#c8242a">♥</text></g>
    <path d="M60 14l5 12 13 2-10 8 3 13-11-7-11 7 3-13-10-8 13-2z" fill="currentColor"/>`,
  between: `<rect x="8" y="34" width="34" height="50" rx="6" fill="${IVORY}"/><text x="14" y="52" font-size="15" font-weight="700" font-family="Georgia,serif" fill="${INK}">4</text>
    <rect x="78" y="34" width="34" height="50" rx="6" fill="${IVORY}"/><text x="84" y="52" font-size="15" font-weight="700" font-family="Georgia,serif" fill="#c8242a">J</text>
    <rect x="43" y="24" width="34" height="50" rx="6" fill="currentColor" transform="rotate(6 60 49)"/><text x="60" y="58" text-anchor="middle" font-size="24" font-weight="700" font-family="Georgia,serif" fill="${INK}" transform="rotate(6 60 49)">?</text><path d="M44 96h32" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,
});
function initExtra3() {
  initWar(); initBetween();
  const _re = renderErfolge;
  renderErfolge = () => { _re(); const b = $('#albumBox'); if (b) b.innerHTML = albumHtml(active()); };
  hooks.erfolge = renderErfolge;
  const _rs = renderShop;
  renderShop = () => { _rs(); const m = $('#mysteryBox'); if (m && !$('#mbBox')) { m.innerHTML = mysteryHtml(); $('#mbBuy').onclick = mysteryOpen; } };
  hooks.shop = renderShop;
  document.addEventListener('click', e => { if (e.target.closest('[data-albtrade]')) albumTrade(); });
  const deco3 = () => { $$('.gtile').forEach(t => { const id = t.querySelector('[data-go]')?.dataset.go; if (['war', 'between'].includes(id) && !t.querySelector('.new-badge')) t.insertAdjacentHTML('beforeend', '<span class="new-badge">Neu</span>'); }); };
  new MutationObserver(deco3).observe($('#games'), { childList: true }); deco3();
}
