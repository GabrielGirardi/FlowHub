import { useTranslation } from 'react-i18next'
import { Copy } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { copyText } from '@/lib/clipboard'
import { msg } from '@/lib/i18nMark'
import { update, useApp } from '@/store/store'
import type { AppState } from '@/store/types'

const RATIOS: [number, string][] = [[1.125, msg('1,125 discreta')], [1.2, msg('1,2 menor')], [1.25, msg('1,25 equilibrada')], [1.333, msg('1,333 marcada')], [1.5, msg('1,5 dramática')]]
const LEVELS = [5, 4, 3, 2, 1, 0, -1]

export default function Typography() {
  const { t } = useTranslation()
  const { typeScale } = useApp()
  const set = (fields: Partial<AppState['typeScale']>) => update(draft => { Object.assign(draft.typeScale, fields) })
  const size = (level: number) => typeScale.base * typeScale.ratio ** level
  const css = `:root {\n${[...LEVELS].reverse().map((level, i) => `  --text-${i}: ${(size(level) / 16).toFixed(3)}rem;`).join('\n')}\n}`
  return (
    <div className="page">
      <PageHead title={t('Tipografia')}><button type="button" className="btn primary" onClick={() => copyText(css)}><Copy />{t('Copiar CSS')}</button></PageHead>
      <div className="mb-7 grid gap-3 min-[620px]:grid-cols-[1fr_1fr_2fr]">
        <label className="label">{t('Base')}<select className="field" value={typeScale.base} onChange={event => set({ base: Number(event.target.value) })}>{[14, 15, 16, 17, 18, 20].map(px => <option key={px} value={px}>{px}px</option>)}</select></label>
        <label className="label">{t('Proporção')}<select className="field" value={typeScale.ratio} onChange={event => set({ ratio: Number(event.target.value) })}>{RATIOS.map(([value, name]) => <option key={value} value={value}>{t(name)}</option>)}</select></label>
        <label className="label">{t('Texto')}<input className="field" value={typeScale.sample} onChange={event => set({ sample: event.target.value })} /></label>
      </div>
      {LEVELS.map(level => (
        <div key={level} className="flex items-baseline gap-4 border-b border-line py-3">
          <span className="w-14 flex-none text-[.9rem] text-muted">{size(level).toFixed(1)}px</span>
          <span className="leading-[1.15] transition-[font-size] duration-300 wrap-anywhere" style={{ fontSize: `min(${size(level)}px, 11vw)` }}>{typeScale.sample}</span>
        </div>
      ))}
    </div>
  )
}
