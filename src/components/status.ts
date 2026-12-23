import { msg } from '@/lib/i18nMark'
import type { TaskStatus } from '@/store/types'

export const STATUS_NAMES: Record<TaskStatus, string> = {
  todo: msg('A fazer'),
  doing: msg('Em andamento'),
  done: msg('Feito'),
}
