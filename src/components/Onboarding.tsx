import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sun, Waves } from 'lucide-react'
import { newId } from '@/lib/text'
import { CHECKLIST_TEMPLATES, menuFor, PROFILE_IDS, PROFILES, STRUGGLE_IDS, STRUGGLES, type ProfileId, type StruggleId } from '@/profiles'
import { Scene } from '@/scene/Scene'
import { applyTheme, type ThemeId } from '@/scene/themes'
import { getState, update, useApp } from '@/store/store'
import { createTask, toSteps } from '@/store/tasks'
import { TOOLS } from '@/tools'
import { ThemePicker } from './ThemePicker'

const LAST = 2

function Option({ name, hint, on, onPick }: { name: string; hint: string; on: boolean; onPick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className="grid content-start gap-1 rounded-2xl border-3 border-transparent bg-soft p-4 text-left transition-transform active:scale-[.97] aria-pressed:border-accent">
      <b>{name}</b><span className="text-[.9rem] text-muted">{hint}</span>
    </button>
  )
}

export function Onboarding() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { textSize, language } = useApp()
  const [step, setStep] = useState(0)
  const [forward, setForward] = useState(true)
  const [profiles, setProfiles] = useState<ProfileId[]>(() => getState().profiles)
  const [struggle, setStruggle] = useState<StruggleId | null>(() => getState().struggle)
  const [theme, setTheme] = useState<ThemeId>(() => getState().theme)
  const [name, setName] = useState(() => getState().name)
  const menu = menuFor(profiles, struggle)

  // A saída restaura o tema salvo, inclusive quando a pessoa pula.
  useEffect(() => applyTheme(theme, null, textSize), [theme, textSize])
  useEffect(() => () => {
    const saved = getState()
    applyTheme(saved.theme, saved.accent, saved.textSize)
  }, [])

  const go = (next: number) => {
    setForward(next > step)
    setStep(next)
  }

  const finish = () => {
    update(draft => {
      const firstTime = !draft.menu.length
      if (draft.theme !== theme) draft.accent = null
      Object.assign(draft, { onboarded: true, profiles, struggle, theme, name: name.trim(), menu })
      if (struggle && struggle !== getState().struggle) {
        draft.focusMinutes = STRUGGLES[struggle].focus
        draft.breakMinutes = STRUGGLES[struggle].rest
        draft.timer = { phase: 'focus', status: 'idle' }
      }
      if (!firstTime) return
      draft.checklists.push(...CHECKLIST_TEMPLATES.map(list => ({ id: newId(), name: t(list.name), items: toSteps(list.items.map(item => t(item))) })))
      if (draft.tasks.length) return
      const chosen: ProfileId[] = profiles.length ? profiles : ['personal']
      draft.tasks = chosen.flatMap((id): string[] => PROFILES[id].starters).slice(0, 5).map(title => createTask(t(title), { sample: true }))
    })
    navigate('/')
  }

  const skip = () => update(draft => {
    draft.onboarded = true
    if (!draft.menu.length) draft.menu = menuFor([], null)
  })

  const pages = [
    {
      title: t('O que você faz por aqui?'), hint: t('Marque quantas quiser. O menu se monta a partir disso.'),
      body: (
        <div className="grid grid-cols-2 gap-2.5 max-[400px]:grid-cols-1">
          {PROFILE_IDS.map(id => (
            <Option key={id} name={t(PROFILES[id].name)} hint={t(PROFILES[id].hint)} on={profiles.includes(id)}
              onPick={() => setProfiles(now => (now.includes(id) ? now.filter(other => other !== id) : [...now, id]))} />
          ))}
        </div>
      ),
    },
    {
      title: t('O que é mais difícil para você?'), hint: t('Isso define a duração das sessões. Dá para trocar depois.'),
      body: (
        <div className="grid grid-cols-2 gap-2.5 max-[400px]:grid-cols-1">
          {STRUGGLE_IDS.map(id => <Option key={id} name={t(STRUGGLES[id].name)} hint={t(STRUGGLES[id].hint)} on={struggle === id} onPick={() => setStruggle(id)} />)}
        </div>
      ),
    },
    {
      title: t('Onde você quer trabalhar?'), hint: t('Durante o foco, o sol cruza o céu. Cada sessão deixa algo na paisagem.'),
      body: (
        <div className="grid gap-5">
          <ThemePicker value={theme} onPick={setTheme} className="grid-cols-3 max-[560px]:grid-cols-2" />
          <label className="label max-w-[340px]">{t('Como podemos te chamar? (opcional)')}<input className="field" value={name} onChange={event => setName(event.target.value)} autoComplete="given-name" /></label>
        </div>
      ),
    },
  ]
  const page = pages[step]

  return (
    <motion.div role="dialog" aria-modal="true" aria-label={t('Boas-vindas')} className="fixed inset-0 z-[35] grid overflow-y-auto overflow-x-hidden bg-bg min-[761px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.35 }}>
      <div className="flex min-h-dvh flex-col gap-6 p-[clamp(20px,5vw,72px)]">
        <div className="flex items-center justify-between">
          <b className="flex items-center gap-2 font-display text-[1.3rem]"><Waves />FlowHub</b>
          <div className="flex gap-2">
            <button type="button" className="btn small" onClick={() => update(draft => { draft.language = language === 'pt' ? 'en' : 'pt' })}>{language === 'pt' ? 'English' : 'Português'}</button>
            <button type="button" className="btn small" onClick={skip}>{t('Pular')}</button>
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step} className="grid gap-5 min-[761px]:mt-auto"
            initial={{ opacity: 0, x: forward ? 40 : -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: forward ? -40 : 40 }} transition={{ duration: 0.2 }}
          >
            <div><h1>{page.title}</h1><p className="mt-2 text-muted">{page.hint}</p></div>
            {page.body}
          </motion.div>
        </AnimatePresence>
        <ul aria-label={t('Seu menu')} className="flex flex-wrap gap-1.5 min-[761px]:hidden">
          <AnimatePresence initial={false}>
            {menu.map(id => <motion.li key={id} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} className="tag">{t(TOOLS[id].name)}</motion.li>)}
          </AnimatePresence>
        </ul>
        <div className="sticky bottom-0 -mx-1 flex items-center gap-2.5 bg-bg px-1 py-3 min-[761px]:mb-auto">
          {step > 0 && <button type="button" className="btn" onClick={() => go(step - 1)}>{t('Voltar')}</button>}
          <button type="button" className="btn primary" onClick={() => (step === LAST ? finish() : go(step + 1))}>{step === LAST ? t('Entrar no meu espaço') : t('Continuar')}</button>
          <div className="ml-1 flex gap-1.5" role="img" aria-label={t('Etapa {{step}} de 3', { step: step + 1 })}>
            {pages.map((_, i) => <motion.i key={i} className="h-2 rounded-full" animate={{ width: i === step ? 24 : 8 }} style={{ background: i === step ? 'var(--accent)' : 'var(--line)' }} />)}
          </div>
        </div>
      </div>
      <Scene theme={theme} progress={0.15 + step * 0.3} sessions={6 + step * 2} className="sticky top-0 h-dvh max-[760px]:hidden">
        <ul className="absolute top-[clamp(16px,4vw,48px)] left-[clamp(16px,3vw,40px)] grid w-[min(250px,80%)] gap-0.5 rounded-2xl bg-side p-4 text-side-ink transition-colors duration-400">
          <li className="flex min-h-9 items-center gap-2.5 font-medium"><Sun className="size-5" />{t('Hoje')}</li>
          <AnimatePresence initial={false} mode="popLayout">
            {menu.slice(0, 12).map(id => {
              const { icon: Icon, name: tool } = TOOLS[id]
              return <motion.li key={id} layout initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 14 }} className="flex min-h-9 items-center gap-2.5 font-medium"><Icon className="size-5" />{t(tool)}</motion.li>
            })}
          </AnimatePresence>
        </ul>
      </Scene>
    </motion.div>
  )
}
