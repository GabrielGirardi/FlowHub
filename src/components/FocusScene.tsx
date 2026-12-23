import { useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Scene } from '@/scene/Scene'
import { useApp } from '@/store/store'
import { focusTask } from '@/store/tasks'
import { formatClock, pauseTimer, phaseSeconds, resetTimer, secondsLeft, startTimer, useNow, weekSessions } from '@/store/timer'

interface FocusSceneProps {
  className: string
  top: ReactNode
  actions: (expand: () => void) => ReactNode
  bottom?: ReactNode
}

/** A paisagem com o relógio por cima; o sol acompanha o tempo da fase. */
export function FocusScene({ className, top, actions, bottom }: FocusSceneProps) {
  const { t } = useTranslation()
  const state = useApp()
  const { timer } = state
  const running = timer.status === 'running'
  const left = secondsLeft(state, useNow(running))
  const task = focusTask(state)
  const frame = useRef<HTMLDivElement>(null)
  const expand = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void frame.current?.requestFullscreen?.().catch(() => {})
  }
  const caption = timer.phase === 'break'
    ? t('Hora da pausa. Levante e olhe para longe.')
    : task?.title ?? t('Escolha uma tarefa ou só comece.')

  return (
    <div ref={frame} className="focus-frame">
      <Scene theme={state.theme} progress={1 - left / phaseSeconds(state)} sessions={weekSessions(state)} running={running} className={className}>
        <div className="pointer-events-none relative flex h-full flex-col items-start px-[clamp(16px,3.4vw,44px)] py-[clamp(20px,3vw,40px)] *:pointer-events-auto">
          {top}
          <div role="timer" className="big-clock mt-2 mb-3">{formatClock(left)}</div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={caption} className="line-clamp-3 max-w-[58%] min-[640px]:max-w-[34ch] text-[1.1rem] font-semibold" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>{caption}</motion.p>
          </AnimatePresence>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <button type="button" className="btn primary" onClick={running ? pauseTimer : startTimer}>
              {running ? <><Pause />{t('Pausar')}</> : <><Play />{timer.status === 'paused' ? t('Continuar') : timer.phase === 'focus' ? t('Começar') : t('Descansar')}</>}
            </button>
            {timer.status !== 'idle' && <button type="button" className="btn !bg-bg !text-ink" aria-label={t('Zerar')} title={t('Zerar')} onClick={() => resetTimer()}><RotateCcw /></button>}
            {actions(expand)}
          </div>
          {bottom && <div className="mt-auto flex flex-wrap gap-2">{bottom}</div>}
        </div>
      </Scene>
    </div>
  )
}
