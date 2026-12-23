import { dayOffset, today } from '@/lib/dates'
import i18n from '@/i18n'
import { newId } from '@/lib/text'
import { getState, update, updateWithUndo } from './store'
import type { AppState, Task, TaskStatus } from './types'

export function createTask(title: string, fields: Partial<Task> = {}): Task {
  return {
    id: newId(), title, details: '', status: 'todo', priority: false, tag: '', sessions: 1,
    day: today(), doneOn: null, steps: [], ...fields,
  }
}

/** Entende `!`, `#tema`, `2x` e `amanhã` dentro do texto digitado. */
export function parseTask(input: string): Task | null {
  const fields: Partial<Task> = {}
  const title = input
    .replace(/(^|\s)#([\p{L}\d_-]+)/u, (_, gap, tag) => ((fields.tag = tag), gap))
    .replace(/(^|\s)(amanh[ãa]|tomorrow)(?=\s|$)/i, (_, gap) => ((fields.day = dayOffset(1)), gap))
    .replace(/(^|\s)([1-9])x(?=\s|$)/i, (_, gap, count) => ((fields.sessions = Number(count)), gap))
    .replace(/(^|\s)!(?=\s|$)/, (_, gap) => ((fields.priority = true), gap))
    .replace(/\s+/g, ' ')
    .trim()
  return title ? createTask(title, fields) : null
}

export function addTask(input: string) {
  const task = parseTask(input)
  if (task) update(draft => void draft.tasks.unshift(task))
  return task
}

export const isOpen = (task: Task) => task.status !== 'done'
export const openToday = (tasks: Task[]) => tasks.filter(task => isOpen(task) && task.day <= today())
export const doneToday = (tasks: Task[]) => tasks.filter(task => task.doneOn === today())
export const later = (tasks: Task[]) => tasks.filter(task => isOpen(task) && task.day > today())

/** Prioridade primeiro, depois o que já começou, depois o mais curto. */
export const planDay = (tasks: Task[]) =>
  openToday(tasks).sort((a, b) =>
    Number(b.priority) - Number(a.priority)
    || Number(b.status === 'doing') - Number(a.status === 'doing')
    || a.sessions - b.sessions)

export const focusTask = (state: AppState) =>
  state.tasks.find(task => task.id === state.focusTaskId && isOpen(task)) ?? openToday(state.tasks)[0]

export function applyStatus(task: Task, status: TaskStatus) {
  task.status = status
  task.doneOn = status === 'done' ? task.doneOn ?? today() : null
  if (status !== 'done' && task.day < today()) task.day = today()
}

export function editTask(id: string, recipe: (task: Task) => void) {
  update(draft => {
    const task = draft.tasks.find(item => item.id === id)
    if (task) recipe(task)
  })
}

export function toggleTask(id: string) {
  const task = getState().tasks.find(item => item.id === id)
  if (!task) return
  const status = task.status === 'done' ? 'todo' : 'done'
  if (status === 'done') navigator.vibrate?.(12)
  updateWithUndo(i18n.t(status === 'done' ? 'Tarefa feita' : 'Tarefa reaberta'), draft => {
    applyStatus(draft.tasks.find(item => item.id === id)!, status)
  })
}

export const postponeTask = (id: string) =>
  updateWithUndo(i18n.t('Ficou para amanhã'), draft => {
    const task = draft.tasks.find(item => item.id === id)!
    task.day = dayOffset(1)
    task.status = 'todo'
  })

export const removeTask = (id: string) =>
  updateWithUndo(i18n.t('Tarefa apagada'), draft => {
    draft.tasks = draft.tasks.filter(task => task.id !== id)
  })

/** Acrescenta os passos que a tarefa ainda não tem. */
export const addSteps = (id: string, texts: string[]) =>
  editTask(id, task => {
    task.steps.push(...toSteps(texts.filter(text => !task.steps.some(step => step.text === text))))
    delete task.sample
  })

export const toSteps = (texts: string[]) => texts.map(text => ({ id: newId(), text, done: false }))
