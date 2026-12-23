import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { splitIntoSteps } from '@/ai/steps'
import { FocusScene } from '@/components/FocusScene'
import { QuickAdd } from '@/components/QuickAdd'
import { Sheet } from '@/components/Sheet'
import { TaskList } from '@/components/TaskList'
import { ProfileWidget } from '@/components/ProfileWidget'
import { WaterCups } from '@/components/WaterCups'
import { dayOffset } from '@/lib/dates'
import { msg } from '@/lib/i18nMark'
import type { ProfileId } from '@/profiles'
import { updateWithUndo, useApp } from '@/store/store'
import { addSteps, doneToday, openToday, planDay } from '@/store/tasks'
import { focusOn, focusStreak, sessionsOn } from '@/store/timer'

function greeting(hour: number) {
  if (hour < 5) return msg('Boa madrugada')
  if (hour < 12) return msg('Bom dia')
  return hour < 18 ? msg('Boa tarde') : msg('Boa noite')
}

const Pill = ({ children }: { children: string }) => <span className="rounded-full bg-bg px-3.5 py-1.5 text-[.9rem] font-semibold text-ink">{children}</span>

function CloseDay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const state = useApp()
  const pending = openToday(state.tasks)
  const done = doneToday(state.tasks).length
  return (
    <Sheet open={open} onClose={onClose} title={t('Fechar o dia')}>
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="panel"><div className="big-number text-5xl">{done}</div>{done === 1 ? t('tarefa feita') : t('tarefas feitas')}</div>
          <div className="panel"><div className="big-number text-5xl">{sessionsOn(state) * state.focusMinutes}</div>{t('minutos de foco')}</div>
        </div>
        {pending.length > 0 ? (
          <>
            <p>{t('Ainda em aberto:')}</p>
            <ul className="grid gap-1.5">{pending.map(task => <li key={task.id} className="wrap-anywhere">{task.title}</li>)}</ul>
          </>
        ) : <p>{t('Nada pendente. Bom descanso.')}</p>}
        <div className="flex flex-wrap gap-2">
          {pending.length > 0 && (
            <button type="button" className="btn primary" onClick={() => {
              onClose()
              updateWithUndo(t('Pronto. Descanse.'), draft => openToday(draft.tasks).forEach(task => {
                task.day = dayOffset(1)
                task.status = 'todo'
              }))
            }}>{t('Levar para amanhã')}</button>
          )}
          <button type="button" className="btn" onClick={onClose}>{pending.length ? t('Deixar como está') : t('Até amanhã')}</button>
        </div>
      </div>
    </Sheet>
  )
}

export default function Today() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const state = useApp()
  const [closing, setClosing] = useState(false)
  const [splitting, setSplitting] = useState(false)
  const open = openToday(state.tasks)
  const done = doneToday(state.tasks)
  const next = planDay(state.tasks)[0]
  const count = sessionsOn(state)
  const streak = focusStreak(state)
  const hello = t(greeting(new Date().getHours()))
  const widgets = state.profiles.filter((id): id is Exclude<ProfileId, 'personal'> => id !== 'personal').slice(0, 2)
  const heading = open.length ? (open.length === 1 ? t('1 tarefa para hoje') : t('{{n}} tarefas para hoje', { n: open.length }))
    : done.length ? t('Tudo feito por hoje') : t('O que importa hoje?')

  return (
    <>
      <FocusScene
        className="h-[clamp(440px,58vh,560px)]"
        top={<h1 className="!text-[1.35rem]">{state.name ? `${hello}, ${state.name}` : hello}</h1>}
        actions={() => <Link to="/foco" className="btn !bg-bg !text-ink">{t('Sons e ritmo')}</Link>}
        bottom={
          <>
            <Pill>{count ? (count === 1 ? t('1 sessão hoje') : t('{{n}} sessões hoje', { n: count })) : t('Nenhuma sessão ainda hoje')}</Pill>
            {streak > 1 && <Pill>{t('{{n}} dias de foco', { n: streak })}</Pill>}
          </>
        }
      />
      <div className="page cols">
        <section className="grid content-start gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2>{heading}</h2>
            <button type="button" className="btn small" onClick={() => setClosing(true)}>{t('Fechar o dia')}</button>
          </div>
          <QuickAdd />
          <TaskList tasks={[...open, ...done]} />
          {[...open, ...done].some(task => task.sample) && (
            <p className="text-[.92rem] text-muted">
              {t('Estas são sugestões para começar.')}{' '}
              <button type="button" className="min-h-8 font-bold text-ink underline" onClick={() => updateWithUndo(t('Sugestões apagadas'), draft => { draft.tasks = draft.tasks.filter(task => !task.sample) })}>{t('Apagar sugestões')}</button>
            </p>
          )}
        </section>
        <aside className="grid content-start gap-7">
          {next && (
            <div className="panel grid gap-3">
              <h2 className="flex items-center gap-2"><Sparkles className="size-5" />{t('Por onde começar')}</h2>
              <p className="wrap-anywhere"><b>{next.title}</b><br />{next.priority ? t('Porque é prioridade.') : next.status === 'doing' ? t('Porque já está em andamento.') : t('Porque é a mais curta.')}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn primary small" onClick={() => { focusOn(next.id); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{t('Focar {{n}} min', { n: state.focusMinutes })}</button>
                {next.steps.length === 0 && (
                  <button type="button" className="btn small" disabled={splitting} onClick={async () => {
                    setSplitting(true)
                    const steps = await splitIntoSteps(next)
                    addSteps(next.id, steps)
                    setSplitting(false)
                  }}>{splitting ? t('Pensando') : t('Dividir em passos')}</button>
                )}
              </div>
            </div>
          )}
          {widgets.map(id => <ProfileWidget key={id} profile={id} />)}
          <section className="grid gap-3">
            <div className="flex items-center justify-between"><h2>{t('Água')}</h2><Link to="/agua" className="text-muted underline">{t('Ajustar')}</Link></div>
            <WaterCups />
          </section>
          {!state.aiModel && state.menu.includes('assistente') && (
            <button type="button" className="text-left text-muted underline" onClick={() => navigate('/assistente')}>{t('Dá para ligar uma IA aberta e gratuita, que roda no seu aparelho.')}</button>
          )}
        </aside>
      </div>
      <CloseDay open={closing} onClose={() => setClosing(false)} />
    </>
  )
}
