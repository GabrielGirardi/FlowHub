/** Dia local no formato AAAA-MM-DD. */
export type DateKey = string

export const dateKey = (date = new Date()): DateKey =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export function dayOffset(offset: number, from = new Date()): DateKey {
  const date = new Date(from)
  date.setDate(date.getDate() + offset)
  return dateKey(date)
}

export const today = () => dayOffset(0)

/** Ao meio-dia, para que horário de verão não troque o dia. */
export const parseDateKey = (key: DateKey) => new Date(`${key}T12:00:00`)
