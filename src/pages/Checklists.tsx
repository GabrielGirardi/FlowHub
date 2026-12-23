import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, RotateCcw, Trash2, X } from 'lucide-react'
import { Check } from '@/components/Check'
import { PageHead } from '@/components/PageHead'
import { newId } from '@/lib/text'
import { update, updateWithUndo, useApp } from '@/store/store'
import type { Checklist } from '@/store/types'

function ChecklistCard({ list }: { list: Checklist }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const done = list.items.filter(item => item.done).length
  const edit = (recipe: (draft: Checklist) => void) => update(draft => recipe(draft.checklists.find(other => other.id === list.id)!))
  return (
    <motion.section layout="position" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="panel grid content-start gap-2">
      <div className="flex items-center justify-between gap-3"><h2 className="wrap-anywhere">{list.name}</h2><b>{done}/{list.items.length}</b></div>
      <div className="meter"><i style={{ width: `${list.items.length ? (done / list.items.length) * 100 : 0}%` }} /></div>
      <ul>
        {list.items.map(item => (
          <li key={item.id} className="group flex items-center">
            <Check checked={item.done} label={item.text} onToggle={() => edit(draft => { const target = draft.items.find(other => other.id === item.id)!; target.done = !target.done })} />
            <span className={`flex-1 wrap-anywhere transition-colors ${item.done ? 'text-muted line-through' : ''}`}>{item.text}</span>
            <button type="button" className="icon-btn" aria-label={t('Apagar {{item}}', { item: item.text })} onClick={() => edit(draft => { draft.items = draft.items.filter(other => other.id !== item.id) })}><X /></button>
          </li>
        ))}
      </ul>
      <form className="flex gap-2" onSubmit={event => {
        event.preventDefault()
        if (!text.trim()) return
        edit(draft => { draft.items.push({ id: newId(), text: text.trim(), done: false }) })
        setText('')
      }}>
        <input className="field" value={text} onChange={event => setText(event.target.value)} placeholder={t('Novo item')} aria-label={t('Novo item')} />
        <button className="btn" aria-label={t('Adicionar item')}><Plus /></button>
      </form>
      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" className="btn small" disabled={!done} onClick={() => updateWithUndo(t('Checklist zerada'), draft => draft.checklists.find(other => other.id === list.id)!.items.forEach(item => { item.done = false }))}><RotateCcw />{t('Zerar')}</button>
        <button type="button" className="btn small" onClick={() => updateWithUndo(t('Checklist apagada'), draft => { draft.checklists = draft.checklists.filter(other => other.id !== list.id) })}><Trash2 />{t('Apagar')}</button>
      </div>
    </motion.section>
  )
}

export default function Checklists() {
  const { t } = useTranslation()
  const { checklists } = useApp()
  const [name, setName] = useState('')
  return (
    <div className="page">
      <PageHead title={t('Checklists')} hint={t('Marque, use e zere para a próxima.')} />
      <form className="mb-6 flex max-w-[460px] gap-2" onSubmit={event => {
        event.preventDefault()
        if (!name.trim()) return
        update(draft => { draft.checklists.unshift({ id: newId(), name: name.trim(), items: [] }) })
        setName('')
      }}>
        <input className="field" value={name} onChange={event => setName(event.target.value)} placeholder={t('Nome da nova checklist')} aria-label={t('Nome da nova checklist')} />
        <button className="btn primary">{t('Criar')}</button>
      </form>
      <div className="grid items-start gap-4 min-[620px]:grid-cols-2 min-[1200px]:grid-cols-3">
        <AnimatePresence initial={false}>{checklists.map(list => <ChecklistCard key={list.id} list={list} />)}</AnimatePresence>
      </div>
    </div>
  )
}
