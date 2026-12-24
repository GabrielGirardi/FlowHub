/** Sem nenhum byte por este tempo, a conexão é refeita de onde parou. */
export const STALL_MS = 20_000
/** Desiste quando nenhum dos arquivos recebe nada por este tempo. */
export const GIVE_UP_MS = 120_000
const LANES = 4

export class DownloadError extends Error {
  constructor(readonly reason: 'network' | 'storage') {
    super(`Download da IA parou: ${reason}`)
  }
}

export interface DownloadProgress {
  received: number
  total: number
  /** A conexão caiu e estamos tentando de novo. */
  retrying: boolean
}

interface File {
  url: string
  scope: string
  bytes?: number
}

const wait = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const id = setTimeout(resolve, ms)
  signal.addEventListener('abort', () => { clearTimeout(id); reject(signal.reason) }, { once: true })
})

/**
 * Baixa um arquivo em pedaços e retoma com `Range` quando a conexão cai ou emudece.
 * `line` é dividida entre os downloads: um arquivo sem sorte não derruba os que avançam.
 */
export async function fetchResuming(url: string, signal: AbortSignal, onBytes: (delta: number) => void, onRetry: () => void, line = { aliveAt: Date.now() }) {
  let parts: Uint8Array<ArrayBuffer>[] = []
  let size = 0
  for (let failures = 0; ;) {
    signal.throwIfAborted()
    const attempt = new AbortController()
    const abort = () => attempt.abort()
    signal.addEventListener('abort', abort)
    let stall = setTimeout(abort, STALL_MS)
    try {
      const response = await fetch(url, { signal: attempt.signal, headers: size ? { Range: `bytes=${size}-` } : {} })
      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`)
      if (size && response.status !== 206) {
        onBytes(-size)
        parts = []
        size = 0
      }
      const reader = response.body.getReader()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return { parts, size }
        clearTimeout(stall)
        stall = setTimeout(abort, STALL_MS)
        parts.push(value)
        size += value.length
        failures = 0
        line.aliveAt = Date.now()
        onBytes(value.length)
      }
    } catch {
      signal.throwIfAborted()
      failures++
      if (Date.now() - line.aliveAt >= GIVE_UP_MS) throw new DownloadError('network')
      onRetry()
      await wait(Math.min(1000 * 2 ** failures, 15_000), signal)
    } finally {
      clearTimeout(stall)
      signal.removeEventListener('abort', abort)
    }
  }
}

/**
 * Põe os arquivos do modelo no cache que o WebLLM lê.
 * O WebLLM também sabe baixar, mas só avisa quando um arquivo inteiro termina (o maior tem 254 MB) e espera para sempre se a rede cair.
 */
export async function downloadModel(record: { model: string; model_lib: string }, signal: AbortSignal, onProgress: (progress: DownloadProgress) => void) {
  const base = `${record.model}/resolve/main/`
  let received = 0
  let total = 0
  let retrying = false
  const line = { aliveAt: Date.now() }
  const report = () => onProgress({ received, total, retrying })

  const save = async ({ url, scope, bytes }: File) => {
    const cache = await caches.open(scope)
    const saved = await cache.match(url)
    if (saved) {
      received += bytes ?? 0
      report()
      return saved
    }
    const { parts, size } = await fetchResuming(url, signal, delta => {
      retrying = false
      if (bytes) received += delta
      report()
    }, () => {
      retrying = true
      report()
    }, line)
    if (bytes && size !== bytes) throw new DownloadError('network')
    signal.throwIfAborted()
    const response = new Response(new Blob(parts), { headers: { 'Content-Length': String(size) } })
    await cache.put(url, response.clone()).catch(() => { throw new DownloadError('storage') })
    return response
  }

  const list = await save({ url: `${base}tensor-cache.json`, scope: 'webllm/model' })
  const { records } = await list.json() as { records: { dataPath: string; nbytes: number }[] }
  total = records.reduce((sum, item) => sum + item.nbytes, 0)
  report()

  const queue: File[] = [
    { url: `${base}mlc-chat-config.json`, scope: 'webllm/config' },
    { url: record.model_lib, scope: 'webllm/wasm' },
    { url: `${base}tokenizer.json`, scope: 'webllm/model' },
    ...records.map(({ dataPath, nbytes }) => ({ url: base + dataPath, scope: 'webllm/model', bytes: nbytes })),
  ]
  const lane = async () => {
    for (let file = queue.shift(); file; file = queue.shift()) await save(file)
  }
  await Promise.all(Array.from({ length: LANES }, lane))
}
