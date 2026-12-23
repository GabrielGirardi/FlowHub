import { useSyncExternalStore } from 'react'
import type { WebWorkerMLCEngine } from '@mlc-ai/web-llm'
import { getState, update } from '@/store/store'
import { MODEL_IDS, type ModelId } from './models'

export type EngineStatus =
  | { kind: 'off' }
  | { kind: 'unsupported' }
  | { kind: 'loading'; model: ModelId; progress: number }
  | { kind: 'ready'; model: ModelId }
  | { kind: 'failed'; model: ModelId }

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

/** Os pesos usam meia precisão quando a placa aceita, que gasta menos memória. */
async function buildName(model: ModelId) {
  const adapter = await gpu?.requestAdapter()
  if (!adapter) return null
  return `${model}-q4${adapter.features.has('shader-f16') ? 'f16' : 'f32'}_1-MLC`
}

/** Rejeita quando o motor atual é desligado ou o worker quebra, para nenhuma espera ficar presa. */
let stopped: Promise<never> = Promise.reject(new Error('IA local desligada'))
let stop: (reason: Error) => void = () => {}
stopped.catch(() => {})

function shutdown() {
  stop(new Error('IA local desligada'))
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
  if (status.kind === 'loading' || status.kind === 'unsupported') return
  const mine = prepare()
  const current = () => stopped === mine
  publish({ kind: 'loading', model, progress: 0 })
  try {
    const build = await buildName(model)
    if (!current()) return
    if (!build) return publish({ kind: 'unsupported' })
    const { CreateWebWorkerMLCEngine } = await import('@mlc-ai/web-llm')
    if (!current()) return
    worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    worker.addEventListener('error', () => stop(new Error('O worker da IA local não abriu')))
    engine = await Promise.race([mine, CreateWebWorkerMLCEngine(worker, build, {
      initProgressCallback: report => {
        if (current() && status.kind === 'loading') publish({ ...status, progress: report.progress })
      },
    })])
    update(draft => {
      draft.aiModel = model
    })
    publish({ kind: 'ready', model })
    for (const other of MODEL_IDS) if (other !== model) void deleteFiles(other).catch(() => {})
  } catch (error) {
    if (!current() || engineStatus().kind !== 'loading') return
    console.error('Falha ao ligar a IA local', error)
    shutdown()
    publish({ kind: 'failed', model })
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
