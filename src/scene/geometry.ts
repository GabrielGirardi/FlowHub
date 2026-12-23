/** Sobra lateral das camadas, para o deslocamento de paralaxe não abrir frestas. */
export const BLEED = 40

const RIDGES = [
  (u: number) => 0.6 - 0.1 * Math.sin(u * 5 + 0.6) - 0.04 * Math.sin(u * 13),
  (u: number) => 0.73 - 0.06 * Math.sin(u * 6 + 3) - 0.025 * Math.sin(u * 17 + 1),
  (u: number) => 0.84 - 0.04 * Math.sin(u * 4.2 + 5) - 0.012 * Math.sin(u * 13),
]

export const ridgeY = (layer: number, x: number, height: number) => height * RIDGES[layer](x / 900)

export function ridgePath(layer: number, width: number, height: number) {
  let path = `M${-BLEED} ${height + BLEED}`
  for (let x = -BLEED; x <= width + BLEED + 12; x += 12) path += `L${x} ${ridgeY(layer, x, height).toFixed(1)}`
  return `${path}V${height + BLEED}z`
}

export function riverPath(width: number, height: number) {
  const x = width * 0.7
  const y = ridgeY(2, x, height) + 1
  const w = (part: number) => (x + width * part).toFixed(1)
  const h = (part: number) => (y + height * part).toFixed(1)
  const bottom = height + BLEED
  return `M${x} ${y}C${w(0.07)} ${h(0.03)} ${w(-0.12)} ${h(0.05)} ${w(-0.07)} ${h(0.09)}S${w(-0.16)} ${height} ${w(-0.2)} ${bottom}H${w(0.02)}C${w(0.05)} ${height} ${w(0.01)} ${h(0.1)} ${w(0.015)} ${h(0.07)}S${w(0.06)} ${h(0.03)} ${x} ${y}z`
}

export const MAX_TREES = 34

/** Espalha pela razão áurea, fora do rio. A posição de cada árvore nunca muda. */
export function treeSpot(index: number, width: number, height: number) {
  const river = width * 0.7
  let x = ((index * 0.381966 + 0.06) % 1) * width
  if (x > river - width * 0.17 && x < river + width * 0.05) x = (x + width * 0.24) % width
  const row = index % 3
  return { x, y: ridgeY(2, x, height) + 4 + row * height * 0.035, scale: (height / 480) * (1 + row * 0.175) }
}

/** Do nascer (0) ao pôr (1). Em telas estreitas o arco fica à direita do relógio. */
export function sunSpot(progress: number, width: number, height: number) {
  const p = 0.17 + 0.8 * Math.min(1, Math.max(0, progress))
  const narrow = width < 640
  return {
    x: width * ((narrow ? 0.72 : 0.5) + (narrow ? 0.2 : 0.46) * p),
    y: height * (0.6 - (narrow ? 0.47 : 0.44) * Math.sin(Math.PI * p)),
  }
}

export interface Building {
  x: number
  y: number
  width: number
  windows: { x: number; y: number; lit: boolean }[]
}

export function buildings(layer: number, width: number, height: number): Building[] {
  const unit = ([54, 68, 92][layer] * height) / 480
  const list: Building[] = []
  for (let i = 0; i * unit < width + BLEED * 2; i++) {
    const tall = height * ([0.3, 0.24, 0.16][layer] + ((i * 7 + layer * 5) % 5) * [0.045, 0.04, 0.026][layer])
    const x = i * unit - BLEED
    const y = height - tall
    const windows = layer === 0 ? [] : [0, 1, 2].flatMap(col => [0, 1, 2].map(row => ({
      x: x + unit * (0.13 + col * 0.22),
      y: y + tall * (0.12 + row * 0.25),
      lit: layer === 1 && (i + col * 2 + row * 3) % 5 === 0,
    })))
    list.push({ x, y, width: unit, windows })
  }
  return list
}
