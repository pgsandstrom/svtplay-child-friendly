import type { AsyncState } from "./hooks"

/** Loading/error placeholder for pages that fetch data. */
export function Status({ state }: { state: Exclude<AsyncState<unknown>, { status: "done" }> }) {
  if (state.status === "loading") {
    return <p className="message">Laddar…</p>
  }
  return <p className="message message--error">{state.error.message}</p>
}
