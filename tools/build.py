#!/usr/bin/env python3
"""Baut app/src/main/assets/index.html aus dem Original-Darkbet plus App-Erweiterung.

Quellen in web/:
  darkbet-original.html  Darkbet vom Branch ccr-2a658b26-yytdaq (unverändert)
  extra-sections.html    neue Seiten (Spiele, Shop, Erfolge)
  extra-overlays.html    Belohnungs-Sheet, Feier-Bildschirm, Startbildschirm
  extra.js               Logik der Erweiterung (läuft im Original-Skriptbereich)
  extra.css              Styles der Erweiterung
Aufruf: python3 tools/build.py
"""
import pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB, OUT = ROOT / 'web', ROOT / 'app/src/main/assets'
s = (WEB / 'darkbet-original.html').read_text(encoding='utf-8')


def sub(old, new, count=1):
    global s
    assert s.count(old) == count, f'Stelle nicht eindeutig gefunden: {old[:70]!r} ({s.count(old)}x)'
    s = s.replace(old, new)


# Schriften offline
sub('''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,500..600&family=Instrument+Sans:wght@400..700&display=swap">''',
    '<link rel="stylesheet" href="fonts/fonts.css">')

# Export über Android-Dateidialog
sub("""  $('#exportBtn').onclick = () => {
    const a = document.createElement('a');""", """  $('#exportBtn').onclick = () => {
    if (window.DarkbetApp) { DarkbetApp.saveFile(`darkbet-${today()}.json`, JSON.stringify({ accounts, activeId }, null, 2)); return; }
    const a = document.createElement('a');""")

# XP-Boost durch Events
sub('a.xp += 5 + Math.min(40, Math.floor(bet / 25)) + (win ? 8 : 0);',
    'a.xp += Math.round((5 + Math.min(40, Math.floor(bet / 25)) + (win ? 8 : 0)) * xpBoost(g));')

# Neue Symbole
sub('  </defs>', '''    <symbol id="i-shop" viewBox="0 0 24 24"><path d="M4 8h16l-1.300 11.200a2 2 0 0 1-2 1.800H7.300a2 2 0 0 1-2-1.800z"/><path d="M8.500 10V6.500a3.500 3.500 0 0 1 7 0V10"/></symbol>
    <symbol id="i-star" viewBox="0 0 24 24"><path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.9z"/></symbol>
    <symbol id="i-gift" viewBox="0 0 24 24"><rect x="3.500" y="9" width="17" height="11.500" rx="1.500"/><path d="M2.500 9h19M12 9v11.500M12 9c-1.500-4-6-5-6-2s4 2 6 2zm0 0c1.500-4 6-5 6-2s-4 2-6 2z"/></symbol>
  </defs>''')

# Desktop-Leiste: neue Spiele und Seiten
sub('    <button class="nav" data-go="slots"><svg class="ico"><use href="#i-slots"/></svg>Nachtschicht</button>',
    '''    <button class="nav" data-go="slots"><svg class="ico"><use href="#i-slots"/></svg>Nachtschicht</button>
    <button class="nav" data-go="scratch"><svg class="ico"><use href="#i-gift"/></svg>Rubbellos</button>
    <button class="nav" data-go="poker"><svg class="ico"><use href="#i-blackjack"/></svg>Video-Poker</button>
    <button class="nav" data-go="coin"><svg class="ico"><use href="#i-limbo"/></svg>Münzwurf</button>
    <button class="nav" data-go="baccarat"><svg class="ico"><use href="#i-blackjack"/></svg>Baccarat</button>
    <button class="nav" data-go="chicken"><svg class="ico"><use href="#i-tower"/></svg>Hühnerlauf</button>
    <button class="nav" data-go="race"><svg class="ico"><use href="#i-crash"/></svg>Pferderennen</button>
    <button class="nav" data-go="sicbo"><svg class="ico"><use href="#i-dice"/></svg>Sic Bo</button>
    <button class="nav" data-go="chest"><svg class="ico"><use href="#i-gift"/></svg>Schatzkisten</button>
    <button class="nav" data-go="war"><svg class="ico"><use href="#i-blackjack"/></svg>Kartenkrieg</button>
    <button class="nav" data-go="between"><svg class="ico"><use href="#i-hilo"/></svg>Zwischenzug</button>
    <button class="nav" data-go="balloon"><svg class="ico"><use href="#i-crash"/></svg>Ballon</button>
    <button class="nav" data-go="safe"><svg class="ico"><use href="#i-mines"/></svg>Tresor</button>
    <button class="nav" data-go="shop"><svg class="ico"><use href="#i-shop"/></svg>Shop</button>
    <button class="nav" data-go="erfolge"><svg class="ico"><use href="#i-star"/></svg>Erfolge</button>''')

# Untere Navigation: Shop statt Einstellungen (Einstellungen in Lobby und Profil)
sub('  <button data-open="settings"><svg class="ico"><use href="#i-gear"/></svg>Einstellungen</button>\n</nav>',
    '  <button data-go="shop"><svg class="ico"><use href="#i-shop"/></svg>Shop</button>\n</nav>')
sub('''  <button data-go="rang"><svg class="ico"><use href="#i-rang"/></svg>Rangliste</button>
  <button data-go="profil"><svg class="ico"><use href="#i-profil"/></svg>Profil</button>
  <button data-go="shop">''', '''  <button data-go="rang"><svg class="ico"><use href="#i-rang"/></svg>Rangliste</button>
  <button data-go="shop">''')
sub('  <button data-go="shop"><svg class="ico"><use href="#i-shop"/></svg>Shop</button>\n</nav>',
    '  <button data-go="shop"><svg class="ico"><use href="#i-shop"/></svg>Shop</button>\n  <button data-go="profil"><svg class="ico"><use href="#i-profil"/></svg>Profil</button>\n</nav>')

# Neue Seiten, Overlays, Logik
sub('    <!-- VIP -->', (WEB / 'extra-sections.html').read_text(encoding='utf-8') + '    <!-- VIP -->')
sub('<dialog id="dlgSettings"', (WEB / 'extra-overlays.html').read_text(encoding='utf-8') + '\n<dialog id="dlgSettings"')
sub('/* ---------- Start ---------- */', (WEB / 'extra.js').read_text(encoding='utf-8') + '\n' + (WEB / 'extra2.js').read_text(encoding='utf-8') + '\n' + (WEB / 'extra3.js').read_text(encoding='utf-8') + '\n' + (WEB / 'extra4.js').read_text(encoding='utf-8') + '\n' + (WEB / 'extra5.js').read_text(encoding='utf-8') + '\n/* ---------- Start ---------- */')
sub("  renderTop(); go(location.hash.slice(1) || 'lobby');", "  initExtra(); initExtra2(); initExtra3(); initExtra4(); initExtra5(); renderTop(); go(location.hash.slice(1) || 'lobby'); afterStart();")

# Styles und App-Schicht einbinden
sub('</head>', '<link rel="stylesheet" href="extra.css">\n<link rel="stylesheet" href="app.css">\n</head>')
sub('</body>', '<script src="app.js"></script>\n</body>')

(OUT / 'index.html').write_text(s, encoding='utf-8')
shutil.copy(WEB / 'extra.css', OUT / 'extra.css')
print('index.html gebaut:', len(s), 'Zeichen')
