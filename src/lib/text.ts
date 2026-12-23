export const newId = () => crypto.randomUUID().slice(0, 8)

export function summarize(body: string) {
  const prose = body.split('\n').filter(line => line.trim() && !/^\s*[-*]/.test(line)).join(' ')
  return (prose.match(/[^.!?]+[.!?]*/g) ?? []).slice(0, 2).join('').trim()
}

export const listItems = (body: string) =>
  body.split('\n').map(line => line.match(/^\s*[-*]\s*(\S.*)$/)?.[1]).filter((item): item is string => !!item)

export const youtubeId = (link: string) =>
  link.match(/(?:v=|youtu\.be\/|shorts\/|live\/|embed\/)([\w-]{11})/)?.[1] ?? null

export const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
