import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { copyText } from '@/lib/clipboard'
import { update, useApp } from '@/store/store'

const EXAMPLE = '{"projeto":"FlowHub","versao":2,"temas":["Serra","Litoral","Ipê"],"ativo":true}'

export default function Json() {
  const { t } = useTranslation()
  const { json } = useApp()
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)
  const save = (text: string) => update(draft => { draft.json = text })
  const run = (source: string, indent: number) => {
    try {
      save(JSON.stringify(JSON.parse(source), null, indent))
      setResult({ ok: true, text: t('JSON válido.') })
    } catch (error) {
      setResult({ ok: false, text: t('JSON inválido: {{error}}', { error: (error as Error).message }) })
    }
  }
  return (
    <div className="page">
      <PageHead title="JSON" />
      <div className="grid gap-3.5">
        <textarea className={`field code min-h-[52dvh] ${result && !result.ok ? '!border-accent' : ''}`} spellCheck={false} value={json} aria-label="JSON" placeholder='{"cole": "seu JSON aqui"}' onChange={event => { save(event.target.value); setResult(null) }} />
        <p role="status" className={result && !result.ok ? 'font-semibold' : 'text-muted'}>{result?.text ?? t('Nada sai do seu navegador.')}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn primary" disabled={!json.trim()} onClick={() => run(json, 2)}>{t('Formatar')}</button>
          <button type="button" className="btn" disabled={!json.trim()} onClick={() => run(json, 0)}>{t('Minificar')}</button>
          <button type="button" className="btn" disabled={!json.trim()} onClick={() => copyText(json)}><Copy />{t('Copiar')}</button>
          {!json && <button type="button" className="btn" onClick={() => run(EXAMPLE, 2)}>{t('Usar exemplo')}</button>}
        </div>
      </div>
    </div>
  )
}
