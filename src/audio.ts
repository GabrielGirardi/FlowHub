import { useSyncExternalStore } from 'react'
import { msg } from '@/lib/i18nMark'

/** Sons sintetizados no navegador, mais a rádio Chillhop por streaming. */
export const SOUNDS = {
  rain: msg('Chuva'),
  sea: msg('Mar'),
  wind: msg('Vento'),
  fire: msg('Fogueira'),
  deep: msg('Ruído grave'),
  radio: msg('Rádio Chillhop'),
}
export type SoundId = keyof typeof SOUNDS

const RADIO_URL = 'https://streams.fluxfm.de/Chillhop/mp3-320/streams.fluxfm.de/'
const FILTERS: Record<Exclude<SoundId, 'radio'>, [BiquadFilterType, number]> = {
  rain: ['highpass', 900], sea: ['lowpass', 900], wind: ['lowpass', 500], fire: ['lowpass', 5000], deep: ['lowpass', 400],
}

let context: AudioContext | null = null
let radio: HTMLAudioElement | null = null
const gains = new Map<SoundId, GainNode>()
let levels: Partial<Record<SoundId, number>> = {}
let radioFailed = false
const listeners = new Set<() => void>()

function fillNoise(id: SoundId, data: Float32Array) {
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    if (id === 'rain') data[i] = white * 0.35
    else if (id === 'fire') {
      last = Math.random() < 0.00025 ? 1 : last * 0.992
      data[i] = white * last * 0.8 + white * 0.012
    } else {
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.2
    }
  }
}

function buildNoise(ctx: AudioContext, id: Exclude<SoundId, 'radio'>) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate)
  fillNoise(id, buffer.getChannelData(0))
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const filter = ctx.createBiquadFilter()
  ;[filter.type, filter.frequency.value] = FILTERS[id]
  const swell = ctx.createGain()
  const gain = ctx.createGain()
  gain.gain.value = 0
  source.connect(filter).connect(swell).connect(gain).connect(ctx.destination)
  if (id === 'sea' || id === 'wind') {
    const wave = ctx.createOscillator()
    const depth = ctx.createGain()
    wave.frequency.value = id === 'sea' ? 0.11 : 0.07
    depth.gain.value = 0.45
    swell.gain.value = 0.55
    wave.connect(depth).connect(swell.gain)
    wave.start()
  }
  source.start()
  gains.set(id, gain)
  return gain
}

function playRadio(level: number) {
  if (!level) return radio?.pause()
  if (!radio) {
    radio = new Audio(RADIO_URL)
    radio.onerror = () => {
      radioFailed = true
      radio = null
      setLevel('radio', 0)
    }
  }
  radio.volume = level / 100
  if (radio.paused) {
    radioFailed = false
    void radio.play().catch(() => {})
  }
}

export function setLevel(id: SoundId, level: number) {
  levels = { ...levels, [id]: level }
  if (id === 'radio') playRadio(level)
  else if (level || gains.has(id)) {
    context ??= new AudioContext()
    void context.resume()
    const gain = gains.get(id) ?? buildNoise(context, id)
    gain.gain.setTargetAtTime((level / 100) * 0.7, context.currentTime, 0.15)
  }
  listeners.forEach(listener => listener())
}

export const silence = () => (Object.keys(levels) as SoundId[]).forEach(id => setLevel(id, 0))

/** Navegadores só liberam áudio em um toque, e o aviso final toca sem nenhum. */
export function wakeAudio() {
  try {
    context ??= new AudioContext()
    void context.resume()
  } catch {
    // Sem saída de áudio, o aviso visual basta.
  }
}

export function chime() {
  try {
    context ??= new AudioContext()
    const ctx = context
    ;[523, 659, 784].forEach((frequency, i) => {
      const tone = ctx.createOscillator()
      const gain = ctx.createGain()
      const at = ctx.currentTime + i * 0.18
      tone.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(0.16, at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1)
      tone.connect(gain).connect(ctx.destination)
      tone.start(at)
      tone.stop(at + 1.2)
    })
  } catch {
    // Sem saída de áudio, o aviso visual basta.
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
export const useLevels = () => useSyncExternalStore(subscribe, () => levels)
export const useRadioFailed = () => useSyncExternalStore(subscribe, () => radioFailed)
