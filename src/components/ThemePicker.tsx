import { useTranslation } from 'react-i18next'
import { ScenePreview } from '@/scene/Scene'
import { THEME_IDS, themeOf, type ThemeId } from '@/scene/themes'

export function ThemePicker({ value, onPick, className }: { value: ThemeId; onPick: (id: ThemeId) => void; className: string }) {
  const { t } = useTranslation()
  return (
    <div className={`grid gap-3 ${className}`}>
      {THEME_IDS.map(id => (
        <button
          key={id} type="button" aria-pressed={id === value} onClick={() => onPick(id)}
          className="overflow-hidden rounded-2xl border-3 border-transparent bg-soft text-left transition-transform active:scale-[.97] aria-pressed:border-accent"
        >
          <ScenePreview theme={id} />
          <span className="block px-3 py-2 font-semibold">{t(themeOf(id).name)}</span>
        </button>
      ))}
    </div>
  )
}
