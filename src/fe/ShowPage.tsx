import "./ShowPage.scss"
import { useParams } from "wouter"

import { fetchShow } from "../svt/api"
import { Card, CardGrid } from "./Card"
import { useAsync } from "./hooks"
import { Status } from "./Status"

export function ShowPage() {
  const { slug } = useParams<{ slug: string }>()
  const state = useAsync((signal) => fetchShow(slug, signal), slug)

  if (state.status !== "done") {
    return <Status state={state} />
  }
  const show = state.value
  return (
    <>
      <h1 className="show__title">{show.title}</h1>
      {show.seasons.length === 0 && <p className="message">Det finns inga avsnitt just nu.</p>}
      {show.seasons.map((season) => (
        <section key={season.id}>
          {show.seasons.length > 1 && <h2 className="show__season">{season.name}</h2>}
          <CardGrid>
            {season.episodes.map((episode) => (
              <Card
                key={episode.videoSvtId}
                href={`/spela/${episode.videoSvtId}`}
                title={episode.title}
                image={episode.image}
                duration={episode.duration}
                lastEpisodeHref={`/spela/${episode.videoSvtId}?sista`}
              />
            ))}
          </CardGrid>
        </section>
      ))}
    </>
  )
}
