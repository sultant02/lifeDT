import { useEffect, useMemo, useRef, useState } from 'react'
import { Activity, ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronUp, Circle, Clock3, Download, History, LayoutDashboard, Layers3, Plus, Search, Target, Upload, X } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Capture } from '@/components/Capture'
import { FocusTimer } from '@/components/FocusTimer'
import { useDashboard } from '@/hooks/useDashboard'
import type { Episode, EnergyEntry, Prediction, Project, Task, ViewId } from '@/types/dashboard'

const navItems: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'heute', label: 'Heute', icon: LayoutDashboard },
  { id: 'baustellen', label: 'Baustellen', icon: Layers3 },
  { id: 'energie', label: 'Energie', icon: Activity },
  { id: 'prognosen', label: 'Prognosen', icon: Target },
  { id: 'verlauf', label: 'Verlauf', icon: History },
]

const formatDate = (value: string, withYear = false) => new Intl.DateTimeFormat('de-CH', { day: '2-digit', month: 'short', year: withYear ? 'numeric' : undefined }).format(new Date(value))
const formatTime = (value: string) => new Intl.DateTimeFormat('de-CH', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
const uid = () => crypto.randomUUID()
const projectName = (state: ReturnType<typeof useDashboard>['state'], id: string) => state.projects.find((project) => project.id === id)?.name ?? 'Ohne Baustelle'

function App() {
  const { state, setState, exportData, importData, clearSamples } = useDashboard()
  const [view, setView] = useState<ViewId>('heute')
  const [focusTask, setFocusTask] = useState<{ task: Task; project: Project } | null>(null)
  const [now, setNow] = useState(new Date())
  const [toast, setToast] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const hasSamples = [...state.episodes, ...state.energy, ...state.predictions].some((item) => item.sample)
  const openTasks = state.projects.flatMap((project) => project.tasks.filter((task) => !task.done).map((task) => ({ task, project })))
  const next = openTasks[0]
  const doneToday = state.projects.flatMap((project) => project.tasks).filter((task) => task.done).length
  const latestEnergy = state.energy.at(-1)
  const resolved = state.predictions.filter((prediction) => prediction.outcome !== null)
  const brier = resolved.length ? resolved.reduce((sum, prediction) => sum + Math.pow(prediction.probability / 100 - (prediction.outcome ?? 0), 2), 0) / resolved.length : null

  const navigate = (nextView: ViewId) => {
    setView(nextView)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const addEpisode = (episode: Episode) => {
    setState((current) => ({ ...current, episodes: [...current.episodes, episode] }))
    setToast('Bestätigt und lokal gespeichert.')
  }

  const toggleTask = (projectId: string, taskId: string) => {
    setState((current) => ({ ...current, projects: current.projects.map((project) => project.id === projectId ? { ...project, tasks: project.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task) } : project) }))
  }

  const completeFocus = () => {
    if (!focusTask) return
    const { project, task } = focusTask
    setState((current) => ({
      ...current,
      projects: current.projects.map((item) => item.id === project.id ? { ...item, tasks: item.tasks.map((entry) => entry.id === task.id ? { ...entry, done: true } : entry) } : item),
      episodes: [...current.episodes, { id: uid(), text: `Fokusblock abgeschlossen: ${task.title}`, kind: 'Arbeit', projectId: project.id, energy: latestEnergy?.drive ?? 6, createdAt: new Date().toISOString() }],
    }))
    setFocusTask(null)
    setToast('Fokusblock verbucht. Stark.')
  }

  const addEnergy = (entry: EnergyEntry) => {
    setState((current) => ({ ...current, energy: [...current.energy, entry] }))
    setToast('Energie-Check-in gespeichert.')
  }

  const addPrediction = (prediction: Prediction) => {
    setState((current) => ({ ...current, predictions: [...current.predictions, prediction] }))
    setToast('Prognose fixiert. Kein nachträgliches Schönfärben.')
  }

  const resolvePrediction = (id: string, outcome: 0 | 1) => {
    setState((current) => ({ ...current, predictions: current.predictions.map((prediction) => prediction.id === id ? { ...prediction, outcome } : prediction) }))
  }

  const addProject = (project: Project) => {
    setState((current) => ({ ...current, projects: [...current.projects, project] }))
    setToast('Baustelle angelegt.')
  }

  const addTask = (projectId: string, title: string, owner: 'Ich' | 'Agent') => {
    setState((current) => ({ ...current, projects: current.projects.map((project) => project.id === projectId ? { ...project, tasks: [...project.tasks, { id: uid(), title, owner, done: false }] } : project) }))
  }

  const handleImport = async (file?: File) => {
    if (!file) return
    try {
      await importData(file)
      setToast('Backup vollständig importiert.')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Import fehlgeschlagen.')
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <div className="app-shell">
      <aside className="side-rail">
        <button className="brand" onClick={() => navigate('heute')} aria-label="lifeDT Heute">
          <span className="brand-mark"><i /><i /></span>
          <span>life<em>DT</em></span>
        </button>
        <div className="rail-caption">PERSONAL<br />OPERATING SYSTEM</div>
        <nav className="main-nav" aria-label="Hauptnavigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={view === id ? 'active' : ''} onClick={() => navigate(id)} aria-current={view === id ? 'page' : undefined}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{view === id && <ArrowRight size={15} />}
            </button>
          ))}
        </nav>
        <div className="rail-bottom">
          <div className="local-status"><span className="status-dot" /><div><strong>Lokal gespeichert</strong><small>Dieser Browser · kein Sync</small></div></div>
          <button className="rail-action" onClick={exportData}><Download size={16} /> Backup exportieren</button>
          <button className="rail-action" onClick={() => fileInput.current?.click()}><Upload size={16} /> Backup importieren</button>
          <input ref={fileInput} className="visually-hidden" type="file" accept="application/json" onChange={(event) => handleImport(event.target.files?.[0])} />
          <div className="profile-chip"><span>NS</span><div><strong>CEO</strong><small>Owner · v2.0</small></div></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="live-clock"><span className="status-dot" />{new Intl.DateTimeFormat('de-CH', { weekday: 'long', day: '2-digit', month: 'long' }).format(now)}<b>{formatTime(now.toISOString())}</b></div>
          <span className="mode-label">BUILD MODUS <span>·</span> ENTER = SPEICHERN</span>
        </header>

        {hasSamples && (
          <div className="sample-banner"><span><strong>Beispieldaten aktiv.</strong> So sieht dein System mit Inhalt aus.</span><button onClick={() => { clearSamples(); setToast('Beispielverläufe entfernt. Baustellen bleiben.') }}>Eigene Verläufe starten <ArrowRight size={14} /></button></div>
        )}

        {view === 'heute' && (
          <div className="view today-view">
            <section className="today-intro">
              <div>
                <span className="section-index">DEIN NÄCHSTER SCHRITT · KLAR VOR MEHR</span>
                <h1>Guten {now.getHours() < 11 ? 'Morgen' : now.getHours() < 18 ? 'Tag' : 'Abend'}, CEO.</h1>
              </div>
              <p>Dein System zeigt nicht alles.<br />Nur was jetzt Wirkung hat.</p>
            </section>

            <section className="focus-grid">
              <div className="next-move">
                <div className="next-meta"><span>{next?.project.code ?? 'FREI'}</span><span><Clock3 size={14} /> 45 MIN</span></div>
                {next ? (
                  <>
                    <h2>{next.task.title}</h2>
                    <p>{next.project.objective}</p>
                    <div className="next-footer">
                      <button className="primary-button" onClick={() => setFocusTask(next)}>Fokus starten <ArrowUpRight size={18} /></button>
                      <span>{next.project.name} · {next.task.owner}</span>
                    </div>
                  </>
                ) : (
                  <><h2>Alles erledigt.</h2><p>Kein offener Schritt. Nutze die Zeit — oder plane bewusst den nächsten.</p><button className="primary-button" onClick={() => navigate('baustellen')}>Baustellen öffnen <ArrowUpRight size={18} /></button></>
                )}
              </div>
              <Capture projects={state.projects} onConfirm={addEpisode} compact />
            </section>

            <section className="metric-strip" aria-label="Tageskennzahlen">
              <div><span>OFFENE SCHRITTE</span><strong>{openTasks.length.toString().padStart(2, '0')}</strong><small>über alle Baustellen</small></div>
              <div><span>ERLEDIGT</span><strong>{doneToday.toString().padStart(2, '0')}</strong><small>inklusive Vorarbeit</small></div>
              <div><span>Drive</span><strong>{latestEnergy?.drive ?? '—'}<i>/10</i></strong><small>{latestEnergy ? `Recovery ${latestEnergy.recovery}/10` : 'Noch kein Check-in'}</small></div>
              <div><span>Brier Score</span><strong>{brier === null ? '—' : brier.toFixed(3)}</strong><small>{resolved.length ? `${resolved.length} aufgelöst · tiefer = besser` : 'Noch keine Auflösung'}</small></div>
            </section>

            <section className="today-lower">
              <div className="day-stream">
                <div className="section-heading"><div><span className="section-index">BELEGTE REALITÄT</span><h2>Heute im Verlauf</h2></div><button className="text-action" onClick={() => navigate('verlauf')}>Alles <ArrowRight size={15} /></button></div>
                {state.episodes.filter((episode) => new Date(episode.createdAt).toDateString() === now.toDateString()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((episode) => (
                  <article className="stream-item" key={episode.id}>
                    <time>{formatTime(episode.createdAt)}</time><span className="stream-dot" />
                    <div><p>{episode.text}</p><small>{projectName(state, episode.projectId)} · {episode.kind}{episode.sample ? ' · Beispiel' : ''}</small></div>
                    <b>{episode.energy}<span>/10</span></b>
                  </article>
                ))}
                {!state.episodes.some((episode) => new Date(episode.createdAt).toDateString() === now.toDateString()) && <div className="empty-state">Noch nichts erfasst. Ein Satz genügt für den ersten echten Eintrag.</div>}
              </div>
              <div className="priority-list">
                <div className="section-heading"><div><span className="section-index">HEBEL</span><h2>Aktive Baustellen</h2></div><button className="text-action" onClick={() => navigate('baustellen')}>Steuern <ArrowRight size={15} /></button></div>
                {state.projects.slice(0, 4).map((project) => {
                  const total = project.tasks.length
                  const done = project.tasks.filter((task) => task.done).length
                  return <button className="priority-row" key={project.id} onClick={() => navigate('baustellen')}><span className="project-code" style={{ color: project.color }}>{project.code}</span><div><strong>{project.name}</strong><small>{project.nextStep}</small></div><span className="fraction">{done}/{total}</span></button>
                })}
              </div>
            </section>
          </div>
        )}

        {view === 'baustellen' && <ProjectsView projects={state.projects} onToggle={toggleTask} onAddProject={addProject} onAddTask={addTask} onFocus={(project, task) => setFocusTask({ project, task })} />}

        {view === 'energie' && <EnergyView entries={state.energy} onAdd={addEnergy} />}

        {view === 'prognosen' && <PredictionsView predictions={state.predictions} brier={brier} onAdd={addPrediction} onResolve={resolvePrediction} />}

        {view === 'verlauf' && <HistoryView state={state} />}
      </main>

      <nav className="mobile-nav" aria-label="Mobile Navigation">
        {navItems.map(({ id, label, icon: Icon }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => navigate(id)}><Icon size={19} /><span>{label}</span></button>)}
      </nav>

      {focusTask && <FocusTimer title={focusTask.task.title} project={focusTask.project.name} onClose={() => setFocusTask(null)} onComplete={completeFocus} />}
      {toast && <div className="toast" role="status"><Check size={17} />{toast}</div>}
    </div>
  )
}

function ProjectsView({ projects, onToggle, onAddProject, onAddTask, onFocus }: { projects: Project[]; onToggle: (projectId: string, taskId: string) => void; onAddProject: (project: Project) => void; onAddTask: (projectId: string, title: string, owner: 'Ich' | 'Agent') => void; onFocus: (project: Project, task: Task) => void }) {
  const [expanded, setExpanded] = useState<string | null>(projects[0]?.id ?? null)
  const [ownerFilter, setOwnerFilter] = useState<'Alle' | 'Ich' | 'Agent'>('Alle')
  const [showForm, setShowForm] = useState(false)
  const [newTask, setNewTask] = useState<{ title: string; owner: 'Ich' | 'Agent' }>({ title: '', owner: 'Ich' })

  const submitProject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || '').trim()
    const objective = String(data.get('objective') || '').trim()
    const nextStep = String(data.get('nextStep') || '').trim()
    if (!name || !objective || !nextStep) return
    const project: Project = { id: uid(), code: `B–${(projects.length + 1).toString().padStart(2, '0')}`, name, objective, nextStep, color: '#173f43', tasks: [{ id: uid(), title: nextStep, owner: 'Ich', done: false }] }
    onAddProject(project)
    setExpanded(project.id)
    setShowForm(false)
  }

  return (
    <div className="view projects-view">
      <ViewHeader index="01 / ARBEIT" title="Baustellen" description="Jede Baustelle hat ein Ziel, einen Engpass und genau einen nächsten sichtbaren Schritt." action={<button className="primary-button" onClick={() => setShowForm(true)}><Plus size={17} /> Neue Baustelle</button>} />
      <div className="filter-row" aria-label="Verantwortung filtern">{(['Alle', 'Ich', 'Agent'] as const).map((filter) => <button key={filter} className={ownerFilter === filter ? 'active' : ''} onClick={() => setOwnerFilter(filter)}>{filter}<span>{filter === 'Alle' ? projects.flatMap((project) => project.tasks).filter((task) => !task.done).length : projects.flatMap((project) => project.tasks).filter((task) => !task.done && task.owner === filter).length}</span></button>)}</div>
      <div className="project-ledger">
        {projects.map((project) => {
          const isOpen = expanded === project.id
          const tasks = project.tasks.filter((task) => ownerFilter === 'Alle' || task.owner === ownerFilter)
          const done = project.tasks.filter((task) => task.done).length
          return (
            <article className={`project-entry ${isOpen ? 'is-open' : ''}`} key={project.id}>
              <button className="project-summary" onClick={() => setExpanded(isOpen ? null : project.id)} aria-expanded={isOpen}>
                <span className="project-code" style={{ color: project.color }}>{project.code}</span>
                <div><h2>{project.name}</h2><p>{project.objective}</p></div>
                <div className="project-progress"><span>{done}/{project.tasks.length}</span><div><i style={{ width: `${project.tasks.length ? (done / project.tasks.length) * 100 : 0}%` }} /></div></div>
                {isOpen ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
              </button>
              {isOpen && (
                <div className="project-detail">
                  <div className="project-next"><span>NÄCHSTER SCHRITT</span><p>{project.nextStep}</p></div>
                  <div className="task-list">
                    {tasks.map((task) => (
                      <div className={`task-row ${task.done ? 'is-done' : ''}`} key={task.id}>
                        <button className="task-check" onClick={() => onToggle(project.id, task.id)} aria-label={task.done ? `„${task.title}“ wieder öffnen` : `„${task.title}“ erledigen`}>{task.done ? <Check size={16} /> : <Circle size={16} />}</button>
                        <span>{task.title}</span><small>{task.owner}</small>
                        {!task.done && task.owner === 'Ich' && <button className="task-focus" onClick={() => onFocus(project, task)}>Fokus <ArrowUpRight size={14} /></button>}
                      </div>
                    ))}
                    {!tasks.length && <div className="empty-state">Keine Schritte in diesem Filter.</div>}
                  </div>
                  <form className="add-task-form" onSubmit={(event) => { event.preventDefault(); if (!newTask.title.trim()) return; onAddTask(project.id, newTask.title.trim(), newTask.owner); setNewTask({ title: '', owner: 'Ich' }) }}>
                    <Plus size={16} /><input value={newTask.title} onChange={(event) => setNewTask({ ...newTask, title: event.target.value })} placeholder="Konkreten Schritt hinzufügen …" aria-label={`Neuer Schritt für ${project.name}`} required />
                    <select value={newTask.owner} onChange={(event) => setNewTask({ ...newTask, owner: event.target.value as 'Ich' | 'Agent' })} aria-label="Verantwortlich"><option>Ich</option><option>Agent</option></select>
                    <button type="submit">Hinzufügen</button>
                  </form>
                </div>
              )}
            </article>
          )
        })}
      </div>
      {showForm && <Modal title="Neue Baustelle" onClose={() => setShowForm(false)}><form className="stack-form" onSubmit={submitProject}><label>Name<input name="name" autoFocus required placeholder="Z. B. SANTO LABS" /></label><label>Messbares Ziel<textarea name="objective" required placeholder="Welches Ergebnis zählt?" /></label><label>Nächster physischer Schritt<input name="nextStep" required placeholder="Was ist in unter 45 Minuten machbar?" /></label><button className="primary-button" type="submit">Baustelle anlegen <ArrowRight size={16} /></button></form></Modal>}
    </div>
  )
}

function EnergyView({ entries, onAdd }: { entries: EnergyEntry[]; onAdd: (entry: EnergyEntry) => void }) {
  const [recovery, setRecovery] = useState(7)
  const [drive, setDrive] = useState(7)
  const [note, setNote] = useState('')
  const chartData = useMemo(() => entries.slice(-10).map((entry) => ({ date: formatDate(entry.createdAt), Recovery: entry.recovery, Drive: entry.drive })), [entries])
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    onAdd({ id: uid(), createdAt: new Date().toISOString(), recovery, drive, note: note.trim() })
    setNote('')
  }
  return (
    <div className="view energy-view">
      <ViewHeader index="02 / ZUSTAND" title="Energie, nicht Stimmung." description="Recovery und Drive getrennt erfassen. Der Verlauf zeigt Muster — er ersetzt keine medizinische Diagnose." />
      <section className="energy-layout">
        <form className="energy-checkin" onSubmit={submit}>
          <span className="section-index">CHECK-IN · 20 SEKUNDEN</span><h2>Wie ist dein aktueller Zustand?</h2>
          <EnergySlider label="Recovery" hint="Körperlich erholt, Schlaf, Grundspannung" value={recovery} onChange={setRecovery} />
          <EnergySlider label="Drive" hint="Antrieb und verfügbare kognitive Energie" value={drive} onChange={setDrive} />
          <label>Kontext <span>optional</span><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Was erklärt den Wert?" /></label>
          <button className="primary-button full-width" type="submit">Check-in speichern <ArrowRight size={17} /></button>
        </form>
        <div className="energy-chart-panel">
          <div className="section-heading"><div><span className="section-index">VERLAUF</span><h2>Recovery × Drive</h2></div><div className="chart-legend"><span className="recovery">Recovery</span><span className="drive">Drive</span></div></div>
          {chartData.length ? <div className="energy-chart" aria-label="Linienchart für Recovery und Drive"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 12, right: 12, left: -24, bottom: 0 }}><CartesianGrid vertical={false} stroke="rgba(16,40,44,.13)" /><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#416166', fontSize: 12 }} /><YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tickLine={false} axisLine={false} tick={{ fill: '#416166', fontSize: 12 }} /><Tooltip contentStyle={{ background: '#10282c', border: 0, color: '#edf5f4', borderRadius: 2 }} /><Line type="monotone" dataKey="Recovery" stroke="#366579" strokeWidth={2} dot={{ r: 3, fill: '#366579' }} activeDot={{ r: 5 }} /><Line type="monotone" dataKey="Drive" stroke="#946f28" strokeWidth={2} dot={{ r: 3, fill: '#946f28' }} activeDot={{ r: 5 }} /></LineChart></ResponsiveContainer></div> : <div className="empty-state large">Nach deinem ersten Check-in entsteht hier der Verlauf.</div>}
          <div className="energy-reading"><span>AKTUELLE LESART</span><p>{!entries.length ? 'Noch keine Daten. Kein Befund ohne Beleg.' : (entries.at(-1)?.drive ?? 0) >= 7 && (entries.at(-1)?.recovery ?? 0) <= 5 ? 'Hoher Drive bei tiefer Recovery: kurze, klar begrenzte Blöcke statt Marathon.' : (entries.at(-1)?.recovery ?? 0) >= 7 && (entries.at(-1)?.drive ?? 0) >= 7 ? 'Gute Basis für die schwierigste Aufgabe — nicht für zusätzliche Baustellen.' : 'Reize reduzieren und den nächsten Schritt kleiner schneiden.'}</p></div>
        </div>
      </section>
    </div>
  )
}

function EnergySlider({ label, hint, value, onChange }: { label: string; hint: string; value: number; onChange: (value: number) => void }) {
  return <label className="energy-slider"><span><strong>{label}</strong><b>{value}<i>/10</i></b></span><small>{hint}</small><input type="range" min="1" max="10" value={value} onChange={(event) => onChange(Number(event.target.value))} /><div><span>1 · tief</span><span>10 · hoch</span></div></label>
}

function PredictionsView({ predictions, brier, onAdd, onResolve }: { predictions: Prediction[]; brier: number | null; onAdd: (prediction: Prediction) => void; onResolve: (id: string, outcome: 0 | 1) => void }) {
  const [showForm, setShowForm] = useState(false)
  const [probability, setProbability] = useState(70)
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const statement = String(data.get('statement') || '').trim()
    const dueDate = String(data.get('dueDate') || '')
    if (!statement || !dueDate) return
    onAdd({ id: uid(), statement, probability, dueDate, outcome: null, createdAt: new Date().toISOString() })
    setShowForm(false)
  }
  const sorted = [...predictions].sort((a, b) => (a.outcome === null ? -1 : 1) - (b.outcome === null ? -1 : 1) || a.dueDate.localeCompare(b.dueDate))
  return (
    <div className="view predictions-view">
      <ViewHeader index="03 / KALIBRIERUNG" title="Prognosen" description="Wahrscheinlichkeit vor dem Ergebnis fixieren. Auflösen. Aus dem Fehler kalibrieren." action={<button className="primary-button" onClick={() => setShowForm(true)}><Plus size={17} /> Neue Prognose</button>} />
      <section className="brier-band"><div><span>BRIER SCORE</span><strong>{brier === null ? '—' : brier.toFixed(3)}</strong></div><p>0.000 ist perfekt, 0.250 entspricht grob dauerhaftem „50/50“. Erst mit mehreren aufgelösten Prognosen wird der Wert aussagekräftig.</p><div className="calibration-stats"><span><b>{predictions.filter((item) => item.outcome === null).length}</b> offen</span><span><b>{predictions.filter((item) => item.outcome !== null).length}</b> aufgelöst</span></div></section>
      <div className="prediction-ledger">
        {sorted.map((prediction) => <article className="prediction-row" key={prediction.id}><div className="probability">{prediction.probability}<span>%</span></div><div className="prediction-copy"><p>{prediction.statement}</p><small>fällig {formatDate(prediction.dueDate, true)}{prediction.sample ? ' · Beispiel' : ''}</small></div>{prediction.outcome === null ? <div className="resolve-actions"><span>Auflösen:</span><button onClick={() => onResolve(prediction.id, 1)}>Eingetroffen</button><button onClick={() => onResolve(prediction.id, 0)}>Nicht</button></div> : <span className={`outcome ${prediction.outcome === 1 ? 'yes' : 'no'}`}>{prediction.outcome === 1 ? 'EINGETROFFEN' : 'NICHT EINGETROFFEN'}</span>}</article>)}
        {!predictions.length && <div className="empty-state large">Noch keine Prognose. Formuliere eine überprüfbare Aussage mit Datum.</div>}
      </div>
      {showForm && <Modal title="Prognose fixieren" onClose={() => setShowForm(false)}><form className="stack-form" onSubmit={submit}><label>Überprüfbare Aussage<textarea name="statement" autoFocus required placeholder="Was wird bis wann messbar wahr oder falsch?" /></label><label>Fällig am<input name="dueDate" type="date" required min={new Date().toISOString().slice(0, 10)} /></label><label className="probability-input">Meine Wahrscheinlichkeit <strong>{probability}%</strong><input type="range" min="5" max="95" step="5" value={probability} onChange={(event) => setProbability(Number(event.target.value))} /></label><button className="primary-button" type="submit">Unveränderbar fixieren <ArrowRight size={16} /></button></form></Modal>}
    </div>
  )
}

function HistoryView({ state }: { state: ReturnType<typeof useDashboard>['state'] }) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('Alle')
  const episodes = [...state.episodes].filter((episode) => (kind === 'Alle' || episode.kind === kind) && `${episode.text} ${projectName(state, episode.projectId)}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <div className="view history-view">
      <ViewHeader index="04 / EVIDENZ" title="Verlauf" description="Nur bestätigte Einträge. Mit Quelle, Zeitpunkt und Baustelle — keine nachträglich erfundene Realität." />
      <div className="history-tools"><label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Verlauf durchsuchen …" /></label><div className="filter-row compact">{['Alle', 'Notiz', 'Arbeit', 'Entscheidung', 'Körper'].map((filter) => <button key={filter} className={kind === filter ? 'active' : ''} onClick={() => setKind(filter)}>{filter}</button>)}</div></div>
      <div className="history-list">
        {episodes.map((episode) => <article key={episode.id}><div className="history-date"><strong>{formatDate(episode.createdAt)}</strong><span>{formatTime(episode.createdAt)}</span></div><span className="stream-dot" /><div className="history-copy"><span className="kind-label">{episode.kind}{episode.sample ? ' · BEISPIEL' : ''}</span><p>{episode.text}</p><small>{projectName(state, episode.projectId)}</small></div><div className="history-energy"><span>ENERGIE</span><strong>{episode.energy}/10</strong></div></article>)}
        {!episodes.length && <div className="empty-state large">Kein Eintrag passt zu dieser Suche.</div>}
      </div>
    </div>
  )
}

function ViewHeader({ index, title, description, action }: { index: string; title: string; description: string; action?: React.ReactNode }) {
  return <section className="view-header"><div><span className="section-index">{index}</span><h1>{title}</h1><p>{description}</p></div>{action}</section>
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="generic-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="section-heading"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Dialog schliessen"><X size={19} /></button></div>{children}</section></div>
}

export default App
