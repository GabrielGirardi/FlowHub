import { useTranslation } from 'react-i18next'
import { setLevel, SOUNDS, useLevels, useRadioFailed, type SoundId } from '@/audio'

export function Mixer() {
  const { t } = useTranslation()
  const levels = useLevels()
  const radioFailed = useRadioFailed()
  return (
    <div className="grid gap-1">
      {(Object.keys(SOUNDS) as SoundId[]).map(id => {
        const level = levels[id] ?? 0
        return (
          <div key={id} className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)] items-center gap-3">
            <button type="button" className="chip truncate text-left" aria-pressed={level > 0} onClick={() => setLevel(id, level ? 0 : 45)}>{t(SOUNDS[id])}</button>
            <input type="range" min={0} max={100} value={level} aria-label={t('Volume de {{sound}}', { sound: t(SOUNDS[id]) })} onChange={event => setLevel(id, Number(event.target.value))} />
          </div>
        )
      })}
      {radioFailed && <p className="text-muted">{t('A rádio não respondeu. Os outros sons funcionam sem internet.')}</p>}
    </div>
  )
}
