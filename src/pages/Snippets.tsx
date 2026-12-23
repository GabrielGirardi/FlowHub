import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react'
import { CodeBlock } from '@/components/CodeBlock'
import { PageHead } from '@/components/PageHead'
import { Sheet } from '@/components/Sheet'
import { copyText } from '@/lib/clipboard'
import { newId } from '@/lib/text'
import { update, updateWithUndo, useApp } from '@/store/store'
import type { Snippet } from '@/store/types'

const LANGUAGES = { javascript: 'JavaScript', typescript: 'TypeScript', python: 'Python', css: 'CSS', markup: 'HTML', json: 'JSON', bash: 'Bash', sql: 'SQL', php: 'PHP', java: 'Java', c: 'C', go: 'Go' }
const blank = (): Snippet => ({ id: newId(), title: '', description: '', language: 'javascript', code: '' })

export default function Snippets() {
  const { t } = useTranslation()
  const { snippets } = useApp()
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(blank)
  const [open, setOpen] = useState(false)
  const found = snippets.filter(item => `${item.title} ${item.description} ${item.language} ${item.code}`.toLowerCase().includes(query.toLowerCase()))
  const edit = (snippet: Snippet) => { setForm(snippet); setOpen(true) }

  return (
    <div className="page">
      <PageHead title={t('Snippets')}><button type="button" className="btn primary" onClick={() => edit(blank())}><Plus />{t('Novo snippet')}</button></PageHead>
      {snippets.length > 0 && <input type="search" className="field mb-5" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('Buscar por nome, linguagem ou código')} aria-label={t('Buscar snippets')} />}
      {!found.length && <p className="text-muted">{snippets.length ? t('Nenhum snippet encontrado.') : t('Guarde o código que você repete e copie daqui.')}</p>}
      <div className="grid items-start gap-4 min-[1000px]:grid-cols-2">
        <AnimatePresence initial={false}>
          {found.map(snippet => (
            <motion.article key={snippet.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="panel grid gap-3">
              <div className="flex items-start justify-between gap-3"><h2 className="wrap-anywhere">{snippet.title}</h2><span className="tag">{LANGUAGES[snippet.language as keyof typeof LANGUAGES] ?? snippet.language}</span></div>
              {snippet.description && <p className="text-muted">{snippet.description}</p>}
              <CodeBlock code={snippet.code} language={snippet.language} />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn small" onClick={() => copyText(snippet.code)}><Copy />{t('Copiar')}</button>
                <button type="button" className="btn small" onClick={() => edit(snippet)}><Pencil />{t('Editar')}</button>
                <button type="button" className="btn small" onClick={() => updateWithUndo(t('Snippet apagado'), draft => { draft.snippets = draft.snippets.filter(item => item.id !== snippet.id) })}><Trash2 />{t('Apagar')}</button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('Snippet')}>
        <form className="grid gap-4" onSubmit={event => {
          event.preventDefault()
          update(draft => {
            const at = draft.snippets.findIndex(item => item.id === form.id)
            if (at < 0) draft.snippets.unshift(form)
            else draft.snippets[at] = form
          })
          setOpen(false)
        }}>
          <label className="label">{t('Nome')}<input required className="field" value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
          <label className="label">{t('Descrição')}<input className="field" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
          <label className="label">{t('Linguagem')}<select className="field" value={form.language} onChange={event => setForm({ ...form, language: event.target.value })}>{Object.entries(LANGUAGES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
          <label className="label">{t('Código')}<textarea required spellCheck={false} rows={9} className="field code" value={form.code} onChange={event => setForm({ ...form, code: event.target.value })} /></label>
          <button className="btn primary">{t('Guardar')}</button>
        </form>
      </Sheet>
    </div>
  )
}
