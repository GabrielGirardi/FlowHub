import type { DateKey } from '@/lib/dates'
import type { Harmony } from '@/lib/colors'
import type { ToolId } from '@/tools'
import type { ProfileId, StruggleId } from '@/profiles'
import type { ThemeId } from '@/scene/themes'

/** Contagem por dia. */
export type DayCounts = Record<DateKey, number>

export type TaskStatus = 'todo' | 'doing' | 'done'

export interface Step {
  id: string
  text: string
  done: boolean
}

export interface Task {
  id: string
  title: string
  details: string
  status: TaskStatus
  priority: boolean
  tag: string
  /** Estimativa em sessões de foco. */
  sessions: number
  day: DateKey
  doneOn: DateKey | null
  steps: Step[]
  sample?: boolean
}

export interface Note {
  id: string
  title: string
  body: string
  updatedAt: number
}

export type TimerPhase = 'focus' | 'break'

export type Timer = { phase: TimerPhase } & (
  | { status: 'idle' }
  | { status: 'running'; endsAt: number }
  | { status: 'paused'; left: number }
)

export interface Checklist {
  id: string
  name: string
  items: Step[]
}

export interface Snippet {
  id: string
  title: string
  description: string
  language: string
  code: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
  due: DateKey
  /** Dias até a próxima revisão. */
  interval: number
}

export interface Article {
  id: string
  title: string
  url: string
}

export interface ChatMessage {
  id: string
  from: 'me' | 'assistant'
  text: string
  /** O que os botões da resposta fazem. */
  actions?: ChatAction[]
  /** Pergunta com contexto, para abrir em uma IA externa. */
  handoff?: string
}

export type ChatAction =
  | { kind: 'reorder' }
  | { kind: 'startFirst' }
  | { kind: 'addSteps'; taskId: string; steps: string[] }
  | { kind: 'noteToTasks'; noteId: string }

export type Language = 'pt' | 'en'

export interface AppState {
  version: 2
  onboarded: boolean
  language: Language
  name: string
  profiles: ProfileId[]
  struggle: StruggleId | null
  theme: ThemeId
  accent: string | null
  textSize: number
  menu: ToolId[]
  tasks: Task[]
  focusTaskId: string | null
  notes: Note[]
  /** Sessões de foco concluídas por dia. */
  sessions: DayCounts
  focusMinutes: number
  breakMinutes: number
  timer: Timer
  notify: boolean
  water: { goal: number; cupMl: number; cups: DayCounts }
  checklists: Checklist[]
  snippets: Snippet[]
  cards: Flashcard[]
  palette: { base: string; harmony: Harmony; text: string; background: string }
  typeScale: { base: number; ratio: number; sample: string }
  draft: string
  json: string
  chat: ChatMessage[]
  aiModel: string | null
  videos: string[]
  articles: Article[]
  money: { amount: string; from: string; to: string }
}
