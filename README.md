# Darkbet (Android)

Nicos Casino-Spiel Darkbet als Android-App.
Quelle: `index.html` aus dem Repo `Darkbet`, Branch `ccr-2a658b26-yytdaq` (die überarbeitete Version mit Lobby, Kasse, VIP, Turnier usw.).
App-Anpassungen: Schriften offline in `assets/fonts` (SIL OFL), Export/Import über Android-Dateidialoge, Zurück-Taste geht durch die Seiten.
Alles läuft offline, Balance und Accounts liegen nur lokal auf dem Gerät. Kein Echtgeld.

## APK holen
Jeder Push auf `main` baut per GitHub Actions eine signierte APK und hängt sie an ein neues Release:
**Releases → Latest → `Spielhalle-1.0.x.apk`**.

## Installieren
1. APK am Handy runterladen und antippen.
2. Falls gefragt: „Unbekannte Apps installieren“ erlauben.
3. Installieren. Updates einfach drüber installieren (gleicher Schlüssel `app/spielhalle.keystore`).

## Handy-App-Schicht
`assets/app.css` + `assets/app.js` liegen über dem Original-`index.html` und machen daraus eine App:
App-Leiste mit Zurück-Pfeil, Bottom-Navigation, Einsatz und Start-Knopf unten in der Daumenzone,
Seitenübergänge, Dialoge als Bottom-Sheets, Vibration bei Gewinnen. Die Spiellogik bleibt unverändert,
so lässt sich eine neue Darkbet-Version einfach als `index.html` einsetzen (plus die zwei Einbindungen).
