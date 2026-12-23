import { isModel } from '@/ai/models'
import { HARMONIES } from '@/lib/colors'
import { today } from '@/lib/dates'
import { newId } from '@/lib/text'
import { PROFILE_IDS, STRUGGLE_IDS } from '@/profiles'
import { THEME_IDS } from '@/scene/themes'
import { TOOL_IDS } from '@/tools'
import { defaultState } from './defaults'
import type { AppState, ChatAction, DayCounts, Step, Task, TaskStatus, Timer } from './types'

type Row = Record<string, unknown>

const row = (value: unknown): Row => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Row) : {})
const rows = (value: unknown) => (Array.isArray(value) ? value.filter(item => item && typeof item === 'object').map(row) : [])
const text = (value: unknown, fallback = '') => (typeof value === 'string' ? value : fallback)
const id = (value: unknown) => text(value) || newId()
const number = (value: unknown, min: number, max: number, fallback: number) =>
  (typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback)
const oneOf = <T extends string, F>(options: readonly T[], value: unknown, fallback: F) => (options.includes(value as T) ? (value as T) : fallback)
const someOf = <T extends string>(options: readonly T[], value: unknown) =>
  (Array.isArray(value) ? [...new Set(value)].filter((item): item is T => options.includes(item)) : [])
const isDay = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
const day = (value: unknown) => (isDay(value) ? value : today())
const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)
const hex = (value: unknown, fallback: string) => (isHex(value) ? value : fallback)

const STATUSES: TaskStatus[] = ['todo', 'doing', 'done']
const step = (item: Row): Step => ({ id: id(item.id), text: text(item.text), done: item.done === true })

function task(item: Row): Task {
  const status = oneOf(STATUSES, item.status, 'todo')
  return {
    id: id(item.id),
    title: text(item.title),
    details: text(item.details),
    status,
    priority: item.priority === true,
    tag: text(item.tag),
    sessions: Math.round(number(item.sessions, 1, 9, 1)),
    day: day(item.day),
    doneOn: status === 'done' ? day(item.doneOn) : null,
    steps: rows(item.steps).map(step),
    ...(item.sample === true ? { sample: true } : {}),
  }
}

function timer(value: unknown): Timer {
  const saved = row(value)
  const phase = oneOf(['focus', 'break'], saved.phase, 'focus')
  if (saved.status === 'running' && Number.isFinite(saved.endsAt)) return { phase, status: 'running', endsAt: saved.endsAt as number }
  if (saved.status === 'paused' && Number.isFinite(saved.left)) return { phase, status: 'paused', left: saved.left as number }
  return { phase, status: 'idle' }
}

const counts = (value: unknown): DayCounts =>
  Object.fromEntries(Object.entries(row(value)).filter(([key, count]) => isDay(key) && Number.isInteger(count) && (count as number) >= 0)) as DayCounts

function action(item: Row): ChatAction[] {
  if (item.kind === 'reorder' || item.kind === 'startFirst') return [{ kind: item.kind }]
  if (item.kind === 'noteToTasks') return [{ kind: item.kind, noteId: text(item.noteId) }]
  if (item.kind !== 'addSteps' || !Array.isArray(item.steps)) return []
  return [{ kind: item.kind, taskId: text(item.taskId), steps: item.steps.filter(entry => typeof entry === 'string') }]
}

/** Converte um JSON qualquer em um estado válido, trocando o que não serve pelo padrão. */
export function repair(value: unknown): AppState {
  const base = defaultState()
  const saved = row(value)
  const [water, palette, typeScale, money] = [row(saved.water), row(saved.palette), row(saved.typeScale), row(saved.money)]
  return {
    version: 2,
    onboarded: saved.onboarded === true,
    language: oneOf(['pt', 'en'], saved.language, base.language),
    name: text(saved.name),
    profiles: someOf(PROFILE_IDS, saved.profiles),
    struggle: oneOf(STRUGGLE_IDS, saved.struggle, null),
    theme: oneOf(THEME_IDS, saved.theme, base.theme),
    accent: isHex(saved.accent) ? saved.accent : null,
    textSize: number(saved.textSize, 12, 24, base.textSize),
    menu: someOf(TOOL_IDS, saved.menu),
    tasks: rows(saved.tasks).map(task),
    focusTaskId: text(saved.focusTaskId) || null,
    notes: rows(saved.notes).map(item => ({ id: id(item.id), title: text(item.title), body: text(item.body), updatedAt: number(item.updatedAt, 0, 8.64e15, Date.now()) })),
    sessions: counts(saved.sessions),
    focusMinutes: number(saved.focusMinutes, 1, 180, base.focusMinutes),
    breakMinutes: number(saved.breakMinutes, 1, 60, base.breakMinutes),
    timer: timer(saved.timer),
    notify: saved.notify === true,
    water: {
      goal: Math.round(number(water.goal, 1, 30, base.water.goal)),
      cupMl: number(water.cupMl, 50, 2000, base.water.cupMl),
      cups: counts(water.cups),
    },
    checklists: rows(saved.checklists).map(list => ({ id: id(list.id), name: text(list.name), items: rows(list.items).map(step) })),
    snippets: rows(saved.snippets).map(item => ({ id: id(item.id), title: text(item.title), description: text(item.description), language: text(item.language, 'javascript'), code: text(item.code) })),
    cards: rows(saved.cards).map(card => ({ id: id(card.id), front: text(card.front), back: text(card.back), due: day(card.due), interval: number(card.interval, 0, 36500, 0) })),
    palette: {
      base: hex(palette.base, base.palette.base),
      harmony: oneOf(HARMONIES, palette.harmony, base.palette.harmony),
      text: hex(palette.text, base.palette.text),
      background: hex(palette.background, base.palette.background),
    },
    typeScale: { base: number(typeScale.base, 8, 40, base.typeScale.base), ratio: number(typeScale.ratio, 1, 2, base.typeScale.ratio), sample: text(typeScale.sample, base.typeScale.sample) },
    draft: text(saved.draft),
    json: text(saved.json),
    chat: rows(saved.chat).map(message => ({
      id: id(message.id),
      from: oneOf(['me', 'assistant'], message.from, 'assistant'),
      text: text(message.text),
      ...(Array.isArray(message.actions) ? { actions: rows(message.actions).flatMap(action) } : {}),
      ...(text(message.handoff) ? { handoff: text(message.handoff) } : {}),
    })),
    aiModel: typeof saved.aiModel === 'string' && isModel(saved.aiModel) ? saved.aiModel : null,
    videos: Array.isArray(saved.videos) ? saved.videos.filter(video => typeof video === 'string' && /^[\w-]{11}$/.test(video)) : [],
    articles: rows(saved.articles).map(item => ({ id: id(item.id), title: text(item.title), url: text(item.url) })).filter(item => /^https?:/.test(item.url)),
    money: { amount: text(money.amount, base.money.amount), from: text(money.from, base.money.from), to: text(money.to, base.money.to) },
  }
}
