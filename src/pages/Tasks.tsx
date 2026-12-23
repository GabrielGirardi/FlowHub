import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Board } from '@/components/Board'
import { PageHead } from '@/components/PageHead'
import { QuickAdd } from '@/components/QuickAdd'
import { TaskList } from '@/components/TaskList'
import { useTouch } from '@/lib/hooks'
import { today } from '@/lib/dates'
import { useApp } from '@/store/store'
import { doneToday, later, openToday } from '@/store/tasks'

export default function Tasks() {
  const { t } = useTranslation()
  const { tasks } = useApp()
  const touch = useTouch()
  const [params, setParams] = useSearchParams()
  const board = params.get('ver') === 'quadro'
  const now = [...openToday(tasks), ...doneToday(tasks)]
  const next = later(tasks)
  const past = tasks.filter(task => task.status === 'done' && task.doneOn !== today())

  return (
    <div className="page">
      <PageHead title={t('Tarefas')}>
        <button type="button" className="chip" aria-pressed={!board} onClick={() => setParams({}, { replace: true })}>{t('Lista')}</button>
        <button type="button" className="chip" aria-pressed={board} onClick={() => setParams({ ver: 'quadro' }, { replace: true })}>{t('Quadro')}</button>
      </PageHead>
      <div className="mb-7"><QuickAdd /></div>
      {board ? <Board /> : (
        <div className="grid gap-8">
          <section>
            <h2>{t('Hoje')}</h2>
            {now.length ? <TaskList tasks={now} /> : <p className="py-3.5 text-muted">{t('Nada para hoje.')}</p>}
            {touch && now.length > 0 && <p className="mt-3 text-[.9rem] text-muted">{t('Deslize para a direita para concluir e para a esquerda para adiar.')}</p>}
          </section>
          {next.length > 0 && <section><h2>{t('Depois')}</h2><TaskList tasks={next} /></section>}
          {past.length > 0 && <details><summary className="min-h-11 font-semibold">{t('Feitas antes ({{n}})', { n: past.length })}</summary><TaskList tasks={past} /></details>}
        </div>
      )}
    </div>
  )
}
