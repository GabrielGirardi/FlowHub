import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { Plus, X } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { today } from '@/lib/dates'
import { useTouch } from '@/lib/hooks'
import { msg } from '@/lib/i18nMark'
import { newId } from '@/lib/text'
import { gradeCard, type Grade } from '@/store/cards'
import { update, updateWithUndo, useApp } from '@/store/store'
import type { Flashcard } from '@/store/types'

const GRADES: [Grade, string][] = [['missed', msg('Errei')], ['almost', msg('Quase')], ['knew', msg('Acertei')]]
const SWIPE = 100

function Review({ card, onGrade }: { card: Flashcard; onGrade: (grade: Grade) => void }) {
  const { t } = useTranslation()
  const touch = useTouch()
  const [flipped, setFlipped] = useState(false)
  const x = useMotionValue(0)
  const tilt = useTransform(x, [-200, 200], [-10, 10])
  const face = 'absolute inset-0 grid place-items-center overflow-y-auto rounded-3xl p-7 text-center font-display text-[clamp(1.3rem,3vw,1.9rem)] leading-tight font-semibold wrap-anywhere backface-hidden'
  return (
    <div className="grid gap-4">
      <motion.div
        className="h-[270px] perspective-[1200px]" style={{ x, rotate: tilt }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}
        drag={touch && flipped ? 'x' : false} dragDirectionLock dragSnapToOrigin
        onDragEnd={() => {
          if (x.get() > SWIPE) onGrade('knew')
          else if (x.get() < -SWIPE) onGrade('missed')
        }}
      >
        <motion.button type="button" className="relative block size-full transform-3d" aria-label={flipped ? card.back : card.front} onClick={() => setFlipped(now => !now)} initial={false} animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', damping: 22, stiffness: 160 }}>
          <span className={`${face} bg-side text-side-ink`} aria-hidden={flipped}>{card.front}</span>
          <span className={`${face} rotate-y-180 bg-accent text-accent-ink`} aria-hidden={!flipped}>{card.back}</span>
        </motion.button>
      </motion.div>
      {flipped ? (
        <>
          <div className="grid grid-cols-3 gap-2">{GRADES.map(([grade, name]) => <button key={grade} type="button" className={`btn ${grade === 'knew' ? 'primary' : ''}`} onClick={() => onGrade(grade)}>{t(name)}</button>)}</div>
          {touch && <p className="text-[.92rem] text-muted">{t('Ou deslize: direita se acertou, esquerda se errou.')}</p>}
        </>
      ) : <p className="text-muted">{t('Responda de cabeça e toque para virar.')}</p>}
    </div>
  )
}

export default function Flashcards() {
  const { t } = useTranslation()
  const { cards } = useApp()
  const [graded, setGraded] = useState(0)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const due = cards.filter(card => card.due <= today())
  const hint = due.length ? (due.length === 1 ? t('1 card para hoje') : t('{{n}} cards para hoje', { n: due.length })) : cards.length ? t('Revisão em dia. Os próximos voltam no dia certo.') : t('Crie o primeiro card. Quanto mais você acerta, mais ele demora a voltar.')
  return (
    <div className="page">
      <PageHead title={t('Flashcards')} hint={hint} />
      <div className="cols">
        <div className="grid content-start gap-8">
          {due[0] && <Review key={`${due[0].id}-${graded}`} card={due[0]} onGrade={grade => { gradeCard(due[0], grade); setGraded(graded + 1) }} />}
          {cards.length > 0 && (
            <section>
              <h2 className="mb-1">{t('Todos os cards')}</h2>
              {cards.map(card => (
                <div key={card.id} className="flex items-start gap-2 border-b border-line py-2.5">
                  <div className="min-w-0 flex-1 wrap-anywhere"><b>{card.front}</b><div className="text-muted">{card.back}</div></div>
                  <button type="button" className="icon-btn" aria-label={t('Apagar {{item}}', { item: card.front })} onClick={() => updateWithUndo(t('Card apagado'), draft => { draft.cards = draft.cards.filter(other => other.id !== card.id) })}><X /></button>
                </div>
              ))}
            </section>
          )}
        </div>
        <form className="panel grid content-start gap-4 self-start" onSubmit={event => {
          event.preventDefault()
          update(draft => { draft.cards.push({ id: newId(), front: front.trim(), back: back.trim(), due: today(), interval: 0 }) })
          setFront('')
          setBack('')
        }}>
          <h2>{t('Novo card')}</h2>
          <label className="label">{t('Pergunta')}<textarea required rows={2} className="field" value={front} onChange={event => setFront(event.target.value)} /></label>
          <label className="label">{t('Resposta')}<textarea required rows={2} className="field" value={back} onChange={event => setBack(event.target.value)} /></label>
          <button className="btn primary"><Plus />{t('Criar')}</button>
        </form>
      </div>
    </div>
  )
}
