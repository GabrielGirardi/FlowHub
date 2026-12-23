import { useCallback, useEffect, useState } from 'react'

export type Remote<T> = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; data: T }

/** Busca ao montar e a cada `reload`. `load` precisa ser estável. */
export function useRemote<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<Remote<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const abort = new AbortController()
    setState({ status: 'loading' })
    load(abort.signal).then(
      data => !abort.signal.aborted && setState({ status: 'ready', data }),
      () => !abort.signal.aborted && setState({ status: 'failed' }),
    )
    return () => abort.abort()
  }, [load, attempt])
  return { state, reload: useCallback(() => setAttempt(now => now + 1), []) }
}

export async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`${response.status} em ${url}`)
  return response.json()
}
