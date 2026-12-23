import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Minus, Plus } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { WaterCups } from '@/components/WaterCups'
import { today } from '@/lib/dates'
import { update, useApp } from '@/store/store'
import { setCups } from '@/store/water'

const WAVE = 'M0 12Q50 0 100 12T200 12T300 12T400 12V400H0z'

export default function Water() {
  const { t, i18n } = useTranslation()
  const { water } = useApp()
  const cups = water.cups[today()] ?? 0
  const liters = ((cups * water.cupMl) / 1000).toLocaleString(i18n.language === 'en' ? 'en-US' : 'pt-BR')
  const missing = water.goal - cups
  return (
    <div className="page">
      <PageHead title={t('Água')} />
      <div className="grid items-center gap-9 min-[761px]:grid-cols-2">
        <motion.button
          type="button" aria-label={t('Bebi um copo')} onClick={() => { setCups(cups + 1); navigator.vibrate?.(12) }} whileTap={{ scale: 0.97 }}
          className="relative mx-auto h-[min(380px,48dvh)] w-full max-w-[290px] overflow-hidden rounded-t-xl rounded-b-[60px] border-6 border-water"
        >
          <motion.span className="absolute inset-x-0 bottom-0 block h-full" initial={false} animate={{ y: `${100 - Math.min(1, cups / water.goal) * 97}%` }} transition={{ type: 'spring', damping: 16, stiffness: 70 }}>
            <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="wave absolute left-0 h-full w-[200%] fill-water" aria-hidden="true"><path d={WAVE} /></svg>
          </motion.span>
        </motion.button>
        <div className="grid gap-4">
          <div className="big-number text-6xl">{liters} L</div>
          <p className="text-muted" role="status">{missing <= 0 ? t('Meta batida.') : missing === 1 ? t('Falta 1 copo para a sua meta.') : t('Faltam {{n}} copos para a sua meta.', { n: missing })}</p>
          <WaterCups />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn primary" onClick={() => setCups(cups + 1)}><Plus />{t('Bebi um copo')}</button>
            <button type="button" className="btn" disabled={!cups} onClick={() => setCups(cups - 1)}><Minus />{t('Tirar um')}</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="label">{t('Copos por dia')}
              <select className="field" value={water.goal} onChange={event => update(draft => { draft.water.goal = Number(event.target.value) })}>{Array.from({ length: 16 }, (_, i) => <option key={i}>{i + 1}</option>)}</select>
            </label>
            <label className="label">{t('Tamanho do copo')}
              <select className="field" value={water.cupMl} onChange={event => update(draft => { draft.water.cupMl = Number(event.target.value) })}>{[150, 200, 250, 300, 400, 500, 750].map(ml => <option key={ml} value={ml}>{ml} ml</option>)}</select>
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
