import { useRef, useState } from 'react'
import { ArrowRight, Check, Mic, MicOff, RotateCcw } from 'lucide-react'
import type { CaptureDraft, Episode, EpisodeKind, Project } from '@/types/dashboard'

interface RecognitionResult {
  results: { 0: { 0: { transcript: string } } }
}
interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: RecognitionResult) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}
type RecognitionConstructor = new () => Recognition

interface CaptureProps {
  projects: Project[]
  onConfirm: (episode: Episode) => void
  compact?: boolean
}

const kinds: EpisodeKind[] = ['Notiz', 'Arbeit', 'Entscheidung', 'Körper']

export function Capture({ projects, onConfirm, compact = false }: CaptureProps) {
  const [text, setText] = useState('')
  const [draft, setDraft] = useState<CaptureDraft | null>(null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const recognition = useRef<Recognition | null>(null)

  const structure = () => {
    const clean = text.trim()
    if (clean.length < 3) {
      setError('Erst kurz festhalten, was passiert ist.')
      return
    }
    const lower = clean.toLowerCase()
    const project = projects.find((item) => lower.includes(item.name.toLowerCase())) ?? projects[0]
    const energyMatch = clean.match(/(?:energie|energy)\s*[:=]?\s*(10|[1-9])/i)
    const kind: EpisodeKind = /entschied|entscheidung|decision/.test(lower) ? 'Entscheidung' : /gebaut|erledigt|gearbeitet|deep work|gelernt/.test(lower) ? 'Arbeit' : /training|schlaf|müde|energie|körper/.test(lower) ? 'Körper' : 'Notiz'
    setDraft({ text: clean, kind, projectId: project?.id ?? '', energy: energyMatch ? Number(energyMatch[1]) : 6 })
    setError('')
  }

  const confirm = () => {
    if (!draft) return
    onConfirm({ ...draft, id: crypto.randomUUID(), createdAt: new Date().toISOString() })
    setText('')
    setDraft(null)
  }

  const toggleListening = () => {
    if (listening) {
      recognition.current?.stop()
      setListening(false)
      return
    }
    const speechWindow = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('Spracheingabe wird von diesem Browser nicht unterstützt. Text funktioniert.')
      return
    }
    const instance = new SpeechRecognition()
    instance.lang = 'de-CH'
    instance.interimResults = false
    instance.continuous = false
    instance.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setText((current) => `${current} ${transcript}`.trim())
    }
    instance.onend = () => setListening(false)
    instance.onerror = () => {
      setError('Spracheingabe nicht verfügbar. Bitte Text verwenden.')
      setListening(false)
    }
    recognition.current = instance
    instance.start()
    setListening(true)
    setError('')
  }

  return (
    <section className={`capture ${compact ? 'capture--compact' : ''}`} aria-labelledby="capture-title">
      <div className="section-heading">
        <div>
          <span className="section-index">30 SEKUNDEN</span>
          <h2 id="capture-title">Was ist gerade real?</h2>
        </div>
        <button className={`icon-button ${listening ? 'is-active' : ''}`} onClick={toggleListening} aria-label={listening ? 'Spracheingabe stoppen' : 'Spracheingabe starten'} title={listening ? 'Aufnahme stoppen' : 'Diktieren'}>
          {listening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
      </div>
      <p className="muted">Unstrukturiert rein. Du bestätigst. Erst dann wird es gespeichert.</p>
      <textarea
        value={text}
        onChange={(event) => { setText(event.target.value); setDraft(null); setError('') }}
        onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') structure() }}
        placeholder="Z. B. 45 Min World Twin gearbeitet, Retrieval-Test läuft, Energie 7 …"
        aria-label="Neuer Eintrag"
        rows={compact ? 3 : 4}
      />
      {error && <p className="form-error" role="alert">{error}</p>}
      {!draft ? (
        <div className="capture-actions">
          <span className="microcopy">⌘ / Ctrl + Enter</span>
          <button className="text-action" onClick={structure}>Entwurf prüfen <ArrowRight size={16} /></button>
        </div>
      ) : (
        <div className="capture-review">
          <div className="review-label"><span>ENTWURF · NOCH NICHT GESPEICHERT</span><RotateCcw size={14} /></div>
          <div className="review-grid">
            <label>Typ
              <select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value as EpisodeKind })}>
                {kinds.map((kind) => <option key={kind}>{kind}</option>)}
              </select>
            </label>
            <label>Baustelle
              <select value={draft.projectId} onChange={(event) => setDraft({ ...draft, projectId: event.target.value })}>
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
            </label>
            <label>Energie · {draft.energy}/10
              <input type="range" min="1" max="10" value={draft.energy} onChange={(event) => setDraft({ ...draft, energy: Number(event.target.value) })} />
            </label>
          </div>
          <button className="primary-button full-width" onClick={confirm}><Check size={17} /> Enter · speichern</button>
        </div>
      )}
    </section>
  )
}
