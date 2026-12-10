/* =========================================================
   Darkbet – App-Schicht fürs Handy
   Läuft nach dem Original-Skript. Baut das Web-Layout zu
   einer Handy-App um: App-Leiste mit Zurück, Bottom-Nav,
   Spielsteuerung in der Daumenzone, Seitenübergänge,
   Bottom-Sheets und Vibration. Die Spiellogik bleibt unberührt.
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mobile = () => matchMedia('(max-width: 820px)').matches;
  const gameIds = $$('.page.game').map(s => s.id.slice(2));
  const isGame = p => gameIds.includes(p);
  document.documentElement.classList.add('is-app');

  /* ---------- Vibration ---------- */
  const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

  /* ---------- Verlauf flach halten: Lobby/Tabs ersetzen, Spiele legen sich oben drauf ---------- */
  const visiblePage = () => { const s = $$('.main > .page').find(el => !el.hidden); return s ? s.id.slice(2) : 'lobby'; };
  const push = history.pushState.bind(history);
  history.pushState = function (state, title, url) {
    const target = String(url || '').replace(/^.*#/, '');
    if (isGame(target) && !isGame(current)) return push(state, title, url);
    return history.replaceState(state, title, url);
  };

  /* ---------- App-Leiste: Zurück-Pfeil ---------- */
  const top = $('.top');
  const back = document.createElement('button');
  back.className = 'appback'; back.type = 'button'; back.setAttribute('aria-label', 'Zurück zur Lobby');
  back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  back.onclick = () => window.dbBack();
  top.prepend(back);
  addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 4), { passive: true });

  /* ---------- Lobby: Schnellzugriffe für Turnier, VIP, Limits, Fairness ---------- */
  const quick = document.createElement('div');
  quick.className = 'quick';
  quick.innerHTML = [
    ['daily', '', 'i-gift', 'Belohnungen'],
    ['go', 'erfolge', 'i-star', 'Erfolge'],
    ['go', 'turnier', 'i-turnier', 'Turnier'],
    ['go', 'vip', 'i-vip', 'VIP-Club'],
    ['open', 'limits', 'i-limits', 'Spiellimits'],
    ['open', 'fair', 'i-fair', 'Fairness'],
    ['open', 'settings', 'i-gear', 'Einstellungen'],
  ].map(([k, v, i, t]) => `<button type="button" data-${k}="${v}"><svg class="ico"><use href="#${i}"/></svg>${t}</button>`).join('');
  const promos = $('#p-lobby .promos');
  if (promos) promos.after(quick);

  /* Tabellenköpfe markieren, damit das CSS Spalten ausblenden kann */
  [['feedBody', 'feedhead'], ['rangBody', 'ranghead'], ['vipBody', 'viphead']].forEach(([id, cls]) => {
    const head = $('#' + id)?.closest('table')?.querySelector('thead'); if (head) head.classList.add(cls);
  });

  /* ---------- Spielsteuerung in die Daumenzone ---------- */
  const docks = {};
  const dockHost = document.createElement('div');
  dockHost.className = 'dock-host';
  document.body.append(dockHost);
  const extras = {
    blackjack: ['#bjHit', '#bjInsRow'],
    hilo: ['#hiA'],
    roulette: ['#rouChip', '#rouUndo'],
    coin: ['#coinH'],
    chicken: ['#chickStep'],
    balloon: ['#balPump'],
    scratch: ['#scratchAll'],
    sicbo: ['#sicBet'],
    safe: ['#safeN'],
  };
  const rowOf = el => el.closest('.row, .field') || el;

  function buildDock(g) {
    const sec = $('#p-' + g), panel = sec && $('.panel', sec);
    if (!panel) return;
    const dock = document.createElement('div');
    dock.className = 'dock'; dock.dataset.game = g; dock.hidden = true;
    const bet = $('[data-bet]', panel);
    if (bet) dock.append(bet);
    (extras[g] || []).forEach(sel => { const el = $(sel, sec); if (el) dock.append(el.id === 'bjInsRow' ? el : rowOf(el)); });
    const primary = $('[data-primary]', sec);
    if (primary) {
      let row = primary.parentElement.classList.contains('row') ? primary.parentElement : null;
      if (!row) { row = document.createElement('div'); row.className = 'row'; row.append(primary); }
      row.classList.add('primary-row');
      dock.append(row);
    }
    // Wenn im Panel nur noch Hinweise übrig sind, bleibt es trotzdem als Info-Karte stehen.
    dockHost.append(dock);
    docks[g] = dock;
    new ResizeObserver(() => { if (!dock.hidden) setDockH(dock); }).observe(dock);
  }
  const setDockH = dock => document.documentElement.style.setProperty('--dockH', (dock ? dock.offsetHeight : 0) + 'px');

  function arrangeForWidth() {
    // Nur am Handy umbauen; auf Tablets bleibt das Original-Layout.
    if (!mobile() || Object.keys(docks).length) return;
    gameIds.forEach(buildDock);
    sync(true);
  }

  /* ---------- Seitenwechsel beobachten ---------- */
  let current = visiblePage();
  const order = ['lobby', ...gameIds, 'rang', 'shop', 'profil', 'erfolge', 'vip', 'turnier'];
  function sync(force) {
    const p = visiblePage();
    if (p === current && !force) return;
    const prev = current; current = p;
    const inGame = isGame(p) && mobile();
    document.body.classList.toggle('in-game', inGame);
    Object.entries(docks).forEach(([g, d]) => { d.hidden = g !== p; });
    setDockH(inGame ? docks[p] : null);
    const tab = ['rang', 'profil', 'shop'].includes(p) ? p : 'lobby';
    $$('.tabbar [data-go]').forEach(b => b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    const sec = $('#p-' + p);
    if (sec && !force && mobile()) {
      sec.classList.remove('enter', 'back'); void sec.offsetWidth;
      sec.classList.add('enter');
      if (order.indexOf(p) < order.indexOf(prev) || (isGame(prev) && !isGame(p))) sec.classList.add('back');
      sec.addEventListener('animationend', () => sec.classList.remove('enter', 'back'), { once: true });
    }
  }
  const mo = new MutationObserver(() => sync(false));
  $$('.main > .page').forEach(s => mo.observe(s, { attributes: true, attributeFilter: ['hidden'] }));

  /* ---------- Zurück (App-Leiste und Android-Zurück-Taste) ---------- */
  window.dbBack = () => {
    const open = $('dialog[open]');
    if (open) { open.close(); return 'ok'; }
    if (current === 'lobby') return 'exit';
    if (isGame(current) && history.length > 1) { history.back(); return 'ok'; }
    const lobbyBtn = $('.tabbar [data-go="lobby"]'); if (lobbyBtn) lobbyBtn.click();
    return 'ok';
  };

  /* ---------- Bottom-Sheets: Tippen auf den Hintergrund schließt ---------- */
  $$('dialog').forEach(d => d.addEventListener('click', e => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) d.close();
  }));

  /* ---------- Vibration bei Ergebnissen und Tasten ---------- */
  const toasts = $('#toasts');
  if (toasts) new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (!(n instanceof Element)) return;
    if (n.classList.contains('big')) buzz([30, 60, 40, 60, 80]);
    else if (n.classList.contains('win')) buzz(28);
    else if (n.classList.contains('lose')) buzz(12);
  }))).observe(toasts, { childList: true });
  document.addEventListener('click', e => {
    if (e.target.closest('.dock .btn.primary, .dock .btn.cash, .tile, .tabbar button')) buzz(8);
  }, true);

  /* Texte für die App statt für den Browser */
  const fixText = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (n.nodeValue.includes('Browser')) n.nodeValue = n.nodeValue.replace(/in diesem Browser/g, 'auf diesem Handy').replace(/diesem Browser/g, 'diesem Handy');
  };
  fixText(document.body);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 ? fixText(n) : n.nodeType === 3 && fixText(n.parentNode || document.body)))).observe(document.body, { childList: true, subtree: true });

  arrangeForWidth();
  addEventListener('resize', arrangeForWidth);
  sync(true);
})();
