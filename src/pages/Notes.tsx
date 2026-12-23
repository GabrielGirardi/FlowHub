import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Copy, ListPlus, Plus, Sparkles, Trash2 } from 'lucide-react'
import { ask, useEngine } from '@/ai/engine'
import { PageHead } from '@/components/PageHead'
import { copyText } from '@/lib/clipboard'
import { useNarrow } from '@/lib/hooks'
import { newId, summarize } from '@/lib/text'
import { update, updateWithUndo, useApp } from '@/store/store'
import { notesToTasks } from '@/store/notes'
import type { Note } from '@/store/types'

function Editor({ note, onBack }: { note: Note; onBack: () => void }) {
  const { t } = useTranslation()
  const smart = useEngine().kind === 'ready'
  const [summary, setSummary] = useState('')
  const edit = (fields: Partial<Note>) => update(draft => {
    Object.assign(draft.notes.find(item => item.id === note.id)!, fields, { updatedAt: Date.now() })
  })
  const summarizeNote = async () => {
    const simple = summarize(note.body)
    if (!smart) return simple ? setSummary(simple) : void toast(t('Escreva um pouco mais para eu resumir.'))
    setSummary(t('Pensando'))
    try {
      await ask([{ role: 'user', content: t('Resuma esta nota em até três frases, no idioma dela:\n\n{{note}}', { note: note.body.slice(0, 6000) }) }], setSummary)
    } catch {
      setSummary(simple)
    }
  }

  return (
    <div className="grid content-start gap-3.5">
      <button type="button" className="btn small justify-self-start min-[900px]:hidden" onClick={onBack}><ArrowLeft />{t('Todas as notas')}</button>
      <input className="field !text-[1.4rem] font-display font-semibold" value={note.title} aria-label={t('Título')} placeholder={t('Título')} onChange={event => edit({ title: event.target.value })} />
      <textarea className="field min-h-[46dvh]" value={note.body} aria-label={t('Texto')} placeholder={t('Escreva. Linhas com - viram tarefas.')} onChange={event => edit({ body: event.target.value })} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn small" onClick={summarizeNote}><Sparkles />{t('Resumir')}</button>
        <button type="button" className="btn small" onClick={() => notesToTasks(note.id)}><ListPlus />{t('Criar tarefas')}</button>
        <button type="button" className="btn small" onClick={() => copyText(note.body)}><Copy />{t('Copiar')}</button>
        <button type="button" className="btn small" onClick={() => { onBack(); updateWithUndo(t('Nota apagada'), draft => { draft.notes = draft.notes.filter(item => item.id !== note.id) }) }}><Trash2 />{t('Apagar')}</button>
      </div>
      <AnimatePresence>{summary && <motion.p className="panel whitespace-pre-wrap" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{summary}</motion.p>}</AnimatePresence>
    </div>
  )
}

export default function Notes() {
  const { t } = useTranslation()
  const { notes } = useApp()
  const narrow = useNarrow()
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  const select = (id: string | null) => setParams(id ? { nota: id } : {}, { replace: !narrow })
  const chosen = notes.find(note => note.id === params.get('nota'))
  const current = chosen ?? (narrow ? undefined : notes[0])
  const found = notes.filter(note => (note.title + note.body).toLowerCase().includes(query.toLowerCase()))

  const create = () => {
    const note: Note = { id: newId(), title: '', body: '', updatedAt: Date.now() }
    update(draft => { draft.notes.unshift(note) })
    select(note.id)
  }

  return (
    <div className="page">
      <PageHead title={t('Notas')}><button type="button" className="btn primary" onClick={create}><Plus />{t('Nova nota')}</button></PageHead>
      {notes.length === 0 ? <p className="text-muted">{t('Nenhuma nota ainda. Crie a primeira e ela se salva sozinha.')}</p> : (
        <div className="cols list">
          <div className={chosen && narrow ? 'hidden' : ''}>
            <input className="field mb-2" type="search" value={query} placeholder={t('Buscar nas notas')} aria-label={t('Buscar nas notas')} onChange={event => setQuery(event.target.value)} />
            <ul>
              <AnimatePresence initial={false}>
                {found.map(note => (
                  <motion.li key={note.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <button type="button" onClick={() => select(note.id)} aria-current={note.id === current?.id || undefined} className="block w-full rounded-xl p-3 text-left hover:bg-soft aria-[current]:bg-soft">
                      <b className="block truncate">{note.title || t('Sem título')}</b><span className="block truncate text-[.9rem] text-muted">{note.body || t('Vazia')}</span>
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
          {current && <Editor key={current.id} note={current} onBack={() => select(null)} />}
        </div>
      )}
    </div>
  )
}
