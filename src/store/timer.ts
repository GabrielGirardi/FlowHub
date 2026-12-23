import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import i18n from '@/i18n'
import { chime, wakeAudio } from '@/audio'
import { dateKey, dayOffset } from '@/lib/dates'
import { applyStatus } from './tasks'
import { getState, pullFromStorage, update } from './store'
import type { AppState, TimerPhase } from './types'

type TimerState = Pick<AppState, 'timer' | 'focusMinutes' | 'breakMinutes'>

export const phaseSeconds = (state: TimerState) =>
  (state.timer.phase === 'focus' ? state.focusMinutes : state.breakMinutes) * 60

export function secondsLeft(state: TimerState, now = Date.now()) {
  const { timer } = state
  if (timer.status === 'running') return Math.min(phaseSeconds(state), Math.max(0, (timer.endsAt - now) / 1000))
  return timer.status === 'paused' ? timer.left : phaseSeconds(state)
}

export function formatClock(seconds: number) {
  const total = Math.ceil(seconds)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export function startTimer() {
  wakeAudio()
  update(draft => {
    draft.timer = { phase: draft.timer.phase, status: 'running', endsAt: Date.now() + secondsLeft(draft) * 1000 }
  })
}

export function pauseTimer() {
  update(draft => {
    draft.timer = { phase: draft.timer.phase, status: 'paused', left: secondsLeft(draft) }
  })
}

export function resetTimer(phase: TimerPhase = getState().timer.phase) {
  update(draft => {
    draft.timer = { phase, status: 'idle' }
  })
}

export function setRhythm(focusMinutes: number, breakMinutes: number) {
  update(draft => {
    draft.focusMinutes = focusMinutes
    draft.breakMinutes = breakMinutes
    const { timer } = draft
    if (timer.status === 'running') timer.endsAt = Math.min(timer.endsAt, Date.now() + phaseSeconds(draft) * 1000)
    if (timer.status === 'paused') timer.left = Math.min(timer.left, phaseSeconds(draft))
  })
}

export function focusOn(taskId: string) {
  wakeAudio()
  update(draft => {
    const task = draft.tasks.find(item => item.id === taskId)
    if (!task) return
    applyStatus(task, 'doing')
    draft.focusTaskId = taskId
    draft.timer = { phase: 'focus', status: 'running', endsAt: Date.now() + draft.focusMinutes * 60_000 }
  })
}

function announce(message: string) {
  toast.success(message)
  chime()
  navigator.vibrate?.([40, 60, 40])
  if (getState().notify && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('FlowHub', { body: message, icon: '/logo.svg' })
    } catch {
      // O Chrome no Android só aceita notificações por service worker.
    }
  }
}

/** Encerra a fase quando o tempo acaba, inclusive se a página estava fechada. */
export function settleTimer(now = Date.now()) {
  const isOver = () => {
    const { timer } = getState()
    return timer.status === 'running' && timer.endsAt <= now ? timer : null
  }
  if (!isOver()) return
  pullFromStorage()
  const timer = isOver()
  if (!timer) return
  const wasFocus = timer.phase === 'focus'
  update(draft => {
    if (wasFocus) {
      const day = dateKey(new Date(timer.endsAt))
      draft.sessions[day] = (draft.sessions[day] ?? 0) + 1
    }
    draft.timer = { phase: wasFocus ? 'break' : 'focus', status: 'idle' }
  })
  announce(i18n.t(wasFocus ? 'Sessão completa. Olhe a sua paisagem.' : 'Pausa encerrada. Pronto para outra?'))
}

/** Hora atual, atualizada enquanto o timer corre. */
export function useNow(active: boolean, everyMs = 250) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), everyMs)
    return () => clearInterval(id)
  }, [active, everyMs])
  return now
}

export const sessionsOn = (state: Pick<AppState, 'sessions'>, offset = 0) => state.sessions[dayOffset(offset)] ?? 0

export const weekSessions = (state: Pick<AppState, 'sessions'>) =>
  Array.from({ length: 7 }, (_, i) => sessionsOn(state, -i)).reduce((sum, count) => sum + count, 0)

/** Dias seguidos com foco. Uma folga a cada sete dias não quebra a sequência. */
export function focusStreak(state: Pick<AppState, 'sessions'>) {
  let days = 0
  let sinceRest = 7
  for (let i = sessionsOn(state) ? 0 : 1; ; i++) {
    if (sessionsOn(state, -i)) {
      days++
      sinceRest++
    } else if (days && sinceRest >= 6 && sessionsOn(state, -i - 1)) {
      sinceRest = 0
    } else {
      return days
    }
  }
}
