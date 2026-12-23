import { dayOffset } from '@/lib/dates'
import { update } from './store'
import type { Flashcard } from './types'

export type Grade = 'missed' | 'almost' | 'knew'

/** Errou volta hoje, quase volta amanhã, acertou pouco mais que dobra o intervalo. */
export const nextInterval = (interval: number, grade: Grade) =>
  grade === 'missed' ? 0 : grade === 'almost' ? 1 : Math.max(2, Math.round(interval * 2.2))

export function gradeCard(card: Flashcard, grade: Grade) {
  const interval = nextInterval(card.interval, grade)
  const graded = { ...card, interval, due: dayOffset(interval) }
  update(draft => {
    draft.cards = [...draft.cards.filter(other => other.id !== card.id), graded]
  })
}
