import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Copy, Paintbrush, Shuffle } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { Swatches } from '@/components/Swatches'
import { copyText } from '@/lib/clipboard'
import { buildPalette, contrast, randomColor, type Harmony } from '@/lib/colors'
import { msg } from '@/lib/i18nMark'
import { update, useApp } from '@/store/store'
import type { AppState } from '@/store/types'

const HARMONIES: Record<Harmony, string> = { analogous: msg('Vizinhas'), complementary: msg('Opostas'), triad: msg('Tríade'), mono: msg('Um tom só') }
const LEVELS: [string, number][] = [[msg('Texto normal (AA)'), 4.5], [msg('Texto grande (AA)'), 3], [msg('Texto normal (AAA)'), 7]]

export default function Colors() {
  const { t, i18n } = useTranslation()
  const { palette } = useApp()
  const set = (fields: Partial<AppState['palette']>) => update(draft => { Object.assign(draft.palette, fields) })
  const ratio = contrast(palette.text, palette.background)
  const css = `:root {\n${buildPalette(palette.base, palette.harmony).map((color, i) => `  --color-${i + 1}: ${color};`).join('\n')}\n}`

  return (
    <div className="page">
      <PageHead title={t('Cores')} hint={t('Toque em uma cor para copiar.')} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input type="color" value={palette.base} aria-label={t('Cor base')} onChange={event => set({ base: event.target.value })} />
        {(Object.keys(HARMONIES) as Harmony[]).map(id => <button key={id} type="button" className="chip" aria-pressed={palette.harmony === id} onClick={() => set({ harmony: id })}>{t(HARMONIES[id])}</button>)}
      </div>
      <Swatches className="h-[clamp(180px,32dvh,300px)]" />
      <div className="mt-4 mb-12 flex flex-wrap gap-2">
        <button type="button" className="btn primary" onClick={() => set({ base: randomColor() })}><Shuffle />{t('Sortear')}</button>
        <button type="button" className="btn" onClick={() => copyText(css)}><Copy />{t('Copiar como CSS')}</button>
        <button type="button" className="btn" onClick={() => { update(draft => { draft.accent = draft.palette.base }); toast.success(t('Cor de destaque trocada')) }}><Paintbrush />{t('Usar no meu FlowHub')}</button>
      </div>
      <h2 className="mb-4">{t('Contraste')}</h2>
      <div className="grid gap-6 min-[761px]:grid-cols-2">
        <div className="min-h-[200px] rounded-2xl p-7 transition-colors duration-300" style={{ background: palette.background, color: palette.text }}>
          <div className="font-display text-3xl font-semibold">{t('Dá para ler isto?')}</div>
          <p className="mt-2">{t('Texto corrido no tamanho normal, como aparece em um parágrafo.')}</p>
        </div>
        <div className="grid content-start gap-4">
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2.5"><input type="color" value={palette.text} onChange={event => set({ text: event.target.value })} />{t('Texto')}</label>
            <label className="flex items-center gap-2.5"><input type="color" value={palette.background} onChange={event => set({ background: event.target.value })} />{t('Fundo')}</label>
          </div>
          <div className="big-number text-5xl">{(Math.floor(ratio * 100) / 100).toLocaleString(i18n.language === 'en' ? 'en-US' : 'pt-BR')} : 1</div>
          <ul>{LEVELS.map(([name, minimum]) => <li key={name}>{t(name)}: <b>{ratio >= minimum ? t('passa') : t('não passa')}</b></li>)}</ul>
        </div>
      </div>
    </div>
  )
}
