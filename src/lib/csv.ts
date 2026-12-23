export type Row = Record<string, string | number>

const cell = (value: string | number) => {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const toCsv = (rows: Row[]) =>
  rows.length ? [Object.keys(rows[0]).join(','), ...rows.map(row => Object.values(row).map(cell).join(','))].join('\n') : ''
