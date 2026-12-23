import { beforeEach, describe, expect, it } from 'vitest'
import { dateKey, dayOffset } from '@/lib/dates'
import { getState, restoreBackup, update } from '@/store/store'
import { defaultState } from '@/store/defaults'
import { focusStreak, formatClock, pauseTimer, secondsLeft, settleTimer, startTimer } from '@/store/timer'

const history = (...counts: number[]) => ({ sessions: Object.fromEntries(counts.map((count, ago) => [dayOffset(-ago), count])) })

describe('focusStreak', () => {
  it('conta dias seguidos, com ou sem sessão hoje', () => {
    expect(focusStreak(history(1, 2, 1))).toBe(3)
    expect(focusStreak(history(0, 2, 1))).toBe(2)
    expect(focusStreak(history())).toBe(0)
  })
  it('aceita uma folga por semana, não duas', () => {
    expect(focusStreak(history(1, 1, 0, 1, 1))).toBe(4)
    expect(focusStreak(history(1, 0, 1, 0, 1))).toBe(2)
    expect(focusStreak(history(1, 0, 0, 1))).toBe(1)
  })
})

describe('timer', () => {
  beforeEach(() => update(draft => void Object.assign(draft, defaultState())))

  it('pausa e guarda o que falta', () => {
    startTimer()
    pauseTimer()
    expect(secondsLeft(getState())).toBeCloseTo(25 * 60, 0)
    expect(formatClock(61)).toBe('01:01')
  })

  it('conta a sessão uma vez, no dia em que acabou, e passa para a pausa', () => {
    const endsAt = Date.now() - 3 * 86_400_000
    update(draft => { draft.timer = { phase: 'focus', status: 'running', endsAt } })
    settleTimer()
    settleTimer()
    expect(getState().sessions).toEqual({ [dateKey(new Date(endsAt))]: 1 })
    expect(getState().timer).toEqual({ phase: 'break', status: 'idle' })
  })

  it('não conta de novo quando outra aba já encerrou', () => {
    const endsAt = Date.now() - 1000
    update(draft => { draft.timer = { phase: 'focus', status: 'running', endsAt } })
    localStorage.setItem('flowhub-v2', JSON.stringify({ ...getState(), timer: { phase: 'break', status: 'idle' }, sessions: { [dayOffset(0)]: 1 } }))
    settleTimer()
    expect(getState().sessions).toEqual({ [dayOffset(0)]: 1 })
  })

  it('terminar a pausa não soma sessão', () => {
    update(draft => { draft.timer = { phase: 'break', status: 'running', endsAt: Date.now() - 1 } })
    settleTimer()
    expect(getState().sessions).toEqual({})
  })
})

it('restoreBackup recusa arquivos que não são do FlowHub', () => {
  expect(restoreBackup('{"a":1}')).toBe(false)
  expect(restoreBackup('nada')).toBe(false)
  expect(restoreBackup(JSON.stringify({ ...defaultState(), name: 'Bia' }))).toBe(true)
  expect(getState().name).toBe('Bia')
})
