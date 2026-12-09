/* =====================================================================
   Darkbet-Erweiterung, Teil 2
   Progressiver Jackpot, Wochen-Challenges, Belohnungspfad,
   Pferderennen, Sic Bo, Schatzkisten, mehr Game-Feel.
   ===================================================================== */

GAMES.push(
  { id: 'race', name: 'Pferderennen', desc: 'Pferd wählen und mitfiebern.', fact: 'Quoten bis 23,75', tint: '#62d9a3' },
  { id: 'sicbo', name: 'Sic Bo', desc: 'Drei Würfel: klein, groß oder Pasch?', fact: 'Drilling zahlt 34×', tint: '#ff9ecb' },
  { id: 'chest', name: 'Schatzkisten', desc: 'Eine von drei Kisten öffnen.', fact: 'Bis 25×', tint: '#dba642' },
);
['race', 'sicbo', 'chest'].forEach(id => TITLES[id] = GAMES.find(g => g.id === id).name);
Object.assign(CAT, { race: 'orig', sicbo: 'table', chest: 'orig' });
Object.assign(sfx, {
  gallop: () => { for (let i = 0; i < 4; i++) noise(0.04, 0.5, 400 + i * 60, 'lowpass', i * 0.11); },
  bell: () => { tone(1320, 0.6, 'sine', 0.7); tone(1980, 0.5, 'sine', 0.3, null, 0.02); },
  dice: () => { for (let i = 0; i < 7; i++) noise(0.03, 0.9, 1800 + Math.random() * 1500, 'bandpass', i * 0.06 + Math.random() * 0.03); },
  creak: () => tone(180, 0.35, 'sawtooth', 0.35, 120),
  jackpot: () => { for (let k = 0; k < 4; k++) chord([523, 659, 784, 1047, 1319], 0.06, 'square', 0.6, 0.3 + k * 0); for (let i = 0; i < 12; i++) sfx.coin(0.2 + i * 0.12); },
});
ACH.push(
  ['jackpot', 'JACKPOT!', 'Knack den progressiven Jackpot.'],
  ['race_long', 'Außenseiter', 'Gewinne mit Pferd 6 im Pferderennen.'],
  ['sic_triple', 'Dreifaltig', 'Gewinne mit einem Drilling bei Sic Bo.'],
  ['chest_max', 'Schatzmeister', 'Finde die 25× in einer Schatzkiste.'],
  ['weekly_1', 'Wochenziel', 'Schließe eine Wochen-Challenge ab.'],
  ['weekly_all', 'Wochensieger', 'Schließe alle drei Wochen-Challenges einer Woche ab.'],
  ['path_25', 'Weit gekommen', 'Hol dir das Geschenk für Level 25 auf dem Belohnungspfad.'],
);
Object.assign(ACH_REWARD_EXTRA, { jackpot: 2500, weekly_all: 3000, path_25: 2500, race_long: 1000, sic_triple: 1500, chest_max: 1500 });

/* ---------- Progressiver Jackpot (für alle Konten auf diesem Gerät) ---------- */
const JP_KEY = 'darkbetJackpot', JP_BASE = 10000;
let jp = { pot: JP_BASE, last: null };
try { const j = JSON.parse(localStorage.getItem(JP_KEY) || 'null'); if (j && j.pot >= JP_BASE) jp = j; } catch (e) {}
const jpSave = () => { try { localStorage.setItem(JP_KEY, JSON.stringify(jp)); } catch (e) {} };
function jpRender() {
  $$('[data-jp]').forEach(el => countTo(el, jp.pot));
  const l = $('#jpLast'); if (l) l.textContent = jp.last ? `Zuletzt geknackt: ${money(jp.last.amount)} von ${jp.last.name} (${new Date(jp.last.t).toLocaleDateString('de-DE')})` : 'Noch nie geknackt – du könntest der Erste sein.';
}
function jpRound(a, g, bet) {
  jp.pot += Math.max(1, Math.floor(bet * 0.01));
  const chance = (0.4 + 0.6 * Math.min(1, bet / 250)) / 900;
  if (rnd() < chance) {
    const amount = Math.floor(jp.pot);
    credit(a, amount, 'JACKPOT'); unlock(a, 'jackpot');
    jp.last = { amount, name: a.name, t: Date.now() }; jp.pot = JP_BASE; jpSave(); save();
    setTimeout(() => { celebrate('★ JACKPOT ★', '+' + money(amount), `Geknackt bei ${TITLES[g]}!`); sfx.jackpot(); flyCoins(40); renderTop('up'); }, 900);
  } else jpSave();
  jpRender();
}

/* ---------- Wochen-Challenges ---------- */
function weekKey() { const d = new Date(today() + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return d.toLocaleDateString('sv-SE'); }
const WEEKLY = [
  () => ({ t: 'rounds', goal: 150, reward: 2000, text: 'Spiele 150 Runden' }),
  () => ({ t: 'wins', goal: 60, reward: 2500, text: 'Gewinne 60 Runden' }),
  () => ({ t: 'wager', goal: 25000, reward: 3000, text: 'Setze insgesamt 25.000 $' }),
  () => ({ t: 'variety', goal: 10, reward: 2500, text: 'Spiele 10 verschiedene Spiele', seen: [] }),
  () => ({ t: 'mult', goal: 3, reward: 3500, text: 'Gewinne dreimal mit 20× oder mehr' }),
  () => ({ t: 'profit', goal: 5000, reward: 4000, text: 'Mach 5.000 $ Gewinn in dieser Woche' }),
];
function weekly(a) {
  if (!a.weekly || a.weekly.wk !== weekKey() || !Array.isArray(a.weekly.list)) {
    const pool = WEEKLY.slice(), list = [];
    while (list.length < 3) list.push({ ...pool.splice(rint(pool.length), 1)[0](), prog: 0, done: false });
    a.weekly = { wk: weekKey(), list };
  }
  return a.weekly.list;
}
function weeklyProgress(a, g, bet, r) {
  for (const q of weekly(a)) {
    if (q.done) continue;
    if (q.t === 'variety') { if (!q.seen.includes(g)) q.seen.push(g); q.prog = q.seen.length; }
    else if (q.t === 'profit') q.prog = Math.max(0, q.prog + r.profit);
    else q.prog += q.t === 'rounds' ? 1 : q.t === 'wins' ? +r.win : q.t === 'wager' ? bet : +(r.win && r.mult >= 20);
    if (q.prog >= q.goal) {
      q.prog = q.goal; q.done = true; credit(a, q.reward, 'Wochen-Challenge'); unlock(a, 'weekly_1');
      if (weekly(a).every(x => x.done)) unlock(a, 'weekly_all');
      setTimeout(() => celebrate('WOCHEN-CHALLENGE', '+' + money(q.reward), q.text), 1200);
    }
  }
}
function weeklyHtml(a) {
  const left = 7 - ((new Date().getDay() + 6) % 7);
  return `<h2>Wochen-Challenges</h2><p>Noch ${left} ${left === 1 ? 'Tag' : 'Tage'}. Große Belohnungen für große Ziele.</p><ul class="quests">${weekly(a).map(q => `<li class="${q.done ? 'done' : ''}"><div><span>${esc(q.text)}</span><b>${q.done ? 'Erledigt' : '+' + num(q.reward) + ' $'}</b></div><div class="meter"><i style="width:${(q.prog / q.goal * 100).toFixed(0)}%"></i></div></li>`).join('')}</ul>`;
}

/* ---------- Belohnungspfad ---------- */
const PATH = Array.from({ length: 12 }, (_, i) => { const lv = (i + 1) * 5; return { lv, cash: lv * 250, item: { 10: 'back:gold', 20: 'felt:lila', 30: 'title:Pfadfinder', 40: 'back:neon', 50: 'felt:gold', 60: 'title:Casino-Legende' }[lv] || null }; });
SHOP.title.items.splice(6, 0, ['Pfadfinder', 'Pfadfinder', 15000]);
function pathHtml(a) {
  const lv = levelOf(a.xp).level, got = a.path || (a.path = []);
  return `<h2 class="sect">Belohnungspfad</h2><p class="note" style="margin-bottom:12px">Alle 5 Level wartet ein Geschenk. Du bist Level ${lv}.</p><div class="path">${PATH.map(p => {
    const reach = lv >= p.lv, took = got.includes(p.lv);
    const item = p.item ? SHOP[p.item.split(':')[0]].items.find(x => x[0] === p.item.split(':')[1]) : null;
    return `<div class="pnode${reach ? ' reach' : ''}${took ? ' took' : ''}"><b>Level ${p.lv}</b><span>${money(p.cash)}</span>${item ? `<small>+ ${esc(item[1])}</small>` : ''}${reach && !took ? `<button class="btn primary small" data-path="${p.lv}">Öffnen</button>` : `<i>${took ? '✓' : '🔒'}</i>`}</div>`;
  }).join('')}</div>`;
}
function pathClaim(lv) {
  const a = active(); if (isLocked(a)) return openPin('unlock');
  const p = PATH.find(x => x.lv === lv), got = a.path || (a.path = []);
  if (!p || got.includes(lv) || levelOf(a.xp).level < lv) return;
  got.push(lv); credit(a, p.cash, `Belohnungspfad Level ${lv}`);
  let extra = '';
  if (p.item) { const s = shopState(a); if (!s.owned.includes(p.item)) s.owned.push(p.item); const [k, id] = p.item.split(':'); extra = ' + ' + SHOP[k].items.find(x => x[0] === id)[1]; }
  if (lv >= 25) unlock(a, 'path_25');
  save(); celebrate(`GESCHENK LEVEL ${lv}`, '+' + money(p.cash), extra ? 'Dazu:' + extra : 'Weiter so!'); flyCoins(18); renderTop('up'); renderErfolge();
}

/* ---------- Game-Feel: fliegende Münzen, Ripple ---------- */
function flyCoins(n = 12, from) {
  if (calm()) return;
  const bal = $('#balance').getBoundingClientRect();
  const st = from || $(`#p-${page} .stage`)?.getBoundingClientRect() || { left: innerWidth / 2 - 50, top: innerHeight / 2 - 50, width: 100, height: 100 };
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'flycoin';
    const x0 = st.left + st.width / 2 + (Math.random() - 0.5) * st.width * 0.5, y0 = st.top + st.height / 2 + (Math.random() - 0.5) * st.height * 0.4;
    const x1 = bal.left + bal.width / 2, y1 = bal.top + bal.height / 2;
    c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; document.body.append(c);
    const mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 160, my = Math.min(y0, y1) - 60 - Math.random() * 80;
    c.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: `translate(calc(${mx - x0}px - 50%), calc(${my - y0}px - 50%)) scale(1.1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(calc(${x1 - x0}px - 50%), calc(${y1 - y0}px - 50%)) scale(.5)`, opacity: 0.9 }], { duration: 650 + Math.random() * 350, delay: i * 35, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' })
      .onfinish = () => { c.remove(); if (i % 3 === 0) sfx.tick(); };
  }
  setTimeout(() => { const b = $('#balance'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }, 700);
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn, .seg button, .tabbar button, .quick button, .shop-item'); if (!b || b.disabled || calm()) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height) * 2;
  s.className = 'ripple'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
  b.append(s); setTimeout(() => s.remove(), 600);
}, true);

/* ---------- Runde: Jackpot, Wochen-Challenges, Münzen ---------- */
const _settle2 = settle;
settle = function (g, bet, payout, o = {}) {
  const a = active(), r = _settle2(g, bet, payout, o);
  weeklyProgress(a, g, bet, r); jpRound(a, g, bet); save();
  if (r.win) flyCoins(Math.min(28, 6 + Math.round(Math.log2(1 + r.mult) * 4)));
  return r;
};

/* =====================================================================
   Pferderennen
   ===================================================================== */
const HORSES = [['Blitz', '#ee4b45', 0.33], ['Donner', '#3b6fb0', 0.24], ['Sternschnuppe', '#dba642', 0.18], ['Mitternacht', '#8a55c4', 0.12], ['Kometin', '#2f8a5f', 0.09], ['Pechvogel', '#f08a4b', 0.04]];
const RC = { pick: 0, busy: false };
const raceOdds = i => Math.floor(0.95 / HORSES[i][2] * 100) / 100;
function raceTrack(pos = HORSES.map(() => 0), win = -1) {
  $('#track').innerHTML = HORSES.map(([n, c], i) => `<div class="tlane${i === RC.pick ? ' mine' : ''}${i === win ? ' won' : ''}"><span class="tnum">${i + 1}</span><div class="horse" style="left:${pos[i] * 86}%;--c:${c}">${HORSE_SVG}</div></div>`).join('') + '<div class="finish"></div>';
}
const HORSE_SVG = `<svg viewBox="0 0 64 40"><path d="M8 26c2-8 10-12 20-12h12l6-8 4 1-2 6 6 4-2 4-8-1-4 6v10h-4l-1-8-12 1-3 7h-4l1-9c-4 0-7 0-9-1z" fill="var(--c)"/><circle cx="34" cy="10" r="4" fill="#f4eadc"/><path d="M30 10l6 2-2 6-6-2z" fill="var(--c)" opacity=".75"/><path d="M8 26c-3 0-5 2-6 4" stroke="var(--c)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function racePick() {
  $('#horsePick').innerHTML = HORSES.map(([n, c], i) => `<button class="hbtn${i === RC.pick ? ' on' : ''}" data-h="${i}" style="--c:${c}"><i>${i + 1}</i><b>${n}</b><small>${fx(raceOdds(i))}</small></button>`).join('');
}
async function raceRun() {
  if (RC.busy) return;
  const bet = getBet('race'); if (!takeBet(bet)) return;
  RC.busy = true; $('#raceBtn').disabled = true; betInput('race').disabled = true;
  let r = rnd(), win = 0; for (; win < HORSES.length - 1; win++) { r -= HORSES[win][2]; if (r < 0) break; }
  // Verlauf: Sieger kommt sicher zuerst an, die anderen knapp dahinter
  const speed = HORSES.map((_, i) => i === win ? 1 : 0.8 + Math.random() * 0.17);
  const wob = HORSES.map(() => [Math.random() * 6, 0.5 + Math.random()]);
  const dur = calm() ? 300 : 5200, t0 = performance.now();
  setStatus('raceStatus', 'Und sie laufen!'); sfx.bell();
  const els = () => $$('#track .horse');
  raceTrack();
  let lastG = 0;
  await new Promise(done => {
    const step = now => {
      const f = Math.min(1, (now - t0) / dur);
      els().forEach((h, i) => {
        const base = f * speed[i], w = Math.sin(f * 14 + wob[i][0]) * 0.035 * wob[i][1] * (1 - f) * (f < 0.95 ? 1 : 0);
        const p = Math.max(0, Math.min(1, base + w));
        h.style.left = (p * 86) + '%'; h.style.transform = `translateY(${Math.sin(now / 70 + i) * 2}px)`;
      });
      if (now - lastG > 420) { sfx.gallop(); lastG = now; }
      if (f < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  $$('#track .tlane')[win].classList.add('won');
  const ok = win === RC.pick, odds = raceOdds(RC.pick);
  const res = settle('race', bet, ok ? bet * odds : 0, { label: `${win + 1} ${HORSES[win][0]}` });
  if (ok && win === 5) unlock(active(), 'race_long');
  setStatus('raceStatus', ok ? `${HORSES[win][0]} gewinnt! Quote ${fx(odds)}: ${signed(res.profit)}.` : `${HORSES[win][0]} gewinnt. Dein Pferd war nicht vorn.`, ok ? 'win' : 'lose');
  RC.busy = false; $('#raceBtn').disabled = false; betInput('race').disabled = false;
  return true;
}
function initRace() {
  racePick(); raceTrack();
  $('#horsePick').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b || RC.busy) return; RC.pick = +b.dataset.h; sfx.click(); racePick(); raceTrack(); });
  $('#raceBtn').onclick = raceRun;
}

/* =====================================================================
   Sic Bo
   ===================================================================== */
const SB = { bet: 'small', busy: false, dice: [1, 2, 3] };
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const dieHtml = (v, roll) => `<div class="die${roll ? ' roll' : ''}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[v].includes(i + 1) ? ' class="on"' : ''}></i>`).join('')}</div>`;
async function sicPlay() {
  if (SB.busy) return;
  const bet = getBet('sicbo'); if (!takeBet(bet)) return;
  SB.busy = true; $('#sicBtn').disabled = true;
  const d = [rint(6) + 1, rint(6) + 1, rint(6) + 1], sum = d[0] + d[1] + d[2];
  sfx.dice();
  if (!calm()) for (let k = 0; k < 7; k++) { $('#dice3').innerHTML = [0, 1, 2].map(() => dieHtml(rint(6) + 1, true)).join(''); $('#sicSum').textContent = '…'; await sleep(70); }
  $('#dice3').innerHTML = d.map(v => dieHtml(v)).join(''); $('#sicSum').textContent = sum;
  const triple = d[0] === d[1] && d[1] === d[2], pair = triple || d[0] === d[1] || d[1] === d[2] || d[0] === d[2];
  const m = SB.bet === 'small' ? (!triple && sum <= 10 ? 2 : 0) : SB.bet === 'big' ? (!triple && sum >= 11 ? 2 : 0) : SB.bet === 'pair' ? (pair ? 2.2 : 0) : (triple ? 34 : 0);
  const r = settle('sicbo', bet, bet * m, { label: `${d.join('-')} = ${sum}` });
  if (m && SB.bet === 'triple') unlock(active(), 'sic_triple');
  setStatus('sicStatus', `${d.join(' · ')} = ${sum}${triple ? ' (Drilling!)' : ''}. ${m ? signed(r.profit) : money(bet) + ' weg'}.`, m ? 'win' : 'lose');
  $('#sicSum').className = 'sic-sum ' + (m ? 'win' : 'lose');
  await sleep(150); SB.busy = false; $('#sicBtn').disabled = false; return true;
}
function initSicbo() {
  seg('sicBet', v => SB.bet = v);
  $('#dice3').innerHTML = SB.dice.map(v => dieHtml(v)).join('');
  $('#sicBtn').onclick = sicPlay; autoplay('sicAuto', 'sicbo', sicPlay);
}

/* =====================================================================
   Schatzkisten
   ===================================================================== */
const CHEST_M = [[0, 50], [0.5, 20], [1.5, 14], [2, 8], [3, 4], [5, 2.4], [10, 1], [25, 0.6]];
const CHEST_W = CHEST_M.reduce((a, x) => a + x[1], 0);
const CS = { on: false, bet: 0, inside: [], opened: -1 };
const chestDraw = () => { let r = rnd() * CHEST_W; for (const [m, w] of CHEST_M) { r -= w; if (r < 0) return m; } return 0; };
const CHEST_SVG = `<svg viewBox="0 0 100 90" class="chest-svg"><g class="lid"><path d="M8 38V26c0-12 9-20 20-20h44c11 0 20 8 20 20v12z" fill="#7a4a1c"/><path d="M8 38V26c0-12 9-20 20-20h44c11 0 20 8 20 20v12z" fill="none" stroke="#dba642" stroke-width="4"/><path d="M30 6v32M70 6v32" stroke="#dba642" stroke-width="4"/></g><rect x="8" y="38" width="84" height="46" rx="6" fill="#5e3814"/><rect x="8" y="38" width="84" height="46" rx="6" fill="none" stroke="#dba642" stroke-width="4"/><path d="M30 38v46M70 38v46" stroke="#dba642" stroke-width="4"/><rect x="42" y="34" width="16" height="20" rx="3" fill="#dba642"/><circle cx="50" cy="44" r="3" fill="#3a2408"/></svg>`;
function chestRender() {
  $('#chests').innerHTML = [0, 1, 2].map(i => {
    const open = CS.opened >= 0, m = CS.inside[i], mine = i === CS.opened;
    return `<button class="chest${open ? ' open' : ''}${mine ? ' mine' : ''}${open && m >= 3 ? ' rich' : ''}${open && m === 0 ? ' empty' : ''}" data-c="${i}" ${CS.on ? '' : 'disabled'}>${CHEST_SVG}<b>${open ? (m ? fx(m) : 'leer') : '?'}</b></button>`;
  }).join('');
}
function chestStart() {
  const bet = getBet('chest'); if (!takeBet(bet)) return;
  Object.assign(CS, { on: true, bet, inside: [chestDraw(), chestDraw(), chestDraw()], opened: -1 });
  $('#chestBtn').disabled = true; betInput('chest').disabled = true; sfx.click();
  setStatus('chestStatus', 'Welche Kiste? Tippe eine an.'); chestRender();
}
async function chestOpen(i) {
  if (!CS.on) return;
  CS.on = false; CS.opened = i; sfx.creak(); chestRender();
  const m = CS.inside[i];
  await sleep(calm() ? 20 : 450);
  const r = settle('chest', CS.bet, CS.bet * m, { label: m ? fx(m) : 'leer' });
  if (m >= 25) unlock(active(), 'chest_max');
  setStatus('chestStatus', m ? `${fx(m)} in der Kiste: ${signed(r.profit)}.` : 'Leer. Schau, was in den anderen gewesen wäre.', m >= 1 ? 'win' : 'lose');
  $('#chestBtn').disabled = false; betInput('chest').disabled = false; $('#chestBtn').textContent = 'Neue Kisten';
}
function initChest() {
  $('#chestOdds').innerHTML = CHEST_M.slice().reverse().map(([m, w]) => `<div><dt>${m ? fx(m) : 'Leer'}</dt><dd>${(w / CHEST_W * 100).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %</dd></div>`).join('');
  $('#chestBtn').onclick = chestStart;
  $('#chests').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) chestOpen(+b.dataset.c); });
  chestRender();
}

/* =====================================================================
   Lobby und Erfolge erweitern
   ===================================================================== */
Object.assign(ART, {
  race: `<path d="M6 92h108" stroke="${IVORY}" stroke-width="2" opacity=".3"/><g transform="translate(12 26) scale(1.500)" style="--c:currentColor">${HORSE_SVG.replace(/<\/?svg[^>]*>/g, '')}</g><path d="M100 30v62" stroke="${IVORY}" stroke-width="3" stroke-dasharray="6 6"/>`,
  sicbo: `<g transform="rotate(-12 38 72)"><rect x="14" y="50" width="44" height="44" rx="9" fill="${IVORY}"/>${pips([[26, 62], [46, 82], [36, 72]], INK)}</g><g transform="rotate(10 84 72)"><rect x="62" y="52" width="44" height="44" rx="9" fill="currentColor"/>${pips([[74, 64], [94, 64], [74, 84], [94, 84]], INK)}</g><g transform="rotate(4 60 34)"><rect x="40" y="14" width="40" height="40" rx="8" fill="${IVORY}"/>${pips([[50, 24], [70, 44]], '#c8242a')}</g>`,
  chest: `<g transform="translate(10 20)">${CHEST_SVG.replace(/<\/?svg[^>]*>/g, '').replace(/#dba642/g, 'currentColor')}</g><path d="M60 8l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>`,
});
function lobbyExtras2() {
  const box = $('#p-lobby .promos'); if (!box) return;
  const a = active();
  let jpEl = $('#promoJp'), wk = $('#promoWeek');
  if (!jpEl) { jpEl = document.createElement('article'); jpEl.id = 'promoJp'; jpEl.className = 'promo pj'; box.prepend(jpEl);
    jpEl.innerHTML = `<h2>Progressiver Jackpot</h2><strong class="jp-num" data-jp>${money(jp.pot)}</strong><p id="jpLast"></p><p class="jp-hint">Wächst mit jedem Einsatz. Kann bei jeder Runde fallen – größere Einsätze, bessere Chance.</p>`; }
  if (!wk) { wk = document.createElement('article'); wk.id = 'promoWeek'; wk.className = 'promo pc pw'; const ev = $('#promoEvent'); (ev || jpEl).after(wk); }
  wk.innerHTML = weeklyHtml(a);
  jpRender(); decorateTiles2();
}
function decorateTiles2() {
  $$('.gtile').forEach(t => { const id = t.querySelector('[data-go]')?.dataset.go; if (['race', 'sicbo', 'chest'].includes(id) && !t.querySelector('.new-badge')) t.insertAdjacentHTML('beforeend', '<span class="new-badge">Neu</span>'); });
}
function initExtra2() {
  initRace(); initSicbo(); initChest();
  const lh = hooks.lobby; hooks.lobby = () => { lh(); lobbyExtras2(); };
  const eh = hooks.erfolge; hooks.erfolge = () => { eh(); };
  const _re = renderErfolge;
  renderErfolge = () => { _re(); let p = $('#pathBox'); if (!p) { p = document.createElement('div'); p.id = 'pathBox'; $('#p-erfolge .ach-head').after(p); } p.innerHTML = pathHtml(active()); };
  hooks.erfolge = renderErfolge;
  document.addEventListener('click', e => { const p = e.target.closest('[data-path]'); if (p) pathClaim(+p.dataset.path); });
  new MutationObserver(decorateTiles2).observe($('#games'), { childList: true });
  // Ab und zu den Jackpot hochzählen lassen, damit er lebt
  setInterval(() => { if (page === 'lobby' && !document.hidden) { jp.pot += 1 + rint(4); jpSave(); jpRender(); } }, 2500);
}
