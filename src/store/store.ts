import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import i18n from '@/i18n'
import { today } from '@/lib/dates'
import { defaultState } from './defaults'
import { importLegacy } from './legacy'
import { repair } from './repair'
import type { AppState } from './types'
import { revert } from './undo'

export const STORAGE_KEY = 'flowhub-v2'

function parse(raw: string | null): AppState | null {
  if (!raw) return null
  try {
    const saved = JSON.parse(raw)
    return saved?.version === 2 ? repair(saved) : null
  } catch {
    return null
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const saved = parse(raw)
    if (saved) return saved
    if (raw) localStorage.setItem(`${STORAGE_KEY}-ilegivel`, raw)
    return { ...defaultState(), ...importLegacy(localStorage) }
  } catch {
    return defaultState()
  }
}

let state = load()
let warned = false
const listeners = new Set<() => void>()

function publish(next: AppState) {
  state = next
  listeners.forEach(listener => listener())
}

window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY) return
  const next = parse(event.newValue)
  if (next) publish(next)
})

export const getState = () => state

/** Traz o que outra aba gravou e que ainda não chegou por evento. */
export function pullFromStorage() {
  try {
    const saved = parse(localStorage.getItem(STORAGE_KEY))
    if (saved) publish(saved)
  } catch {
    // Sem armazenamento, vale o estado em memória.
  }
}

export function update(recipe: (draft: AppState) => void) {
  const draft = structuredClone(state)
  recipe(draft)
  publish(draft)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
  } catch {
    if (!warned) toast.error(i18n.t('O navegador não deixou salvar. O que você fizer agora se perde ao fechar.'))
    warned = true
  }
}

/** Altera e oferece desfazer. */
export function updateWithUndo(message: string, recipe: (draft: AppState) => void) {
  const before = state
  update(recipe)
  const after = state
  toast(message, {
    action: { label: i18n.t('Desfazer'), onClick: () => update(draft => revert(draft, structuredClone(before), after)) },
  })
}

export function downloadData() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
  link.download = `flowhub-${today()}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}

/** O modelo de IA fica de fora: ele está no aparelho, não na cópia. */
export function restoreBackup(raw: string) {
  const backup = parse(raw)
  if (!backup || !Array.isArray(JSON.parse(raw).tasks)) return false
  updateWithUndo(i18n.t('Cópia restaurada'), draft => void Object.assign(draft, backup, { aiModel: draft.aiModel }))
  return true
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useApp = () => useSyncExternalStore(subscribe, getState)
