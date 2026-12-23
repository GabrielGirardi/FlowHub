import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Faker } from '@faker-js/faker'
import { Copy, RefreshCw } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { copyText } from '@/lib/clipboard'
import { toCsv, type Row } from '@/lib/csv'
import { msg } from '@/lib/i18nMark'

const FIELDS = {
  nome: { name: msg('Nome'), make: (faker: Faker) => faker.person.fullName() },
  email: { name: msg('E-mail'), make: (faker: Faker) => faker.internet.exampleEmail().toLowerCase() },
  telefone: { name: msg('Telefone'), make: (faker: Faker) => faker.phone.number() },
  endereco: { name: msg('Endereço'), make: (faker: Faker) => `${faker.location.streetAddress()}, ${faker.location.city()}` },
  empresa: { name: msg('Empresa'), make: (faker: Faker) => faker.company.name() },
  profissao: { name: msg('Profissão'), make: (faker: Faker) => faker.person.jobTitle() },
  produto: { name: msg('Produto'), make: (faker: Faker) => faker.commerce.productName() },
  preco: { name: msg('Preço'), make: (faker: Faker) => Number(faker.commerce.price()) },
  imagem: { name: msg('URL de imagem'), make: (faker: Faker) => faker.image.url() },
  uuid: { name: 'UUID', make: (faker: Faker) => faker.string.uuid() },
  data: { name: msg('Data'), make: (faker: Faker) => faker.date.past().toISOString().slice(0, 10) },
}
type FieldId = keyof typeof FIELDS
const FIELD_IDS = Object.keys(FIELDS) as FieldId[]

export default function FakeData() {
  const { t, i18n } = useTranslation()
  const [fields, setFields] = useState<FieldId[]>(['nome', 'email'])
  const [count, setCount] = useState('10')
  const [format, setFormat] = useState<'json' | 'csv'>('json')
  const [rows, setRows] = useState<Row[]>([])
  const output = !rows.length ? '' : format === 'json' ? JSON.stringify(rows, null, 2) : toCsv(rows)

  const generate = async () => {
    // O gerador é grande; só carrega quando alguém pede.
    const { faker } = await (i18n.language === 'en' ? import('@faker-js/faker/locale/en') : import('@faker-js/faker/locale/pt_BR'))
    const total = Math.max(1, Math.min(500, Number(count) || 10))
    const chosen = FIELD_IDS.filter(id => fields.includes(id))
    setCount(String(total))
    setRows(Array.from({ length: total }, () => Object.fromEntries(chosen.map(id => [id, FIELDS[id].make(faker)]))))
  }

  return (
    <div className="page">
      <PageHead title={t('Dados de teste')} hint={t('Pessoas inventadas. Nenhum dado é real.')} />
      <div className="grid gap-5">
        <div className="flex flex-wrap gap-2">
          {FIELD_IDS.map(id => <button key={id} type="button" className="chip" aria-pressed={fields.includes(id)} onClick={() => setFields(now => (now.includes(id) ? now.filter(other => other !== id) : [...now, id]))}>{t(FIELDS[id].name)}</button>)}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="label w-32">{t('Quantidade')}<input type="number" inputMode="numeric" min={1} max={500} className="field" value={count} onChange={event => setCount(event.target.value)} /></label>
          <label className="label w-32">{t('Formato')}<select className="field" value={format} onChange={event => setFormat(event.target.value as 'json' | 'csv')}><option value="json">JSON</option><option value="csv">CSV</option></select></label>
          <button type="button" className="btn primary" disabled={!fields.length} onClick={generate}><RefreshCw />{t('Gerar')}</button>
          <button type="button" className="btn" disabled={!output} onClick={() => copyText(output)}><Copy />{t('Copiar')}</button>
        </div>
        <textarea readOnly className="field code min-h-[42dvh]" value={output} aria-label={t('Resultado')} placeholder={t('Escolha os campos e toque em Gerar.')} />
      </div>
    </div>
  )
}
