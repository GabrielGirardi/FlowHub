import { useTranslation } from 'react-i18next'
import { PageHead } from '@/components/PageHead'
import { msg } from '@/lib/i18nMark'
import { update, useApp } from '@/store/store'

const LIMITS: [string, number][] = [[msg('Título para busca'), 60], ['X', 280], ['Instagram', 2200], ['LinkedIn', 3000]]

export default function TextCounter() {
  const { t } = useTranslation()
  const { draft: text } = useApp()
  const words = text.match(/\S+/g)?.length ?? 0
  return (
    <div className="page">
      <PageHead title={t('Contador de texto')} />
      <div className="cols">
        <textarea className="field min-h-[42dvh]" value={text} aria-label={t('Seu texto')} placeholder={t('Cole ou escreva o seu texto')} onChange={event => update(draft => { draft.draft = event.target.value })} />
        <div className="grid content-start gap-5">
          <div>
            <div className="big-number text-5xl">{words === 1 ? t('1 palavra') : t('{{n}} palavras', { n: words })}</div>
            <p className="mt-2 text-muted">{t('{{n}} caracteres, {{min}} min de leitura', { n: text.length, min: words && Math.max(1, Math.round(words / 200)) })}</p>
          </div>
          {LIMITS.map(([name, limit]) => (
            <div key={name} className="grid gap-1.5">
              <div className="flex justify-between"><b>{t(name)}</b><span className="text-muted">{text.length > limit ? t('passou {{n}}', { n: text.length - limit }) : t('restam {{n}}', { n: limit - text.length })}</span></div>
              <div className="meter"><i style={{ width: `${Math.min(100, (text.length / limit) * 100)}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
