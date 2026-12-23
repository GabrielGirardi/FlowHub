import { today } from '@/lib/dates'
import { update } from './store'

export const setCups = (count: number) => update(draft => { draft.water.cups[today()] = Math.max(0, count) })
