import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Command } from 'cmdk'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Globe, ListTodo, NotebookPen, Plus, SlidersHorizontal, Sparkles, Sun, type LucideIcon } from 'lucide-react'
import { askUrl, EXTERNAL_AI, openTab } from '@/lib/askLinks'
import { useApp } from '@/store/store'
import { addTask } from '@/store/tasks'
import { TOOL_IDS, toolOf } from '@/tools'
import { useTaskEditor } from './taskEditorContext'

interface Entry {
  id: string
  icon: LucideIcon
  label: string
  hint?: string
  run: () => void
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { tasks, notes, menu } = useApp()
  const openEditor = useTaskEditor()
  const [query, setQuery] = useState('')
  const text = query.trim()
  const matches = (value: string) => normalize(value).includes(normalize(text))

  const close = () => {
    setQuery('')
    onClose()
  }

  const entries: Entry[] = [
    { id: 'today', icon: Sun, label: t('Hoje'), run: () => navigate('/') },
    ...TOOL_IDS.map(id => ({
      id, icon: toolOf(id).icon, label: t(toolOf(id).name), run: () => navigate(`/${id}`),
      hint: menu.includes(id) ? undefined : t('fora do menu'),
      search: `${t(toolOf(id).name)} ${t(toolOf(id).hint)}`,
    })),
    { id: 'customize', icon: SlidersHorizontal, label: t('Personalizar'), run: () => navigate('/personalizar') },
  ].filter(entry => matches('search' in entry ? (entry.search as string) : entry.label))

  if (text) {
    entries.push(
      ...tasks.filter(task => matches(task.title)).slice(0, 5)
        .map(task => ({ id: `task-${task.id}`, icon: ListTodo, label: task.title, hint: t('tarefa'), run: () => openEditor(task.id) })),
      ...notes.filter(note => matches(note.title + note.body)).slice(0, 5)
        .map(note => ({ id: `note-${note.id}`, icon: NotebookPen, label: note.title || t('Sem título'), hint: t('nota'), run: () => navigate(`/notas?nota=${note.id}`) })),
      { id: 'create', icon: Plus, label: t('Criar tarefa: {{text}}', { text }), run: () => void (addTask(text) && toast.success(t('Tarefa criada'))) },
      ...EXTERNAL_AI.map(({ name, url }) => ({ id: `ask-${name}`, icon: Sparkles, label: t('Perguntar: {{name}}', { name }), hint: t('nova aba'), run: () => void openTab(askUrl(url, text)) })),
      { id: 'web', icon: Globe, label: t('Buscar no Google'), hint: t('nova aba'), run: () => void openTab(askUrl('https://www.google.com/search?q=', text)) },
    )
  }

  return (
    <Command.Dialog
      open={open} onOpenChange={next => !next && close()} shouldFilter={false} label={t('Buscar')}
      overlayClassName="fixed inset-0 z-40 bg-black/50 animate-[fade_.15s]"
      contentClassName="fixed inset-x-3 top-3 z-50 mx-auto max-w-[620px] overflow-hidden rounded-3xl bg-bg text-ink outline-none animate-[pop_.2s_ease-out] min-[761px]:top-[11vh]"
    >
      <Dialog.Title className="sr-only">{t('Buscar')}</Dialog.Title>
      <Dialog.Description className="sr-only">{t('Buscar, criar tarefa ou perguntar a uma IA')}</Dialog.Description>
      <Command.Input value={query} onValueChange={setQuery} placeholder={t('Buscar, criar tarefa ou perguntar a uma IA')} className="h-16 w-full border-b-[1.5px] border-line bg-transparent px-5 text-[max(1rem,16px)] outline-none placeholder:text-muted" />
      <Command.List className="max-h-[56dvh] overflow-y-auto overscroll-contain p-2">
        {entries.map(({ id, icon: Icon, label, hint, run }) => (
          <Command.Item
            key={id} value={id} onSelect={() => { close(); run() }}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 data-[selected=true]:bg-soft"
          >
            <Icon className="size-5 flex-none" /><span className="truncate">{label}</span>
            {hint && <small className="ml-auto flex-none text-[.84rem] text-muted">{hint}</small>}
          </Command.Item>
        ))}
      </Command.List>
    </Command.Dialog>
  )
}
