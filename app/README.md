# lifeDT — Personal Operating System

Aufgewerteter lifeDT-Prototyp: ein fokussiertes Dashboard für den vollständigen Loop **erfassen → prüfen → bestätigen → steuern → auswerten**.

## Funktionen
- **Heute:** nächster Schritt, 45-Minuten-Fokusmodus, Tagesmetriken und Verlauf
- **30-Sekunden-Capture:** Text oder Sprache, regelbasierter Vorschlag, explizite Bestätigung
- **Baustellen:** Ziele, Ich/Agent-Verantwortung, konkrete Schritte und Fortschritt
- **Energie:** Recovery-/Drive-Check-ins mit Verlauf und regelbasierter Lesart
- **Prognosen:** Wahrscheinlichkeiten, Auflösung und deterministischer Brier Score
- **Verlauf:** Volltextsuche und Filter
- **Daten:** lokale Speicherung, JSON-Export und JSON-Import
- **PWA:** installierbar, Basis-Offline-Unterstützung, responsive Mobile-Navigation

## Grenzen
Diese Version hat **kein Backend und keinen Graphiti/Neo4j-Sync**. Alle Einträge bleiben im `localStorage` dieses Browsers; Browserdaten löschen entfernt sie. Vorher Backup exportieren. Mitgelieferte Verläufe sind ausdrücklich als Beispieldaten markiert und lassen sich entfernen. Die Capture-Strukturierung ist regelbasiert, nicht LLM-gestützt.

## Lokal starten
```bash
npm install
npm run dev
```
Produktionsbuild:
```bash
npm run build
npm run preview
```

## Struktur
- `src/App.tsx` — Ansichten und Dashboard-Aktionen
- `src/components/Capture.tsx` — Capture und Bestätigungs-Gate
- `src/components/FocusTimer.tsx` — Fokusmodus
- `src/hooks/useDashboard.ts` — Persistenz und Backup
- `src/data/initial.ts` — editierbare Start-Baustellen und Beispieldaten
- `src/types/dashboard.ts` — zentrales Datenmodell
- `public/` — PWA-Manifest, Service Worker und generierte Icons
- `scripts/prepare-assets.mjs` — reproduzierbare PWA-Icons beim Install/Build

## Schriften
IBM Plex Sans und IBM Plex Mono, IBM / SIL Open Font License 1.1. Lokal über `@fontsource/ibm-plex-sans` und `@fontsource/ibm-plex-mono`.
