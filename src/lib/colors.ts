const channels = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))

function luminance(hex: string) {
  const [r, g, b] = channels(hex)
    .map(v => v / 255)
    .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export const readableOn = (hex: string) =>
  contrast(hex, '#ffffff') >= contrast(hex, '#111111') ? '#ffffff' : '#111111'

function toHsl(hex: string): [number, number, number] {
  const [r, g, b] = channels(hex).map(v => v / 255)
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  const light = max - delta / 2
  if (!delta) return [0, 0, light * 100]
  const hue = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4
  return [(hue * 60 + 360) % 360, (delta / (1 - Math.abs(2 * light - 1))) * 100, light * 100]
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export function fromHsl(hue: number, saturation: number, lightness: number) {
  const h = (hue + 360) % 360
  const s = clamp(saturation, 0, 100) / 100
  const l = clamp(lightness, 4, 97) / 100
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    const value = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(255 * value).toString(16).padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

export type Harmony = 'analogous' | 'complementary' | 'triad' | 'mono'

/** Deslocamentos de matiz, saturação e luz em relação à cor base. */
const SHIFTS: Record<Harmony, [number, number, number][]> = {
  analogous: [[-40, 0, 22], [-20, 0, 8], [0, 0, 0], [20, 0, -10], [40, 0, -24]],
  complementary: [[0, 0, 30], [0, 0, 0], [0, 0, -22], [180, 0, 0], [180, -10, 28]],
  triad: [[0, 0, 30], [0, 0, 0], [120, 0, 0], [240, 0, 0], [240, 0, -22]],
  mono: [[0, -10, 42], [0, -5, 22], [0, 0, 0], [0, 0, -14], [0, 0, -28]],
}

export const HARMONIES = Object.keys(SHIFTS) as Harmony[]

export function buildPalette(base: string, harmony: Harmony) {
  const [h, s, l] = toHsl(base)
  return SHIFTS[harmony].map(([dh, ds, dl]) => (dh || ds || dl ? fromHsl(h + dh, s + ds, l + dl) : base))
}

export const randomColor = () => fromHsl(Math.random() * 360, 55 + Math.random() * 35, 42 + Math.random() * 16)
