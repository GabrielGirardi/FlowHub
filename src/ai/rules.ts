import i18n from '@/i18n'
import { parseDateKey, dayOffset } from '@/lib/dates'
import { listItems, summarize } from '@/lib/text'
import { focusTask, openToday, planDay } from '@/store/tasks'
import { sessionsOn, weekSessions } from '@/store/timer'
import type { AppState, ChatMessage } from '@/store/types'
import { splitIntoSteps } from './steps'

export type Reply = Pick<ChatMessage, 'text' | 'actions'>
type Rule = (state: AppState) => Reply | Promise<Reply>

const numbered = (items: string[]) => items.map((item, i) => `${i + 1}. ${item}`).join('\n')

const RULES = {
  plan: state => {
    const plan = planDay(state.tasks).slice(0, 5)
    if (!plan.length) return { text: i18n.t('Não há tarefas para hoje. Conte uma coisa que faria o dia valer e eu ajudo a dividir.') }
    const minutes = plan.reduce((sum, task) => sum + task.sessions, 0) * state.focusMinutes
    return {
      text: i18n.t('Eu faria nesta ordem:\n\n{{list}}\n\nSão {{minutes}} minutos de foco. Prioridades vêm primeiro, depois o que já começou, depois o mais curto.', {
        list: numbered(plan.map(task => `${task.title} (${task.sessions * state.focusMinutes} min)`)), minutes,
      }),
      actions: [{ kind: 'reorder' }, { kind: 'startFirst' }],
    }
  },
  split: async state => {
    const task = focusTask(state)
    if (!task) return { text: i18n.t('Crie uma tarefa primeiro e eu divido em passos.') }
    const steps = await splitIntoSteps(task)
    return {
      text: i18n.t('Para “{{task}}”:\n\n{{list}}', { task: task.title, list: numbered(steps) }),
      actions: [{ kind: 'addSteps', taskId: task.id, steps }],
    }
  },
  note: state => {
    const note = [...state.notes].sort((a, b) => b.updatedAt - a.updatedAt)[0]
    if (!note) return { text: i18n.t('Você ainda não tem notas.') }
    const count = listItems(note.body).length
    return {
      text: [note.title, summarize(note.body), count && i18n.t('Itens para fazer: {{count}}', { count })].filter(Boolean).join('\n\n'),
      actions: count ? [{ kind: 'noteToTasks', noteId: note.id }] : undefined,
    }
  },
  week: state => {
    const total = weekSessions(state)
    if (!total) return { text: i18n.t('Ainda não há sessões nesta semana. Que tal uma de {{minutes}} minutos?', { minutes: state.focusMinutes }) }
    const best = [0, 1, 2, 3, 4, 5, 6].reduce((top, i) => (sessionsOn(state, -i) > sessionsOn(state, -top) ? i : top), 0)
    return {
      text: i18n.t('Sessões em sete dias: {{total}}. Seu melhor dia foi {{day}}, com {{best}}.', {
        total, best: sessionsOn(state, -best),
        day: parseDateKey(dayOffset(-best)).toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'pt-BR', { weekday: 'long' }),
      }),
    }
  },
} satisfies Record<string, Rule>

export type RuleId = keyof typeof RULES
export const runRule = (id: RuleId, state: AppState) => Promise.resolve(RULES[id](state))

/** Só reconhece pedidos inequívocos; o resto vai para o modelo. */
const INTENTS: [RuleId, RegExp][] = [
  ['week', /(como foi|resumo d).*semana|how was my week/i],
  ['note', /resum.*nota|summari[sz]e.*note/i],
  ['split', /(divid|quebr).*(tarefa|passo)|split.*(task|step)/i],
  ['plan', /(planej|organiz|prioriz).*(dia|tarefas)|por onde (eu )?come[cç]|plan my day/i],
]
export const matchRule = (question: string) => INTENTS.find(([, pattern]) => pattern.test(question))?.[0] ?? null

export function withContext(question: string, state: AppState) {
  const tasks = openToday(state.tasks)
  if (!tasks.length) return question
  return `${question}\n\n${i18n.t('Contexto, minhas tarefas de hoje:')}\n${tasks.map(task => `- ${task.title}`).join('\n')}`
}
