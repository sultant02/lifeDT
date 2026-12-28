import type { DashboardState } from '@/types/dashboard'

const at = (hour: number, dayOffset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + dayOffset)
  date.setHours(hour, 15, 0, 0)
  return date.toISOString()
}

const inDays = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export const initialState: DashboardState = {
  projects: [
    {
      id: 'world-twin', code: 'WT–01', name: 'World Twin', color: '#173f43',
      objective: 'Ein funktionierender Input-Loop statt weiterer manueller Datenpflege.',
      nextStep: 'Einen kleinen Chat bootstrap­pen und mit fünf realen Fragen testen.',
      tasks: [
        { id: 'wt-1', title: 'Einen kleinen Chat durch chat_bootstrap.py laufen lassen', owner: 'Ich', done: false },
        { id: 'wt-2', title: 'Fünf Retrieval-Fragen inklusive Negationstest vorbereiten', owner: 'Agent', done: true },
        { id: 'wt-3', title: 'Erst nach bestandenem Test Batch-Ingest starten', owner: 'Ich', done: false },
      ],
    },
    {
      id: 'noira', code: 'NO–02', name: 'NOIRA', color: '#946f28',
      objective: 'Sleep-Strips als validiertes Angebot mit sauberen Unit Economics.',
      nextStep: 'Supplier-Shortlist auf MOQ, HPP-Nachweis und Landed Cost reduzieren.',
      tasks: [
        { id: 'no-1', title: 'Drei Supplier-Angebote vollständig vergleichen', owner: 'Ich', done: false },
        { id: 'no-2', title: 'Unit-Economics-Tabelle normalisieren', owner: 'Agent', done: false },
      ],
    },
    {
      id: 'fhnw', code: 'FH–03', name: 'FHNW Informatik', color: '#366579',
      objective: 'Module verlässlich abschliessen, ohne das Business zu kannibalisieren.',
      nextStep: 'Nächsten Prüfungsblock in drei konkrete Lernsessions zerlegen.',
      tasks: [
        { id: 'fh-1', title: 'Nächste 45-Minuten-Lernsession absolvieren', owner: 'Ich', done: false },
        { id: 'fh-2', title: 'Spickzettel um neue Themen ergänzen', owner: 'Agent', done: false },
      ],
    },
    {
      id: 'thengai', code: 'TH–04', name: 'Thengai', color: '#46735d',
      objective: 'King-Coconut-Wasser aus Jaffna als lieferbares Getränkeprodukt prüfen.',
      nextStep: 'HPP-Logistik und Verderbsrisiko mit einem konkreten Lieferanten klären.',
      tasks: [
        { id: 'th-1', title: 'HPP- und Kühlketten-Nachweis anfordern', owner: 'Ich', done: false },
      ],
    },
  ],
  episodes: [
    { id: 'ep-demo-1', text: 'World Twin: Der nächste Engpass ist nicht das Schema, sondern der erste belegte Retrieval-Test.', kind: 'Entscheidung', projectId: 'world-twin', energy: 7, createdAt: at(9, 0), sample: true },
    { id: 'ep-demo-2', text: '75 Minuten Deep Work ohne Kontextwechsel abgeschlossen.', kind: 'Arbeit', projectId: 'world-twin', energy: 8, createdAt: at(11, 0), sample: true },
    { id: 'ep-demo-3', text: 'Nach dem Training noch fokussiert, aber keine grosse Aufgabe mehr starten.', kind: 'Körper', projectId: 'fhnw', energy: 6, createdAt: at(18, -1), sample: true },
  ],
  energy: [
    { id: 'en-demo-1', createdAt: at(8, -4), recovery: 5, drive: 6, note: '', sample: true },
    { id: 'en-demo-2', createdAt: at(8, -3), recovery: 6, drive: 7, note: '', sample: true },
    { id: 'en-demo-3', createdAt: at(8, -2), recovery: 4, drive: 5, note: '', sample: true },
    { id: 'en-demo-4', createdAt: at(8, -1), recovery: 7, drive: 8, note: '', sample: true },
    { id: 'en-demo-5', createdAt: at(8, 0), recovery: 7, drive: 7, note: 'Beispielverlauf', sample: true },
  ],
  predictions: [
    { id: 'pr-demo-1', statement: 'Der kleine Chat-Bootstrap besteht fünf Retrieval-Fragen ohne Schemaänderung.', probability: 65, dueDate: inDays(3), outcome: null, createdAt: at(10, 0), sample: true },
    { id: 'pr-demo-2', statement: 'Ich schliesse diese Woche vier Fokusblöcke à mindestens 45 Minuten ab.', probability: 75, dueDate: inDays(6), outcome: null, createdAt: at(10, -1), sample: true },
    { id: 'pr-demo-3', statement: 'Eine Woche konsequentes 30-Sekunden-Capture reduziert offene Entscheidungen spürbar.', probability: 60, dueDate: inDays(-4), outcome: 1, createdAt: at(10, -11), sample: true },
  ],
}
