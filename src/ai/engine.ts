import { useSyncExternalStore } from 'react'
import type { WebWorkerMLCEngine } from '@mlc-ai/web-llm'
import { getState, update } from '@/store/store'
import { DownloadError, downloadModel, type DownloadProgress } from './download'
import { MODEL_IDS, type ModelId } from './models'

export type EngineStatus =
  | { kind: 'off' }
  | { kind: 'unsupported' }
  | { kind: 'loading'; model: ModelId; download: DownloadProgress }
  | { kind: 'starting'; model: ModelId }
  | { kind: 'ready'; model: ModelId }
  | { kind: 'failed'; model: ModelId; reason: 'network' | 'storage' | 'device' }

export interface Turn {
  role: 'system' | 'user' | 'assistant'
  content: string
}

// `navigator.gpu` ainda não faz parte da biblioteca DOM do TypeScript.
interface Gpu {
  requestAdapter(): Promise<{ features: ReadonlySet<string> } | null>
}
const gpu = (navigator as Navigator & { gpu?: Gpu }).gpu

let status: EngineStatus = gpu ? { kind: 'off' } : { kind: 'unsupported' }
let engine: WebWorkerMLCEngine | null = null
let worker: Worker | null = null
const listeners = new Set<() => void>()

function publish(next: EngineStatus) {
  status = next
  listeners.forEach(listener => listener())
}

export const engineStatus = () => status

/** Tempo sem notícia da placa de vídeo até considerar que ela travou. */
const DEVICE_MS = 120_000

/** Os pesos usam meia precisão quando a placa aceita, que gasta menos memória. */
async function buildName(model: ModelId) {
  const adapter = await gpu?.requestAdapter()
  if (!adapter) return null
  return `${model}-q4${adapter.features.has('shader-f16') ? 'f16' : 'f32'}_1-MLC`
}

/** Rejeita quando o motor atual é desligado ou o worker quebra, para nenhuma espera ficar presa. */
let stopped: Promise<never> = Promise.reject(new Error('IA local desligada'))
let stop: (reason: Error) => void = () => {}
let downloading = new AbortController()
stopped.catch(() => {})

function shutdown() {
  stop(new Error('IA local desligada'))
  downloading.abort()
  worker?.terminate()
  worker = null
  engine = null
}

function prepare() {
  shutdown()
  stopped = new Promise((_, reject) => {
    stop = reject
  })
  stopped.catch(() => {})
  return stopped
}

async function deleteFiles(model: ModelId) {
  const build = await buildName(model)
  if (!build) return
  const { deleteModelAllInfoInCache } = await import('@mlc-ai/web-llm')
  await deleteModelAllInfoInCache(build)
}

export async function enableModel(model: ModelId) {
  if (status.kind === 'loading' || status.kind === 'starting' || status.kind === 'unsupported') return
  const mine = prepare()
  const current = () => stopped === mine
  downloading = new AbortController()
  const { signal } = downloading
  let silence: ReturnType<typeof setTimeout> | undefined
  const expectDevice = () => {
    clearTimeout(silence)
    silence = setTimeout(() => stop(new Error('A placa de vídeo não respondeu')), DEVICE_MS)
  }
  publish({ kind: 'loading', model, download: { received: 0, total: 0, retrying: false } })
  try {
    expectDevice()
    const build = await Promise.race([mine, buildName(model)])
    clearTimeout(silence)
    if (!current()) return
    if (!build) return publish({ kind: 'unsupported' })
    const { CreateWebWorkerMLCEngine, prebuiltAppConfig } = await import('@mlc-ai/web-llm')
    if (!current()) return
    const record = prebuiltAppConfig.model_list.find(item => item.model_id === build)
    if (!record) throw new Error(`Modelo desconhecido: ${build}`)

    let shown = 0
    await downloadModel(record, signal, download => {
      const now = Date.now()
      if (!current() || (now - shown < 200 && !download.retrying)) return
      shown = now
      publish({ kind: 'loading', model, download })
    })
    if (!current()) return

    publish({ kind: 'starting', model })
    expectDevice()
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.addEventListener('error', () => stop(new Error('O worker da IA local não abriu')))
    engine = await Promise.race([mine, CreateWebWorkerMLCEngine(worker, build, { initProgressCallback: expectDevice })])
    update(draft => {
      draft.aiModel = model
    })
    publish({ kind: 'ready', model })
    for (const other of MODEL_IDS) if (other !== model) void deleteFiles(other).catch(() => {})
  } catch (error) {
    if (!current() || !['loading', 'starting'].includes(engineStatus().kind)) return
    console.error('Falha ao ligar a IA local', error)
    shutdown()
    publish({ kind: 'failed', model, reason: error instanceof DownloadError ? error.reason : 'device' })
  } finally {
    clearTimeout(silence)
  }
}

/** Cancela o preparo. Um modelo que já estava salvo continua no aparelho. */
export async function cancelLoading(model: ModelId) {
  if (getState().aiModel !== model) return removeModel(model)
  publish({ kind: 'off' })
  shutdown()
}

export async function removeModel(model: ModelId) {
  publish({ kind: 'off' })
  shutdown()
  update(draft => {
    if (draft.aiModel === model) draft.aiModel = null
  })
  await deleteFiles(model)
}

/** Responde em partes. `onText` recebe sempre o texto completo até ali. */
export async function ask(turns: Turn[], onText: (text: string) => void) {
  if (!engine) throw new Error('IA local desligada')
  const mine = stopped
  const stream = await Promise.race([mine, engine.chat.completions.create({
    messages: turns,
    stream: true,
    max_tokens: 700,
    temperature: 0.6,
    extra_body: { enable_thinking: false },
  })])
  const chunks = stream[Symbol.asyncIterator]()
  let answer = ''
  for (;;) {
    const { done, value } = await Promise.race([mine, chunks.next()])
    if (done) break
    answer += value.choices[0]?.delta?.content ?? ''
    onText(withoutThinking(answer))
  }
  return withoutThinking(answer)
}

export const withoutThinking = (text: string) => text.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart()

export const stopAnswer = () => engine?.interruptGenerate()

export const useEngine = () =>
  useSyncExternalStore(listener => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, engineStatus)
