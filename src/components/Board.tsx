import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LayoutGroup, motion, useDragControls } from 'framer-motion'
import { ArrowLeft, ArrowRight, GripVertical } from 'lucide-react'
import { useTouch } from '@/lib/hooks'
import { useApp } from '@/store/store'
import { applyStatus, editTask } from '@/store/tasks'
import type { Task, TaskStatus } from '@/store/types'
import { useTaskEditor } from './taskEditorContext'
import { STATUS_NAMES } from './status'

const COLUMNS: TaskStatus[] = ['todo', 'doing', 'done']
const move = (id: string, status: TaskStatus) => editTask(id, task => applyStatus(task, status))

interface CardProps {
  task: Task
  columnAt: (x: number, y: number) => TaskStatus | null
  onHover: (status: TaskStatus | null) => void
}

function Card({ task, columnAt, onHover }: CardProps) {
  const { t } = useTranslation()
  const touch = useTouch()
  const controls = useDragControls()
  const openEditor = useTaskEditor()
  const [dragging, setDragging] = useState(false)
  const at = COLUMNS.indexOf(task.status)
  const steps = task.steps.length

  return (
    <motion.li
      layout layoutId={task.id} drag dragSnapToOrigin dragListener={!touch} dragControls={controls} dragMomentum={false}
      onDragStart={() => setDragging(true)}
      onDrag={event => onHover(columnAt((event as PointerEvent).clientX, (event as PointerEvent).clientY))}
      onDragEnd={event => {
        const target = columnAt((event as PointerEvent).clientX, (event as PointerEvent).clientY)
        onHover(null)
        setTimeout(() => setDragging(false))
        if (target && target !== task.status) move(task.id, target)
      }}
      whileDrag={{ scale: 1.04, rotate: 1.5, zIndex: 20, boxShadow: '0 14px 34px rgb(0 0 0 / .22)' }}
      transition={{ type: 'spring', damping: 32, stiffness: 420 }}
      className="relative grid gap-1 rounded-xl bg-bg p-2 pl-3 min-[761px]:cursor-grab"
    >
      <div className="flex items-start gap-1">
        <button type="button" className="min-h-10 min-w-0 flex-1 py-1.5 text-left font-semibold wrap-anywhere" onClick={() => !dragging && openEditor(task.id)}>{task.title}</button>
        {touch && <button type="button" className="icon-btn touch-none" aria-label={t('Arrastar')} onPointerDown={event => controls.start(event)}><GripVertical /></button>}
      </div>
      <div className="flex items-center gap-1.5">
        {task.priority && <span className="tag">{t('Prioridade')}</span>}
        {task.tag && <span className="tag truncate">{task.tag}</span>}
        {steps > 0 && <span className="tag">{task.steps.filter(step => step.done).length}/{steps}</span>}
        <span className="ml-auto flex">
          {at > 0 && <button type="button" className="icon-btn" aria-label={t('Mover para {{status}}', { status: t(STATUS_NAMES[COLUMNS[at - 1]]) })} onClick={() => move(task.id, COLUMNS[at - 1])}><ArrowLeft /></button>}
          {at < 2 && <button type="button" className="icon-btn" aria-label={t('Mover para {{status}}', { status: t(STATUS_NAMES[COLUMNS[at + 1]]) })} onClick={() => move(task.id, COLUMNS[at + 1])}><ArrowRight /></button>}
        </span>
      </div>
    </motion.li>
  )
}

export function Board() {
  const { t } = useTranslation()
  const { tasks } = useApp()
  const [hover, setHover] = useState<TaskStatus | null>(null)
  const columns = useRef<Partial<Record<TaskStatus, HTMLElement | null>>>({})

  const columnAt = (x: number, y: number) => COLUMNS.find(status => {
    const box = columns.current[status]?.getBoundingClientRect()
    return box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
  }) ?? null

  return (
    <LayoutGroup>
      <div className="grid gap-4 min-[761px]:grid-cols-3">
        {COLUMNS.map(status => {
          const list = tasks.filter(task => task.status === status)
          return (
            <section
              key={status} ref={element => { columns.current[status] = element }} aria-label={t(STATUS_NAMES[status])}
              className={`rounded-2xl bg-soft p-3 transition-shadow min-[761px]:min-h-[340px] ${hover === status ? 'shadow-[inset_0_0_0_3px_var(--accent)]' : ''}`}
            >
              <h3 className="px-1 pt-1 pb-3">{t(STATUS_NAMES[status])} <span className="text-muted">{list.length}</span></h3>
              <ul className="grid content-start gap-2">
                {list.map(task => <Card key={task.id} task={task} columnAt={columnAt} onHover={setHover} />)}
              </ul>
              {!list.length && <p className="px-1 pb-2 text-muted">{t('Vazio')}</p>}
            </section>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
