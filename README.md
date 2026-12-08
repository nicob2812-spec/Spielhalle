# Darkbet (Android)

Nicos Casino-Spiel Darkbet (Mines, Dice, Plinko, Tower, Blackjack, Roulette) als Android-App.
Quelle: `index.html` aus dem Repo `Darkbet`, plus App-Anpassungen fürs Handy (Spielauswahl als Leiste oben, Roulette-Tisch als Raster, Plinko passt auf schmale Bildschirme).
Alles läuft offline, Balance und Accounts liegen nur lokal auf dem Gerät. Kein Echtgeld.

## APK holen
Jeder Push auf `main` baut per GitHub Actions eine signierte APK und hängt sie an ein neues Release:
**Releases → Latest → `Spielhalle-1.0.x.apk`**.

## Installieren
1. APK am Handy runterladen und antippen.
2. Falls gefragt: „Unbekannte Apps installieren“ erlauben.
3. Installieren. Updates einfach drüber installieren (gleicher Schlüssel `app/spielhalle.keystore`).
