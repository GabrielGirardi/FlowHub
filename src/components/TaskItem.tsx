import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { CalendarClock, Check as CheckIcon, Play } from 'lucide-react'
import { today } from '@/lib/dates'
import { useTouch } from '@/lib/hooks'
import { editTask, isOpen, postponeTask, toggleTask } from '@/store/tasks'
import { focusOn } from '@/store/timer'
import type { Task } from '@/store/types'
import { Check } from './Check'
import { useTaskEditor } from './taskEditorContext'

const SWIPE = 84

/** No toque, deslizar para a direita conclui e para a esquerda adia. */
export const TaskItem = forwardRef<HTMLLIElement, { task: Task }>(({ task }, ref) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const touch = useTouch()
  const openEditor = useTaskEditor()
  const x = useMotionValue(0)
  const doneOpacity = useTransform(x, [20, SWIPE], [0, 1])
  const laterOpacity = useTransform(x, [-SWIPE, -20], [1, 0])
  const open = isOpen(task)
  const canPostpone = open && task.day <= today()

  return (
    <motion.li
      ref={ref} layout="position" className="relative overflow-hidden border-b border-line"
      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22 }}
    >
      {touch && open && (
        <div aria-hidden="true" className="absolute inset-0 flex items-stretch justify-between font-semibold">
          <motion.span style={{ opacity: doneOpacity }} className="flex w-1/2 items-center gap-2 bg-accent pl-4 text-accent-ink"><CheckIcon />{t('Feita')}</motion.span>
          {canPostpone && <motion.span style={{ opacity: laterOpacity }} className="ml-auto flex w-1/2 items-center justify-end gap-2 bg-side pr-4 text-side-ink">{t('Amanhã')}<CalendarClock /></motion.span>}
        </div>
      )}
      <motion.div
        className="relative flex items-start gap-1 bg-bg py-1.5" style={{ x }}
        drag={touch && open ? 'x' : false} dragDirectionLock dragSnapToOrigin
        dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: canPostpone ? 0.7 : 0, right: 0.7 }}
        onDragEnd={() => {
          if (x.get() > SWIPE) toggleTask(task.id)
          else if (x.get() < -SWIPE && canPostpone) postponeTask(task.id)
        }}
      >
        <Check checked={!open} strong={task.priority} label={t('Concluir {{task}}', { task: task.title })} onToggle={() => toggleTask(task.id)} />
        <div className="min-w-0 flex-1 py-[9px]">
          <button type="button" onClick={() => openEditor(task.id)} className="block w-full text-left wrap-anywhere">
            <span className={`transition-colors ${open ? '' : 'text-muted line-through'}`}>{task.title}</span>
            {(task.priority || task.tag || task.sessions > 1 || task.sample) && (
              <span className="mt-1 flex flex-wrap gap-1.5">
                {task.priority && <span className="tag">{t('Prioridade')}</span>}
                {task.tag && <span className="tag">{task.tag}</span>}
                {task.sessions > 1 && <span className="tag">{t('{{n}} sessões', { n: task.sessions })}</span>}
                {task.sample && <span className="tag">{t('Sugestão')}</span>}
              </span>
            )}
          </button>
          {open && task.steps.length > 0 && (
            <ul className="mt-1">
              {task.steps.map(step => (
                <li key={step.id} className="flex items-center">
                  <span className="-ml-3 scale-[.82]"><Check checked={step.done} label={step.text} onToggle={() => editTask(task.id, draft => {
                    const target = draft.steps.find(item => item.id === step.id)
                    if (target) target.done = !target.done
                  })} /></span>
                  <span className={`text-[.95rem] text-muted ${step.done ? 'line-through' : ''}`}>{step.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {open && (
          <button type="button" className="icon-btn" title={t('Focar nesta')} aria-label={t('Focar em {{task}}', { task: task.title })} onClick={() => { focusOn(task.id); navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><Play /></button>
        )}
      </motion.div>
    </motion.li>
  )
})
