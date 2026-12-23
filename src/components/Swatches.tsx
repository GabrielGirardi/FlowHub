import { useTranslation } from 'react-i18next'
import { buildPalette, readableOn } from '@/lib/colors'
import { copyText } from '@/lib/clipboard'
import { useApp } from '@/store/store'

export function Swatches({ className }: { className: string }) {
  const { t } = useTranslation()
  const { palette } = useApp()
  return (
    <div className={`grid grid-cols-5 overflow-hidden rounded-2xl ${className}`}>
      {buildPalette(palette.base, palette.harmony).map((color, i) => (
        <button
          key={i} type="button" onClick={() => copyText(color, t('{{color}} copiada', { color }))} aria-label={t('Copiar {{color}}', { color })}
          className="flex items-end px-1.5 py-3 text-[.82rem] font-semibold transition-[background-color,padding] duration-500 hover:pb-6"
          style={{ background: color, color: readableOn(color) }}
        >{color}</button>
      ))}
    </div>
  )
}
