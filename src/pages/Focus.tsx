import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Bell, BellOff, Maximize } from 'lucide-react'
import { motion } from 'framer-motion'
import { FocusScene } from '@/components/FocusScene'
import { Mixer } from '@/components/Mixer'
import { dayOffset, parseDateKey } from '@/lib/dates'
import { msg } from '@/lib/i18nMark'
import { TreeShape } from '@/scene/Scene'
import { update, useApp } from '@/store/store'
import { focusStreak, resetTimer, sessionsOn, setRhythm, weekSessions } from '@/store/timer'
import type { TimerPhase } from '@/store/types'

const RHYTHMS = [[15, 3], [25, 5], [50, 10], [90, 20]]
const PHASES: [TimerPhase, string][] = [['focus', msg('Foco')], ['break', msg('Pausa')]]

const minutes = (value: string, max: number) => Math.max(1, Math.min(max, Math.round(Number(value)) || 1))

export default function Focus() {
  const { t, i18n } = useTranslation()
  const state = useApp()
  const { timer, focusMinutes, breakMinutes, notify } = state
  const week = weekSessions(state)
  const streak = focusStreak(state)

  const toggleNotify = async () => {
    if (notify) return update(draft => { draft.notify = false })
    const granted = 'Notification' in window && (await Notification.requestPermission()) === 'granted'
    if (!granted) return void toast.error(t('O navegador bloqueou os avisos. Libere nas permissões do site.'))
    update(draft => { draft.notify = true })
  }

  return (
    <>
      <FocusScene
        className="h-[clamp(500px,78vh,860px)]"
        top={
          <div className="flex gap-1 rounded-full bg-bg p-1 text-ink">
            {PHASES.map(([phase, name]) => (
              <button key={phase} type="button" aria-pressed={timer.phase === phase} onClick={() => timer.phase !== phase && resetTimer(phase)} className="relative min-h-10 rounded-full px-4.5 font-semibold aria-pressed:text-bg">
                {timer.phase === phase && <motion.span layoutId="phase" className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{t(name)}</span>
              </button>
            ))}
          </div>
        }
        actions={expand => document.fullscreenEnabled && <button type="button" className="btn !bg-bg !text-ink" aria-label={t('Tela cheia')} title={t('Tela cheia')} onClick={expand}><Maximize /></button>}
      />
      <div className="page grid gap-[clamp(28px,4vw,56px)] min-[900px]:grid-cols-2">
        <section className="grid content-start gap-4">
          <h2>{t('Ritmo')}</h2>
          <div className="flex flex-wrap gap-2">
            {RHYTHMS.map(([focus, rest]) => (
              <button key={focus} type="button" className="chip" aria-pressed={focusMinutes === focus && breakMinutes === rest} aria-label={t('{{focus}} minutos de foco e {{rest}} de pausa', { focus, rest })} onClick={() => setRhythm(focus, rest)}>{focus} / {rest}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="label">{t('Foco (min)')}<input key={`f${focusMinutes}`} className="field" type="number" inputMode="numeric" min={1} max={180} defaultValue={focusMinutes} onBlur={event => setRhythm(minutes(event.target.value, 180), breakMinutes)} /></label>
            <label className="label">{t('Pausa (min)')}<input key={`b${breakMinutes}`} className="field" type="number" inputMode="numeric" min={1} max={60} defaultValue={breakMinutes} onBlur={event => setRhythm(focusMinutes, minutes(event.target.value, 60))} /></label>
          </div>
          <button type="button" className="btn justify-self-start" aria-pressed={notify} onClick={toggleNotify}>{notify ? <><Bell />{t('Avisos ligados')}</> : <><BellOff />{t('Avisar quando terminar')}</>}</button>
          <h2 className="mt-3">{t('Sons')}</h2>
          {state.struggle === 'distraction' && <p className="text-muted">{t('Para não se distrair, experimente a chuva baixinha.')}</p>}
          <Mixer />
        </section>
        <section className="grid content-start gap-4">
          <h2>{t('Seu bosque da semana')}</h2>
          <p className="text-muted">{t('Cada sessão completa planta uma árvore.')} {week === 1 ? t('1 em sete dias.') : t('{{n}} em sete dias.', { n: week })}</p>
          <ol className="grid grid-cols-7 items-end gap-1.5">
            {[6, 5, 4, 3, 2, 1, 0].map(ago => {
              const count = sessionsOn(state, -ago)
              const day = ago ? parseDateKey(dayOffset(-ago)).toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'pt-BR', { weekday: 'short' }).slice(0, 3) : t('hoje')
              return (
                <li key={ago} className="grid justify-items-center gap-1.5 text-[.86rem] text-muted">
                  <div className="flex h-[150px] w-full flex-wrap-reverse content-start justify-center overflow-hidden border-b-3 border-tree" aria-hidden="true">
                    {Array.from({ length: Math.min(count, 9) }, (_, i) => (
                      <motion.svg key={i} viewBox="-17 -47 34 48" className="w-1/2 origin-bottom min-[900px]:w-1/3" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: (6 - ago) * 0.05 + i * 0.06, damping: 13 }}><TreeShape color="var(--tree)" /></motion.svg>
                    ))}
                  </div>
                  {day}<b className="text-ink">{count}</b>
                </li>
              )
            })}
          </ol>
          <p className="text-muted">{streak === 1 ? t('1 dia de foco.') : t('{{n}} dias de foco.', { n: streak })} {t('Uma folga por semana não quebra a sequência.')}</p>
        </section>
      </div>
    </>
  )
}
