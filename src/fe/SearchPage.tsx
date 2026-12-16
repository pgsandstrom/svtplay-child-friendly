import { useSearchParams } from "wouter"

import { searchKids } from "../svt/api"
import { Card, CardGrid } from "./Card"
import { useAsync, useDebounced } from "./hooks"
import { Status } from "./Status"

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = useDebounced((searchParams.get("q") ?? "").trim(), 300)

  if (query === "") {
    return <p className="message">Skriv i rutan för att söka efter ett program.</p>
  }
  return <SearchResults key={query} query={query} />
}

function SearchResults({ query }: { query: string }) {
  const state = useAsync((signal) => searchKids(query, signal), query)

  if (state.status !== "done") {
    return <Status state={state} />
  }
  if (state.value.length === 0) {
    return <p className="message">Hittade inget som heter &quot;{query}&quot;.</p>
  }
  return (
    <CardGrid>
      {state.value.map((hit) => (
        <Card
          key={hit.key}
          href={hit.kind === "show" ? `/program/${hit.slug}` : `/spela/${hit.videoSvtId}`}
          title={hit.title}
          image={hit.image}
          badge={hit.badge}
        />
      ))}
    </CardGrid>
  )
}
