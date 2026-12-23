import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { copyText } from '@/lib/clipboard'
import { randomColor } from '@/lib/colors'
import { today } from '@/lib/dates'
import type { ProfileId } from '@/profiles'
import { update, useApp } from '@/store/store'
import { Swatches } from './Swatches'

function SnippetWidget() {
  const { t } = useTranslation()
  const snippet = useApp().snippets[0]
  if (!snippet) return <><h2>{t('Snippets')}</h2><p className="text-muted">{t('Guarde o código que você repete e copie daqui.')}</p><Link to="/snippets" className="btn small justify-self-start">{t('Criar snippet')}</Link></>
  return <><h2>{snippet.title}</h2><pre className="max-h-44"><code>{snippet.code}</code></pre><button type="button" className="btn small justify-self-start" onClick={() => copyText(snippet.code)}>{t('Copiar')}</button></>
}

function PaletteWidget() {
  const { t } = useTranslation()
  return (
    <>
      <h2>{t('Sua paleta')}</h2>
      <Swatches className="h-28" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn small" onClick={() => update(draft => { draft.palette.base = randomColor() })}>{t('Sortear outra')}</button>
        <Link to="/cores" className="btn small">{t('Abrir cores')}</Link>
      </div>
    </>
  )
}

function StudyWidget() {
  const { t } = useTranslation()
  const due = useApp().cards.filter(card => card.due <= today()).length
  return (
    <>
      <h2>{due ? (due === 1 ? t('1 card para revisar') : t('{{n}} cards para revisar', { n: due })) : t('Revisão em dia')}</h2>
      <Link to="/flashcards" className="btn small justify-self-start">{due ? t('Revisar') : t('Criar cards')}</Link>
    </>
  )
}

function DraftWidget() {
  const { t } = useTranslation()
  const { draft: text } = useApp()
  return (
    <>
      <h2>{t('Rascunho rápido')}</h2>
      <textarea className="field" rows={4} value={text} aria-label={t('Rascunho')} placeholder={t('Escreva uma legenda ou ideia')} onChange={event => update(draft => { draft.draft = event.target.value })} />
      <p className="text-[.92rem] text-muted">{t('{{n}} caracteres.', { n: text.length })} <Link to="/contador" className="underline">{t('Ver limites das redes')}</Link></p>
    </>
  )
}

function BoardWidget() {
  const { t } = useTranslation()
  const { tasks } = useApp()
  const count = (status: string) => tasks.filter(task => task.status === status).length
  return (
    <>
      <h2>{t('Quadro')}</h2>
      <p><b className="big-number text-4xl">{count('doing')}</b> {t('em andamento, {{todo}} a fazer', { todo: count('todo') })}</p>
      <Link to="/tarefas?ver=quadro" className="btn small justify-self-start">{t('Abrir quadro')}</Link>
    </>
  )
}

const WIDGETS = { dev: SnippetWidget, design: PaletteWidget, study: StudyWidget, content: DraftWidget, business: BoardWidget }

export function ProfileWidget({ profile }: { profile: Exclude<ProfileId, 'personal'> }) {
  const Widget = WIDGETS[profile]
  return <section className="grid gap-3"><Widget /></section>
}
