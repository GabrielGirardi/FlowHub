import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Copy } from 'lucide-react'
import { fillPrompt, promptFields, PROMPTS } from '@/ai/prompts'
import { PageHead } from '@/components/PageHead'
import { askUrl, EXTERNAL_AI } from '@/lib/askLinks'
import { copyText } from '@/lib/clipboard'
import { PROFILE_IDS, PROFILES, type ProfileId } from '@/profiles'
import { getState } from '@/store/store'

export default function Prompts() {
  const { t } = useTranslation()
  const [profile, setProfile] = useState<ProfileId>(() => getState().profiles[0] ?? 'personal')
  const [index, setIndex] = useState(0)
  const [values, setValues] = useState<Record<string, string>>({})
  const list = PROMPTS.filter(prompt => prompt.profile === profile)
  const template = t(list[index].text)
  const filled = fillPrompt(template, values)

  return (
    <div className="page">
      <PageHead title={t('Prompts')} hint={t('Preencha os campos e abra pronto na sua IA.')} />
      <div className="mb-6 flex flex-wrap gap-2">
        {PROFILE_IDS.map(id => <button key={id} type="button" className="chip" aria-pressed={id === profile} onClick={() => { setProfile(id); setIndex(0) }}>{t(PROFILES[id].short)}</button>)}
      </div>
      <div className="cols list">
        <div className="grid content-start gap-1">
          {list.map((prompt, i) => <button key={prompt.name} type="button" aria-current={i === index || undefined} onClick={() => setIndex(i)} className="rounded-xl p-3 text-left font-semibold hover:bg-soft aria-[current]:bg-soft">{t(prompt.name)}</button>)}
        </div>
        <motion.div key={template} className="grid content-start gap-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {promptFields(template).map(field => (
            <label key={field} className="label first-letter:uppercase">{field[0].toUpperCase() + field.slice(1)}
              <textarea className="field" rows={/código|erro|texto|mensagem|descri|code|error|text|message/.test(field) ? 4 : 1} value={values[field] ?? ''} onChange={event => setValues(now => ({ ...now, [field]: event.target.value }))} />
            </label>
          ))}
          <div className="panel grid gap-4">
            <p className="whitespace-pre-wrap wrap-anywhere">{filled}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn primary small" onClick={() => copyText(filled)}><Copy />{t('Copiar')}</button>
              {EXTERNAL_AI.map(({ name, url }) => <a key={name} className="btn small" target="_blank" rel="noopener" href={askUrl(url, filled)}>{name}</a>)}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
