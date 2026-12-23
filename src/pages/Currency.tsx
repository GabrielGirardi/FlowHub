import { useTranslation } from 'react-i18next'
import { ArrowLeftRight } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { parseDateKey } from '@/lib/dates'
import { getJson, useRemote } from '@/lib/remote'
import { update, useApp } from '@/store/store'
import type { AppState } from '@/store/types'

const CODES = ['BRL', 'USD', 'EUR', 'GBP', 'ARS', 'JPY', 'CNY', 'CAD', 'AUD', 'CHF', 'MXN', 'INR', 'KRW', 'SGD', 'NOK', 'SEK', 'DKK', 'PLN', 'CZK', 'HUF']

interface Rates {
  date: string
  rates: Record<string, number>
}
const loadRates = (signal: AbortSignal) => getJson<Rates>('https://api.exchangerate-api.com/v4/latest/USD', signal)

export default function Currency() {
  const { t, i18n } = useTranslation()
  const { money } = useApp()
  const { state, reload } = useRemote(loadRates)
  const locale = i18n.language === 'en' ? 'en-US' : 'pt-BR'
  const names = new Intl.DisplayNames(locale, { type: 'currency' })
  const set = (fields: Partial<AppState['money']>) => update(draft => { Object.assign(draft.money, fields) })
  const options = CODES.map(code => <option key={code} value={code}>{code} · {names.of(code)}</option>)

  const result = () => {
    if (state.status === 'loading') return <p className="text-muted">{t('Buscando a cotação')}</p>
    if (state.status === 'failed') return <><p className="mb-3">{t('Não consegui buscar a cotação. Confira a internet.')}</p><button type="button" className="btn" onClick={reload}>{t('Tentar de novo')}</button></>
    const rate = state.data.rates[money.to] / state.data.rates[money.from]
    const total = (Number(money.amount) || 0) * rate
    return (
      <>
        <div className="big-number text-[clamp(2.4rem,8vw,4rem)] wrap-anywhere">{total.toLocaleString(locale, { style: 'currency', currency: money.to })}</div>
        <p className="mt-2.5 text-muted">{t('1 {{from}} = {{rate}} {{to}}. Cotação de {{date}}, exchangerate-api.com.', { from: money.from, to: money.to, rate: rate.toLocaleString(locale, { maximumSignificantDigits: 5 }), date: parseDateKey(state.data.date).toLocaleDateString(locale) })}</p>
      </>
    )
  }

  return (
    <div className="page !max-w-[820px]">
      <PageHead title={t('Moedas')} />
      <label className="label mb-3">{t('Valor')}<input type="number" inputMode="decimal" min={0} step="any" className="field !text-2xl font-semibold" value={money.amount} onChange={event => set({ amount: event.target.value })} /></label>
      <div className="grid items-end gap-2 min-[620px]:grid-cols-[1fr_auto_1fr]">
        <label className="label">{t('De')}<select className="field" value={money.from} onChange={event => set({ from: event.target.value })}>{options}</select></label>
        <button type="button" className="icon-btn justify-self-center transition-transform active:rotate-180" aria-label={t('Inverter')} onClick={() => set({ from: money.to, to: money.from })}><ArrowLeftRight /></button>
        <label className="label">{t('Para')}<select className="field" value={money.to} onChange={event => set({ to: event.target.value })}>{options}</select></label>
      </div>
      <div className="mt-8" role="status">{result()}</div>
    </div>
  )
}
