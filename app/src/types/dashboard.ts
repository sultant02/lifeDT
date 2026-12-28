export type ViewId = 'heute' | 'baustellen' | 'energie' | 'prognosen' | 'verlauf'
export type Owner = 'Ich' | 'Agent'
export type EpisodeKind = 'Notiz' | 'Arbeit' | 'Entscheidung' | 'Körper'

export interface Task {
  id: string
  title: string
  owner: Owner
  done: boolean
}

export interface Project {
  id: string
  code: string
  name: string
  objective: string
  color: string
  nextStep: string
  tasks: Task[]
}

export interface Episode {
  id: string
  text: string
  kind: EpisodeKind
  projectId: string
  energy: number
  createdAt: string
  sample?: boolean
}

export interface EnergyEntry {
  id: string
  createdAt: string
  recovery: number
  drive: number
  note: string
  sample?: boolean
}

export interface Prediction {
  id: string
  statement: string
  probability: number
  dueDate: string
  outcome: 0 | 1 | null
  createdAt: string
  sample?: boolean
}

export interface DashboardState {
  projects: Project[]
  episodes: Episode[]
  energy: EnergyEntry[]
  predictions: Prediction[]
}

export interface CaptureDraft {
  text: string
  kind: EpisodeKind
  projectId: string
  energy: number
}
