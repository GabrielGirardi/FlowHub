import { AnimatePresence } from 'framer-motion'
import type { Task } from '@/store/types'
import { TaskItem } from './TaskItem'

export const TaskList = ({ tasks }: { tasks: Task[] }) => (
  <ul>
    <AnimatePresence initial={false}>
      {tasks.map(task => <TaskItem key={task.id} task={task} />)}
    </AnimatePresence>
  </ul>
)
