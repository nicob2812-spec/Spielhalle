# Golden Felt Spielhalle (Android)

Slots, Blackjack und Roulette als Android-App. **Nur Spielgeld** – Chips haben keinen Wert, keine Käufe, keine Auszahlung.

Die App ist eine WebView um `app/src/main/assets/index.html`, Schriften liegen offline in `assets/fonts` (SIL Open Font License).

## APK holen
Jeder Push auf `main` baut per GitHub Actions eine signierte APK und hängt sie an ein neues Release.
Neueste Version: **Releases → Latest → `Spielhalle-1.0.x.apk`**.

## Installieren
1. APK am Handy runterladen und antippen.
2. Falls gefragt: „Unbekannte Apps installieren“ für Browser/Dateien erlauben.
3. Installieren. Updates einfach drüber installieren, die Chips bleiben erhalten (gleicher Schlüssel `app/spielhalle.keystore`).
