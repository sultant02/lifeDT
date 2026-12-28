import { useEffect, useState } from 'react'
import { Check, Pause, Play, X } from 'lucide-react'

interface FocusTimerProps {
  title: string
  project: string
  onClose: () => void
  onComplete: () => void
}

export function FocusTimer({ title, project, onClose, onComplete }: FocusTimerProps) {
  const [seconds, setSeconds] = useState(45 * 60)
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running || seconds <= 0) return
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [running, seconds])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0')
  const rest = (seconds % 60).toString().padStart(2, '0')
  const progress = ((45 * 60 - seconds) / (45 * 60)) * 100

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="focus-modal" role="dialog" aria-modal="true" aria-labelledby="focus-title">
        <button className="modal-close" onClick={onClose} aria-label="Fokusmodus schliessen"><X size={20} /></button>
        <span className="section-index">FOKUSSITZUNG · {project}</span>
        <h2 id="focus-title">{title}</h2>
        <div className="timer-display" aria-live="polite">{minutes}<span>:</span>{rest}</div>
        <div className="timer-track"><span style={{ width: `${progress}%` }} /></div>
        <p className="muted">Ein Block. Ein Ergebnis. Kein zweiter Tab nötig.</p>
        <div className="modal-actions">
          <button className="secondary-button" onClick={() => setRunning((value) => !value)}>{running ? <Pause size={17} /> : <Play size={17} />}{running ? 'Pause' : 'Weiter'}</button>
          <button className="primary-button" onClick={onComplete}><Check size={17} /> Block abschliessen</button>
        </div>
      </section>
    </div>
  )
}
