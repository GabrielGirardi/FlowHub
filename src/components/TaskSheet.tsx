import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Sparkles, Trash2, X } from 'lucide-react'
import { useEngine } from '@/ai/engine'
import { canSplit, splitIntoSteps } from '@/ai/steps'
import { today } from '@/lib/dates'
import { newId } from '@/lib/text'
import { addSteps, applyStatus, editTask, removeTask } from '@/store/tasks'
import type { Task, TaskStatus } from '@/store/types'
import { Sheet } from './Sheet'
import { STATUS_NAMES } from './status'

export function TaskSheet({ task, open, onClose }: { task: Task; open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const [step, setStep] = useState('')
  const [splitting, setSplitting] = useState(false)
  const smart = canSplit(useEngine())
  const edit = (recipe: (draft: Task) => void) => editTask(task.id, draft => {
    recipe(draft)
    delete draft.sample
  })

  return (
    <Sheet open={open} onClose={onClose} title={t('Editar tarefa')}>
      <div className="grid gap-4">
        <label className="label">{t('Título')}<input className="field" value={task.title} onChange={event => edit(draft => { draft.title = event.target.value })} /></label>
        <label className="label">{t('Detalhes')}<textarea className="field" rows={3} value={task.details} onChange={event => edit(draft => { draft.details = event.target.value })} /></label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(STATUS_NAMES) as TaskStatus[]).map(status => (
            <button key={status} type="button" className="chip" aria-pressed={task.status === status} onClick={() => edit(draft => applyStatus(draft, status))}>{t(STATUS_NAMES[status])}</button>
          ))}
          <button type="button" className="chip" aria-pressed={task.priority} onClick={() => edit(draft => { draft.priority = !draft.priority })}>{t('Prioridade')}</button>
        </div>
        <div className="grid grid-cols-2 gap-3 min-[520px]:grid-cols-3">
          <label className="label">{t('Dia')}<input type="date" className="field" min={today()} value={task.day} onChange={event => event.target.value && edit(draft => { draft.day = event.target.value })} /></label>
          <label className="label">{t('Sessões')}
            <select className="field" value={task.sessions} onChange={event => edit(draft => { draft.sessions = Number(event.target.value) })}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(count => <option key={count}>{count}</option>)}
            </select>
          </label>
          <label className="label max-[519px]:col-span-2">{t('Tema')}<input className="field" value={task.tag} onChange={event => edit(draft => { draft.tag = event.target.value.trim() })} /></label>
        </div>
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3>{t('Passos')}</h3>
            <button type="button" className="btn small" disabled={splitting} onClick={async () => {
              setSplitting(true)
              const steps = await splitIntoSteps(task)
              addSteps(task.id, steps)
              setSplitting(false)
            }}><Sparkles />{splitting ? t('Pensando') : smart ? t('Dividir com IA') : t('Sugerir passos')}</button>
          </div>
          <ul>
            {task.steps.map(item => (
              <li key={item.id} className="flex items-center gap-1 border-b border-line">
                <input
                  className="min-h-11 min-w-0 flex-1 bg-transparent text-[max(1rem,16px)]" aria-label={t('Passo')} value={item.text}
                  onChange={event => edit(draft => { draft.steps.find(other => other.id === item.id)!.text = event.target.value })}
                />
                <button type="button" className="icon-btn" aria-label={t('Apagar passo')} onClick={() => edit(draft => { draft.steps = draft.steps.filter(other => other.id !== item.id) })}><X /></button>
              </li>
            ))}
          </ul>
          <form className="mt-2.5 flex gap-2" onSubmit={event => {
            event.preventDefault()
            if (!step.trim()) return
            edit(draft => { draft.steps.push({ id: newId(), text: step.trim(), done: false }) })
            setStep('')
          }}>
            <input className="field" value={step} onChange={event => setStep(event.target.value)} placeholder={t('Novo passo')} aria-label={t('Novo passo')} />
            <button className="btn" aria-label={t('Adicionar passo')}><Plus /></button>
          </form>
        </div>
        <div className="flex justify-between gap-2 pt-2">
          <button type="button" className="btn" onClick={() => { onClose(); removeTask(task.id) }}><Trash2 />{t('Apagar')}</button>
          <button type="button" className="btn primary" onClick={onClose}>{t('Pronto')}</button>
        </div>
      </div>
    </Sheet>
  )
}
