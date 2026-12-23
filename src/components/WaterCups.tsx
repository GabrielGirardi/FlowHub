import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { today } from '@/lib/dates'
import { useApp } from '@/store/store'
import { setCups } from '@/store/water'

export function WaterCups() {
  const { t } = useTranslation()
  const { water } = useApp()
  const cups = water.cups[today()] ?? 0
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={t('{{n}} de {{goal}} copos', { n: cups, goal: water.goal })}>
      {Array.from({ length: Math.max(water.goal, cups) }, (_, i) => (
        <button key={i} type="button" aria-label={t('Copo {{n}}', { n: i + 1 })} aria-pressed={i < cups} onClick={() => setCups(i + 1 === cups ? i : i + 1)} className="relative h-11 w-9 overflow-hidden rounded-t rounded-b-xl border-2 border-water transition-transform active:scale-90">
          <motion.span className="absolute inset-0 origin-bottom bg-water" initial={false} animate={{ scaleY: i < cups ? 1 : 0 }} transition={{ type: 'spring', damping: 20, stiffness: 220 }} />
        </button>
      ))}
    </div>
  )
}
