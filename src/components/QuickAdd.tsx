import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import { today } from '@/lib/dates'
import { msg } from '@/lib/i18nMark'
import { addTask } from '@/store/tasks'

export function QuickAdd() {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  return (
    <div>
      <form
        className="flex gap-2.5"
        onSubmit={event => {
          event.preventDefault()
          const task = addTask(text)
          if (!task) return
          setText('')
          if (task.day > today()) toast(t('Guardada para amanhã'))
        }}
      >
        <input className="field" value={text} onChange={event => setText(event.target.value)} aria-label={t('Nova tarefa')} placeholder={t('Nova tarefa')} enterKeyHint="done" autoComplete="off" />
        <button className="btn primary" aria-label={t('Adicionar')}><Plus /></button>
      </form>
      <p className="mt-2.5 text-[.9rem] text-muted">
        <Trans i18nKey={msg('Escreva <b>!</b> para prioridade, <b>#tema</b>, <b>amanhã</b> ou <b>2x</b> para duas sessões.')} components={{ b: <b /> }} />
      </p>
    </div>
  )
}
