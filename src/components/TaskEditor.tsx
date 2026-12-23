import { useState, type ReactNode } from 'react'
import { useApp } from '@/store/store'
import { TaskEditorContext } from './taskEditorContext'
import { TaskSheet } from './TaskSheet'

/** Um editor só para o aplicativo: a tarefa muda de lista ou coluna e ele segue aberto. */
export function TaskEditor({ children }: { children: ReactNode }) {
  const { tasks } = useApp()
  const [editing, setEditing] = useState<{ id: string; open: boolean } | null>(null)
  const task = tasks.find(item => item.id === editing?.id)
  return (
    <TaskEditorContext value={id => setEditing({ id, open: true })}>
      {children}
      {task && <TaskSheet key={task.id} task={task} open={!!editing?.open} onClose={() => setEditing({ id: task.id, open: false })} />}
    </TaskEditorContext>
  )
}
