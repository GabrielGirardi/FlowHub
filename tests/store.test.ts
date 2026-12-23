import { beforeEach, expect, it, vi } from 'vitest'
import { toast } from 'sonner'
import { defaultState } from '@/store/defaults'
import { repair } from '@/store/repair'
import { getState, restoreBackup, update } from '@/store/store'
import { addSteps, addTask, createTask, removeTask, toggleTask } from '@/store/tasks'
import { setRhythm } from '@/store/timer'

vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }))

/** Toca no Desfazer do aviso mais recente, ou de um anterior. */
function undo(ago = 1) {
  const [, options] = vi.mocked(toast).mock.calls.at(-ago) as unknown as [string, { action: { onClick: () => void } }]
  options.action.onClick()
}
const titles = () => getState().tasks.map(task => task.title)

beforeEach(() => update(draft => Object.assign(draft, defaultState(), { tasks: ['a', 'b', 'c'].map(id => createTask(id, { id })) })))

it('desfazer preserva o que veio depois', () => {
  toggleTask('a')
  addTask('nova')
  update(draft => { draft.tasks.find(task => task.id === 'a')!.details = 'editado depois' })
  undo()
  expect(titles()).toEqual(['nova', 'a', 'b', 'c'])
  expect(getState().tasks[1]).toMatchObject({ status: 'todo', doneOn: null, details: 'editado depois' })
})

it('desfazer um aviso antigo não mexe no mais novo', () => {
  removeTask('b')
  toggleTask('c')
  undo(2)
  expect(titles()).toEqual(['a', 'b', 'c'])
  expect(getState().tasks[2].status).toBe('done')
})

it('sugerir passos mantém os passos que já existem', () => {
  addSteps('a', ['meu passo'])
  addSteps('a', ['meu passo', 'outro'])
  expect(getState().tasks[0].steps.map(step => step.text)).toEqual(['meu passo', 'outro'])
})

it('recusa cópia sem tarefas e conserta a que veio com partes ruins', () => {
  expect(restoreBackup('{"version":2,"tasks":null}')).toBe(false)
  expect(restoreBackup('nada')).toBe(false)
  expect(titles()).toEqual(['a', 'b', 'c'])
  expect(restoreBackup(JSON.stringify({ version: 2, onboarded: true, menu: ['naoexiste', 'foco'], tasks: [{ title: 'só título' }, null], accent: 'red;x', timer: { status: 'running' } }))).toBe(true)
  expect(getState()).toMatchObject({ menu: ['foco'], accent: null, timer: { status: 'idle' }, tasks: [{ title: 'só título', steps: [], status: 'todo' }] })
  undo()
  expect(titles()).toEqual(['a', 'b', 'c'])
})

it('um estado válido passa pelo conserto sem mudar', () => {
  expect(repair(JSON.parse(JSON.stringify(getState())))).toEqual(getState())
})

it('trocar o ritmo não zera a pausa nem trava o relógio', () => {
  update(draft => { draft.timer = { phase: 'focus', status: 'paused', left: 300 } })
  setRhythm(25, 5)
  expect(getState().timer).toMatchObject({ status: 'paused', left: 300 })
  update(draft => { draft.timer = { phase: 'focus', status: 'running', endsAt: Date.now() + 45 * 60_000 } })
  setRhythm(15, 3)
  const { timer } = getState()
  expect(timer.status === 'running' && timer.endsAt - Date.now()).toBeLessThanOrEqual(15 * 60_000)
})
