import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHead } from '@/components/PageHead'

export default function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="page">
      <PageHead title={t('Esta página não existe')} hint={t('O link pode estar errado ou ser antigo.')} />
      <Link to="/" className="btn primary">{t('Ir para Hoje')}</Link>
    </div>
  )
}
