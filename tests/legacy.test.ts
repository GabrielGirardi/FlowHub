import { beforeEach, expect, it } from 'vitest'
import { today } from '@/lib/dates'
import { importLegacy } from '@/store/legacy'

beforeEach(() => localStorage.clear())
const save = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))

it('traz os dados da primeira versão', () => {
  save('todos', [{ id: '1', text: 'Pagar a luz', completed: false }, { id: '2', text: 'Feita', completed: true }])
  save('kanban-tasks', [{ id: 'k', title: 'Revisar', description: 'com calma', priority: 'high', column: 'review', createdAt: '', dueDate: '2999-01-02' }])
  save('notepad-notes', [{ id: 'n', title: 'Ideia', content: 'texto', updatedAt: '2026-01-01T00:00:00Z' }])
  save('quick-search-items', [{ id: 'q', title: 'Link', content: 'https://a.b', type: 'link', tags: ['ref'] }, { id: 'r', title: 'Tarefa rápida', content: '', type: 'task', tags: ['casa'] }])
  save('water-reminder-data', { consumed: 750, goal: 2000, lastUpdateDate: new Date().toDateString() })
  save('codeSnippets', [{ id: 's', title: 'Oi', description: '', code: 'x', language: 'python' }])
  save('deployChecklist', [{ id: 'd', text: 'Testar', completed: true }])
  save('pomodoroStats_2026-02-03', { sessions: 4 })
  save('pomodoroSettings', { pomodoro: 40, shortBreak: 8 })
  save('saved-youtube-videos', [{ id: 'dQw4w9WgXcQ' }])
  save('saved-tech-news', [{ id: 9, title: 'Notícia', url: 'https://x.y' }, { id: 10, title: 'Ruim', url: 'javascript:alert(1)' }])

  const data = importLegacy(localStorage)
  expect(data.tasks?.map(task => [task.title, task.status])).toEqual([['Pagar a luz', 'todo'], ['Feita', 'done'], ['Revisar', 'doing'], ['Tarefa rápida', 'todo']])
  expect(data.tasks?.[2]).toMatchObject({ details: 'com calma', priority: true, day: '2999-01-02' })
  expect(data.tasks?.[0].day).toBe(today())
  expect(data.notes?.map(note => note.title)).toEqual(['Ideia', 'Link'])
  expect(data.notes?.[1].body).toBe('https://a.b\n\n#ref')
  expect(data.tasks?.[3].tag).toBe('casa')
  expect(data.water).toEqual({ cupMl: 250, goal: 8, cups: { [today()]: 3 } })
  expect(data.snippets?.[0].language).toBe('python')
  expect(data.checklists?.[0].items[0]).toMatchObject({ text: 'Testar', done: true })
  expect(data).toMatchObject({ sessions: { '2026-02-03': 4 }, focusMinutes: 40, breakMinutes: 8, videos: ['dQw4w9WgXcQ'] })
  expect(data.articles?.map(article => article.title)).toEqual(['Notícia'])
})

it('ignora dados corrompidos e não apaga as chaves antigas', () => {
  localStorage.setItem('todos', '{quebrado')
  save('kanban-tasks', { nao: 'lista' })
  expect(importLegacy(localStorage)).toEqual({})
  expect(localStorage.getItem('todos')).toBe('{quebrado')
})
