import { Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useOutlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Menu, Search, SlidersHorizontal, Sun, VolumeX, Waves, type LucideIcon } from 'lucide-react'
import { silence, useLevels } from '@/audio'
import { useApp } from '@/store/store'
import { toolOf } from '@/tools'
import { CommandPalette } from './CommandPalette'
import { Sheet } from './Sheet'

interface NavItem {
  path: string
  name: string
  icon: LucideIcon
}

function useNavItems(): NavItem[] {
  const { t } = useTranslation()
  const { menu } = useApp()
  return [
    { path: '/', name: t('Hoje'), icon: Sun },
    ...menu.map(id => ({ path: `/${id}`, name: t(toolOf(id).name), icon: toolOf(id).icon })),
  ]
}

function SideLink({ path, name, icon: Icon }: NavItem) {
  const active = useLocation().pathname === path
  return (
    <Link to={path} className={`side-link ${active ? 'font-bold' : ''}`} aria-current={active ? 'page' : undefined}>
      {active && <motion.span layoutId="side-marker" className="marker" transition={{ type: 'spring', damping: 32, stiffness: 420 }} />}
      <Icon /><span>{name}</span>
    </Link>
  )
}

export function Layout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const items = useNavItems()
  const [searching, setSearching] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const playing = Object.values(useLevels()).some(level => level > 0)
  const extras: NavItem[] = [
    { path: '/personalizar', name: t('Personalizar'), icon: SlidersHorizontal },
    { path: '/apoiar', name: t('Apoiar o projeto'), icon: Heart },
  ]

  useEffect(() => {
    window.scrollTo(0, 0)
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      setSearching(open => !open)
    }
    window.addEventListener('keydown', toggle)
    return () => window.removeEventListener('keydown', toggle)
  }, [])

  return (
    <div className="min-h-full min-[761px]:grid min-[761px]:grid-cols-[236px_minmax(0,1fr)]">
      <nav aria-label={t('Menu')} className="sticky top-0 hidden h-dvh flex-col gap-[3px] overflow-y-auto bg-side px-3 py-[18px] text-side-ink transition-colors duration-400 min-[761px]:flex">
        <Link to="/" className="flex items-center gap-2 px-2.5 pb-3.5 font-display text-[1.35rem] font-bold"><Waves className="size-6" />FlowHub</Link>
        <button type="button" onClick={() => setSearching(true)} className="side-link mb-2.5 bg-side-ink/10">
          <Search /><span>{t('Buscar')}</span><kbd className="ml-auto font-sans text-[.82rem] opacity-75">Ctrl K</kbd>
        </button>
        {items.map(item => <SideLink key={item.path} {...item} />)}
        <div className="mt-auto grid gap-[3px] pt-3.5">
          {playing && <button type="button" className="side-link" onClick={silence}><VolumeX /><span>{t('Parar sons')}</span></button>}
          {extras.map(item => <SideLink key={item.path} {...item} />)}
        </div>
      </nav>

      <motion.main
        key={pathname} className="pb-[calc(96px+env(safe-area-inset-bottom,0px))] min-[761px]:pb-16"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <Suspense fallback={<div className="page text-muted">{t('Abrindo')}</div>}>{outlet}</Suspense>
      </motion.main>

      <nav aria-label={t('Atalhos')} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-side px-1 pb-[env(safe-area-inset-bottom,0px)] text-side-ink transition-colors duration-400 min-[761px]:hidden">
        {items.slice(0, 4).map(({ path, name, icon: Icon }) => {
          const active = pathname === path
          return (
            <Link key={path} to={path} aria-current={active ? 'page' : undefined} className="relative grid min-h-16 content-center justify-items-center gap-1 text-[.8rem] font-semibold">
              {active && <motion.span layoutId="bar-marker" className="absolute top-1.5 h-8 w-14 rounded-full bg-side-ink/20" transition={{ type: 'spring', damping: 30, stiffness: 420 }} />}
              <Icon className="relative size-[22px]" /><span className="relative max-w-full truncate px-1">{name}</span>
            </Link>
          )
        })}
        <button type="button" onClick={() => setMenuOpen(true)} className="grid min-h-16 content-center justify-items-center gap-1 text-[.8rem] font-semibold"><Menu className="size-[22px]" />{t('Menu')}</button>
      </nav>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={t('Menu')}>
        <button type="button" className="btn mb-4 w-full" onClick={() => { setMenuOpen(false); setSearching(true) }}><Search />{t('Buscar em tudo')}</button>
        <div className="grid grid-cols-3 gap-2.5">
          {[...items, ...extras].map(({ path, name, icon: Icon }, i) => (
            <motion.div key={path} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
              <Link
                to={path} onClick={() => setMenuOpen(false)} aria-current={pathname === path ? 'page' : undefined}
                className="grid h-full min-h-[92px] content-center justify-items-center gap-2 rounded-2xl bg-soft p-2 text-center text-[.88rem] leading-tight font-semibold aria-[current]:bg-accent aria-[current]:text-accent-ink"
              >
                <Icon className="size-6" />{name}
              </Link>
            </motion.div>
          ))}
        </div>
        {playing && <button type="button" className="btn mt-4 w-full" onClick={silence}><VolumeX />{t('Parar sons')}</button>}
      </Sheet>
      <CommandPalette open={searching} onClose={() => setSearching(false)} />
    </div>
  )
}
