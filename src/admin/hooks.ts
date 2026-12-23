import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { getSession, onSessionChange } from './api'

export function useSession() {
  return useSyncExternalStore(onSessionChange, getSession, getSession)
}

interface AsyncState<T> {
  data: T | null
  error: string | null
  loading: boolean
}

/** Runs `load` whenever `deps` change; `reload()` runs it again. Stale responses are ignored. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null, loading: true })
  const run = useRef(0)
  const loadRef = useRef(load)

  useEffect(() => {
    loadRef.current = load
  })

  const reload = useCallback(() => {
    const id = ++run.current
    setState((s) => ({ ...s, loading: true, error: null }))
    loadRef
      .current()
      .then((data) => {
        if (id === run.current) setState({ data, error: null, loading: false })
      })
      .catch((err: unknown) => {
        if (id === run.current)
          setState((s) => ({ ...s, loading: false, error: err instanceof Error ? err.message : 'Something went wrong' }))
      })
  }, [])

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { ...state, reload, setData: (data: T) => setState((s) => ({ ...s, data })) }
}

export function useDebounced<T>(value: T, delay = 350) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}
