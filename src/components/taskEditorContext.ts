import { createContext, useContext } from 'react'

export const TaskEditorContext = createContext<(taskId: string) => void>(() => {})
export const useTaskEditor = () => useContext(TaskEditorContext)
