import { toast } from 'sonner'
import i18n from '@/i18n'

export async function copyText(text: string, message = i18n.t('Copiado')) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(message)
  } catch {
    toast.error(i18n.t('O navegador não deixou copiar. Selecione o texto e copie à mão.'))
  }
}
