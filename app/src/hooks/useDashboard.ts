import { useEffect, useState } from 'react'
import { initialState } from '@/data/initial'
import type { DashboardState } from '@/types/dashboard'

const STORAGE_KEY = 'lifedt.dashboard.v2'

function loadState(): DashboardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as DashboardState
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.episodes) || !Array.isArray(parsed.energy) || !Array.isArray(parsed.predictions)) {
      return initialState
    }
    return parsed
  } catch {
    return initialState
  }
}

export function useDashboard() {
  const [state, setState] = useState<DashboardState>(loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `lifeDT-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const importData = async (file: File) => {
    const parsed = JSON.parse(await file.text()) as DashboardState
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.episodes) || !Array.isArray(parsed.energy) || !Array.isArray(parsed.predictions)) {
      throw new Error('Die Datei enthält kein gültiges lifeDT-Backup.')
    }
    setState(parsed)
  }

  const clearSamples = () => {
    setState((current) => ({
      ...current,
      episodes: current.episodes.filter((item) => !item.sample),
      energy: current.energy.filter((item) => !item.sample),
      predictions: current.predictions.filter((item) => !item.sample),
    }))
  }

  return { state, setState, exportData, importData, clearSamples }
}
