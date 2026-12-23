import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AnimatePresence, motion } from 'framer-motion'
import { Play, X } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { youtubeId } from '@/lib/text'
import { update, updateWithUndo, useApp } from '@/store/store'

export default function Videos() {
  const { t } = useTranslation()
  const { videos } = useApp()
  const [link, setLink] = useState('')
  const [playing, setPlaying] = useState<string | null>(null)
  return (
    <div className="page">
      <PageHead title={t('Vídeos')} hint={t('Guarde links do YouTube para a hora da pausa.')} />
      <form className="mb-7 flex gap-2.5" onSubmit={event => {
        event.preventDefault()
        const id = youtubeId(link)
        if (!id) return void toast.error(t('Esse link não parece ser do YouTube'))
        update(draft => { draft.videos = [id, ...draft.videos.filter(other => other !== id)] })
        setLink('')
      }}>
        <input className="field" inputMode="url" value={link} onChange={event => setLink(event.target.value)} placeholder={t('Cole um link do YouTube')} aria-label={t('Link do YouTube')} />
        <button className="btn primary">{t('Guardar')}</button>
      </form>
      {playing && <iframe key={playing} className="mb-7 aspect-video w-full rounded-2xl bg-soft" src={`https://www.youtube-nocookie.com/embed/${playing}?autoplay=1`} title={t('Vídeo do YouTube')} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" />}
      {!videos.length && <p className="text-muted">{t('A fila está vazia.')}</p>}
      <div className="grid gap-4 min-[520px]:grid-cols-2 min-[1000px]:grid-cols-3">
        <AnimatePresence initial={false}>
          {videos.map(id => (
            <motion.div key={id} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} className="relative overflow-hidden rounded-2xl bg-soft">
              <button type="button" className="group block w-full" aria-label={t('Assistir')} onClick={() => { setPlaying(id); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                <span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-accent text-accent-ink transition-transform group-hover:scale-110"><Play className="fill-current" /></span></span>
              </button>
              <button type="button" className="icon-btn absolute top-2 right-2 !bg-bg" aria-label={t('Tirar da fila')} onClick={() => { if (playing === id) setPlaying(null); updateWithUndo(t('Vídeo removido'), draft => { draft.videos = draft.videos.filter(other => other !== id) }) }}><X /></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
