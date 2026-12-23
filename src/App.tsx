import { lazy, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import i18n from '@/i18n'
import { Layout } from '@/components/Layout'
import { TaskEditor } from '@/components/TaskEditor'
import { Onboarding } from '@/components/Onboarding'
import { applyTheme, themeOf } from '@/scene/themes'
import { useApp } from '@/store/store'
import { formatClock, secondsLeft, settleTimer, useNow } from '@/store/timer'
import { OLD_PATHS, TOOL_IDS, toolOf } from '@/tools'
import Today from '@/pages/Today'

const Customize = lazy(() => import('@/pages/Customize'))
const Support = lazy(() => import('@/pages/Support'))
const NotFound = lazy(() => import('@/pages/NotFound'))

/** Encerra as fases e mostra o relógio no título da aba. */
function TimerWatch() {
  const state = useApp()
  const running = state.timer.status === 'running'
  const now = useNow(running, 500)
  useEffect(() => {
    settleTimer(now)
    document.title = running ? `${formatClock(secondsLeft(state, now))} · FlowHub` : 'FlowHub'
  }, [now, running, state])
  return null
}

export default function App() {
  const { theme, accent, textSize, language, onboarded } = useApp()

  useEffect(() => applyTheme(theme, accent, textSize), [theme, accent, textSize])
  useEffect(() => {
    void i18n.changeLanguage(language)
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en'
  }, [language])

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <TimerWatch />
        <div className="contents" inert={!onboarded}>
          <Routes>
            <Route element={<TaskEditor><Layout /></TaskEditor>}>
              <Route index element={<Today />} />
              {TOOL_IDS.map(id => {
                const { page: Page } = toolOf(id)
                return <Route key={id} path={id} element={<Page />} />
              })}
              <Route path="personalizar" element={<Customize />} />
              <Route path="apoiar" element={<Support />} />
              {Object.entries(OLD_PATHS).map(([from, to]) => (
                <Route key={from} path={from} element={<Navigate to={`/${to}`} replace />} />
              ))}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </div>
        <AnimatePresence>{!onboarded && <Onboarding key="onboarding" />}</AnimatePresence>
      </BrowserRouter>
      <Toaster className="toaster" position="bottom-center" theme={themeOf(theme).dark ? 'dark' : 'light'} mobileOffset={{ bottom: 88 }} />
    </MotionConfig>
  )
}
