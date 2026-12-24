import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { DownloadError, fetchResuming, GIVE_UP_MS, STALL_MS } from '@/ai/download'

const bytes = (...values: number[]) => new Uint8Array(values)
/** Resposta que entrega os pedaços e depois termina, cai ou emudece. */
function reply(status: number, chunks: Uint8Array[], end: 'close' | 'drop' | 'hang', signal?: AbortSignal | null) {
  const queue = [...chunks]
  const read = () => {
    const value = queue.shift()
    if (value) return Promise.resolve({ done: false, value })
    if (end === 'close') return Promise.resolve({ done: true })
    if (end === 'drop') return Promise.reject(new TypeError('network error'))
    return new Promise((_, reject) => signal?.addEventListener('abort', () => reject(new Error('aborted'))))
  }
  return { ok: true, status, body: { getReader: () => ({ read }) } } as unknown as Response
}
const fetchMock = vi.fn<typeof fetch>()
const joined = ({ parts }: { parts: Uint8Array[] }) => parts.flatMap(part => [...part])

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', fetchMock.mockReset())
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it.each(['drop', 'hang'] as const)('retoma de onde parou quando a conexão faz %s', async end => {
  fetchMock.mockImplementationOnce(async (_, init) => reply(200, [bytes(1, 2)], end, init?.signal)).mockImplementationOnce(async () => reply(206, [bytes(3)], 'close'))
  const retry = vi.fn()
  const result = fetchResuming('u', new AbortController().signal, () => {}, retry)
  await vi.advanceTimersByTimeAsync(STALL_MS + 3000)
  expect(joined(await result)).toEqual([1, 2, 3])
  expect(fetchMock.mock.calls[1][1]?.headers).toEqual({ Range: 'bytes=2-' })
  expect(retry).toHaveBeenCalledOnce()
})

it('recomeça sem duplicar bytes se o servidor ignora a retomada', async () => {
  fetchMock.mockResolvedValueOnce(reply(200, [bytes(1, 2)], 'drop')).mockResolvedValueOnce(reply(200, [bytes(1, 2), bytes(3)], 'close'))
  let received = 0
  const result = fetchResuming('u', new AbortController().signal, delta => { received += delta }, () => {})
  await vi.advanceTimersByTimeAsync(3000)
  expect(joined(await result)).toEqual([1, 2, 3])
  expect(received).toBe(3)
})

it('desiste com erro de rede em vez de esperar para sempre', async () => {
  fetchMock.mockRejectedValue(new TypeError('offline'))
  const result = expect(fetchResuming('u', new AbortController().signal, () => {}, () => {})).rejects.toBeInstanceOf(DownloadError)
  await vi.advanceTimersByTimeAsync(GIVE_UP_MS + 20_000)
  await result
})

it('cancelar para na hora, sem tentar de novo', async () => {
  fetchMock.mockImplementation(async (_, init) => reply(200, [bytes(1)], 'hang', init?.signal))
  const cancel = new AbortController()
  const result = expect(fetchResuming('u', cancel.signal, () => {}, () => {})).rejects.toThrow()
  await vi.advanceTimersByTimeAsync(10)
  cancel.abort()
  await result
  expect(fetchMock).toHaveBeenCalledOnce()
})

it('não desiste de um arquivo enquanto outro recebe dados', async () => {
  fetchMock.mockRejectedValue(new TypeError('offline'))
  const line = { aliveAt: Date.now() }
  const failed = vi.fn()
  const cancel = new AbortController()
  void fetchResuming('u', cancel.signal, () => {}, () => {}, line).catch(failed)
  for (let i = 0; i < 10; i++) {
    await vi.advanceTimersByTimeAsync(GIVE_UP_MS / 4)
    line.aliveAt = Date.now()
  }
  expect(failed).not.toHaveBeenCalled()
  cancel.abort()
})
