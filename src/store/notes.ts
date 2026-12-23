import { toast } from 'sonner'
import i18n from '@/i18n'
import { listItems } from '@/lib/text'
import { getState, updateWithUndo } from './store'
import { parseTask } from './tasks'
import type { Task } from './types'

export function notesToTasks(noteId: string) {
  const note = getState().notes.find(item => item.id === noteId)
  const tasks = listItems(note?.body ?? '').map(parseTask).filter((task): task is Task => !!task)
  if (!tasks.length) return void toast(i18n.t('Comece as linhas com - para virarem tarefas.'))
  updateWithUndo(i18n.t('Tarefas criadas: {{n}}', { n: tasks.length }), draft => { draft.tasks.push(...tasks) })
}
