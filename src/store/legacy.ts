import { dateKey, today, type DateKey } from '@/lib/dates'
import { newId } from '@/lib/text'
import type { AppState, Task } from './types'

type Reader = Pick<Storage, 'getItem' | 'key' | 'length'>
type Row = Record<string, unknown>

const CUP_ML = 250
const STATUS = { todo: 'todo', inProgress: 'doing', review: 'doing', done: 'done' } as const
const tags = (value: unknown) => (Array.isArray(value) ? value.filter(tag => typeof tag === 'string' && tag) as string[] : [])
const text = (value: unknown) => (typeof value === 'string' ? value : '')

function read(storage: Reader, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function rows(storage: Reader, key: string): Row[] {
  const value = read(storage, key)
  return Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : []
}

const task = (fields: Partial<Task> & { title: string }): Task => ({
  id: newId(),
  details: '',
  status: 'todo',
  priority: false,
  tag: '',
  sessions: 1,
  day: today(),
  doneOn: null,
  steps: [],
  ...fields,
})

/** Lê os dados das chaves da primeira versão. Elas não são apagadas. */
export function importLegacy(storage: Reader): Partial<AppState> {
  const result: Partial<AppState> = {}

  const legacyDone: DateKey = dateKey(new Date(0))
  const quick = rows(storage, 'quick-search-items')
  const tasks = [
    ...rows(storage, 'todos').map(todo =>
      task({ title: text(todo.text), ...(todo.completed ? { status: 'done', doneOn: legacyDone } : {}) })),
    ...rows(storage, 'kanban-tasks').map(card => {
      const status = STATUS[card.column as keyof typeof STATUS] ?? 'todo'
      const due = text(card.dueDate).slice(0, 10)
      return task({
        title: text(card.title),
        details: text(card.description),
        status,
        priority: card.priority === 'high',
        day: due > today() ? due : today(),
        doneOn: status === 'done' ? legacyDone : null,
      })
    }),
    ...quick.filter(item => item.type === 'task').map(item =>
      task({
        title: text(item.title),
        details: text(item.content),
        priority: item.priority === 'high',
        tag: tags(item.tags)[0] ?? '',
        ...(item.completed ? { status: 'done', doneOn: legacyDone } : {}),
      })),
  ].filter(item => item.title.trim())
  if (tasks.length) result.tasks = tasks

  const notes = [
    ...rows(storage, 'notepad-notes').map(note => ({ title: text(note.title), body: text(note.content), at: text(note.updatedAt) })),
    ...quick.filter(item => item.type !== 'task').map(item => ({
      title: text(item.title), at: text(item.updated),
      body: [text(item.content), tags(item.tags).map(tag => `#${tag}`).join(' ')].filter(Boolean).join('\n\n'),
    })),
  ].map(note => ({ id: newId(), title: note.title, body: note.body, updatedAt: Date.parse(note.at) || Date.now() }))
  if (notes.length) result.notes = notes

  const snippets = rows(storage, 'codeSnippets').map(snippet => ({
    id: newId(),
    title: text(snippet.title),
    description: text(snippet.description),
    language: text(snippet.language) || 'javascript',
    code: text(snippet.code),
  }))
  if (snippets.length) result.snippets = snippets

  const deploy = rows(storage, 'deployChecklist').map(item => ({ id: newId(), text: text(item.text), done: !!item.completed }))
  if (deploy.length) result.checklists = [{ id: newId(), name: 'Deploy', items: deploy }]

  const videos = rows(storage, 'saved-youtube-videos').map(video => text(video.id)).filter(id => /^[\w-]{11}$/.test(id))
  if (videos.length) result.videos = videos

  const articles = rows(storage, 'saved-tech-news')
    .map(article => ({ id: String(article.id), title: text(article.title), url: text(article.url) }))
    .filter(article => /^https?:/.test(article.url))
  if (articles.length) result.articles = articles

  const sessions: Record<DateKey, number> = {}
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i) ?? ''
    const day = key.match(/^pomodoroStats_(\d{4}-\d{2}-\d{2})$/)?.[1]
    const count = day && Number((read(storage, key) as Row | null)?.sessions)
    if (day && count) sessions[day] = count
  }
  if (Object.keys(sessions).length) result.sessions = sessions

  const water = read(storage, 'water-reminder-data') as Row | null
  if (Number(water?.goal) > 0) {
    const cups = Math.round(Number(water?.consumed) / CUP_ML)
    const isToday = water?.lastUpdateDate === new Date().toDateString()
    result.water = { cupMl: CUP_ML, goal: Math.round(Number(water?.goal) / CUP_ML) || 1, cups: isToday && cups > 0 ? { [today()]: cups } : {} }
  }

  const settings = read(storage, 'pomodoroSettings') as Row | null
  if (Number(settings?.pomodoro) > 0) result.focusMinutes = Number(settings?.pomodoro)
  if (Number(settings?.shortBreak) > 0) result.breakMinutes = Number(settings?.shortBreak)

  return result
}
