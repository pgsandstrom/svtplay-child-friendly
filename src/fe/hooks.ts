import { useEffect, useEffectEvent, useRef, useState } from "react"

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "done"; value: T }
  | { status: "error"; error: Error }

/** Runs `load` whenever `key` changes, aborting the previous run. */
export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, key: string): AsyncState<T> {
  // Tagged with the key it belongs to, so a stale result reads as loading without resetting state
  const [result, setResult] = useState<{ key: string; state: AsyncState<T> } | null>(null)
  const runLoad = useEffectEvent(load)

  useEffect(() => {
    const controller = new AbortController()
    runLoad(controller.signal).then(
      (value) => setResult({ key, state: { status: "done", value } }),
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ key, state: { status: "error", error: toError(error) } })
        }
      },
    )
    return () => controller.abort()
  }, [key])

  return result?.key === key ? result.state : { status: "loading" }
}

export function useDebounced<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timeout)
  }, [value, delayMs])
  return debounced
}

/** True once `ms` has passed since the last `wake()` call (or since mount). */
export function useIdle(ms: number): [idle: boolean, wake: () => void] {
  const [idle, setIdle] = useState(false)
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    timeout.current = setTimeout(() => setIdle(true), ms)
    return () => clearTimeout(timeout.current)
  }, [ms])

  function wake() {
    setIdle(false)
    clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setIdle(true), ms)
  }

  return [idle, wake]
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}
