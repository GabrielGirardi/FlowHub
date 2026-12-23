import { useTranslation } from 'react-i18next'
import { Copy, Github } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { copyText } from '@/lib/clipboard'

const PIX_KEY = 'dev.ggirardi@gmail.com'

export default function Support() {
  const { t } = useTranslation()
  return (
    <div className="page !max-w-[820px]">
      <PageHead title={t('Apoiar o projeto')} hint={t('O FlowHub é gratuito e de código aberto. Um Pix ajuda a manter e melhorar.')} />
      <div className="grid items-center gap-8 min-[620px]:grid-cols-2">
        <img src="/pix.jpeg" alt={t('QR Code do Pix')} className="mx-auto w-full max-w-[300px] rounded-2xl" />
        <div className="grid gap-4">
          <p>{t('Aponte a câmera do seu banco ou copie a chave:')}</p>
          <b className="text-lg wrap-anywhere">{PIX_KEY}</b>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn primary" onClick={() => copyText(PIX_KEY, t('Chave Pix copiada'))}><Copy />{t('Copiar chave')}</button>
            <a className="btn" href="https://github.com/GabrielGirardi/FlowHub" target="_blank" rel="noopener"><Github />{t('Contribuir no GitHub')}</a>
          </div>
        </div>
      </div>
    </div>
  )
}
