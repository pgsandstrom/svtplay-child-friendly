// Client for SVT Play's own (undocumented) APIs. Both allow CORS from any origin.

import { stripHighlight } from "./text.ts"

const GRAPHQL_URL = "https://api.svt.se/contento/graphql?ua=svtplaywebb-play-render-prod-client"
const VIDEO_URL = "https://api.svt.se/video/"

export type SvtImage = { id: string; changed: number }

export type SearchHit =
  | { kind: "show"; key: string; title: string; image: SvtImage; slug: string }
  | { kind: "video"; key: string; title: string; image: SvtImage; videoSvtId: string }

export type Episode = { videoSvtId: string; title: string; image: SvtImage }

/** An episode with what's needed to work out the real playback order */
export type SeasonEpisode = Episode & { number: number | null; publishedAt: number | null }

type Season = { id: string; name: string; episodes: Episode[] }

export type Show = { title: string; seasons: Season[] }

export type Video = {
  programTitle: string
  episodeTitle: string
  hlsUrl: string
  /** All episodes in this one's season, in SVT's order; empty for films and clips */
  season: SeasonEpisode[]
  /** Seconds into the video where the credits start, when SVT knows it */
  creditsAt: number | null
}

/** Searches kids content only. Clips and other extras are left out. */
export async function searchKids(query: string, signal: AbortSignal): Promise<SearchHit[]> {
  const data = await graphql<SearchResponse>(SEARCH_QUERY, { query }, signal)
  const hits = data.searchPage.flat?.hits ?? []
  return hits.flatMap(({ teaser }): SearchHit[] => {
    if (teaser == null) {
      return []
    }
    const { item } = teaser
    const base = { key: item.id, title: stripHighlight(teaser.heading), image: teaser.image }
    if (SHOW_TYPES.has(item.__typename)) {
      return [{ ...base, kind: "show", slug: slugFromPath(item.urls.svtplay) }]
    }
    if (VIDEO_TYPES.has(item.__typename)) {
      return [{ ...base, kind: "video", videoSvtId: item.videoSvtId }]
    }
    return []
  })
}

export async function fetchShow(slug: string, signal: AbortSignal): Promise<Show> {
  const data = await graphql<ShowResponse>(SHOW_QUERY, { path: `/${slug}` }, signal)
  const page = data.detailsPageByPath
  if (page == null) {
    throw new Error(`Hittade inte programmet "${slug}"`)
  }
  return {
    title: page.heading,
    seasons: page.associatedContent.map((selection) => ({
      id: selection.id,
      name: selection.name,
      episodes: selection.items.map((teaser) => ({
        videoSvtId: teaser.item.videoSvtId,
        title: teaser.heading,
        image: teaser.image,
      })),
    })),
  }
}

export async function fetchVideo(videoSvtId: string, signal: AbortSignal): Promise<Video> {
  const [stream, page] = await Promise.all([
    fetchStream(videoSvtId, signal),
    graphql<PlayerResponse>(PLAYER_QUERY, { id: videoSvtId }, signal),
  ])
  const { playQueue, whenToDisplaySkipToNext } = page.playerPage
  return {
    ...stream,
    season: seasonOf(videoSvtId, playQueue.selections),
    creditsAt: whenToDisplaySkipToNext,
  }
}

export function imageUrl(image: SvtImage, width: 400 | 800 | 1200): string {
  return `https://www.svtstatic.se/image/custom/${width}/${image.id}/${image.changed}`
}

async function fetchStream(
  videoSvtId: string,
  signal: AbortSignal,
): Promise<Pick<Video, "programTitle" | "episodeTitle" | "hlsUrl">> {
  const response = await fetch(VIDEO_URL + encodeURIComponent(videoSvtId), { signal })
  if (response.status === 404) {
    throw new Error("Avsnittet finns inte längre")
  }
  if (!response.ok) {
    throw new Error(`Video-API svarade ${response.status}`)
  }
  const data = (await response.json()) as VideoResponse
  const references = data.videoReferences ?? []
  const hls =
    references.find((ref) => ref.format === "hls-cmaf-avc") ??
    references.find((ref) => ref.format === "hls")
  if (hls == null) {
    throw new Error("Avsnittet går inte att spela (ingen HLS-ström)")
  }
  return { programTitle: data.programTitle, episodeTitle: data.episodeTitle, hlsUrl: hls.url }
}

type PlayerSelection = PlayerResponse["playerPage"]["playQueue"]["selections"][number]

/** The season containing the video. `include` is ignored here, so clips and related come too. */
function seasonOf(videoSvtId: string, selections: PlayerSelection[]): SeasonEpisode[] {
  const season = selections.find(
    (selection) =>
      SEASON_TYPES.has(selection.selectionType) &&
      selection.items.some((teaser) => teaser.item.videoSvtId === videoSvtId),
  )
  return (season?.items ?? []).flatMap((teaser): SeasonEpisode[] => {
    const { item } = teaser
    if (item.videoSvtId == null || item.episode?.__typename !== "Episode") {
      return []
    }
    return [
      {
        videoSvtId: item.videoSvtId,
        title: teaser.heading,
        image: teaser.image,
        number: item.episode.number ?? null,
        publishedAt: item.episode.validFrom == null ? null : Date.parse(item.episode.validFrom),
      },
    ]
  })
}

const SEASON_TYPES = new Set(["season", "productionPeriod"])
const SHOW_TYPES = new Set(["KidsTvShow", "TvShow", "TvSeries"])
const VIDEO_TYPES = new Set(["Single", "Episode"])

const SEARCH_QUERY = `
query Search($query: String) {
  searchPage(query: $query, onlyChildContent: true, searchClickHistory: [], abTestVariants: [], history: [], favorites: []) {
    flat {
      hits {
        teaser {
          heading
          image { id changed }
          item { __typename id videoSvtId urls { svtplay } }
        }
      }
    }
  }
}`

const SHOW_QUERY = `
query Show($path: String!) {
  detailsPageByPath(path: $path, favorites: [], abTestVariants: []) {
    heading
    associatedContent(include: [productionPeriod, season], exclude: [], addExtras: []) {
      id
      name
      items {
        heading
        image { id changed }
        item { videoSvtId }
      }
    }
  }
}`

const PLAYER_QUERY = `
query Player($id: String!) {
  playerPage(playableId: $id, history: [], favorites: [], abTestVariants: []) {
    whenToDisplaySkipToNext
    playQueue {
      selections(include: [season, productionPeriod]) {
        selectionType
        items {
          heading
          image { id changed }
          item {
            ... on Variant {
              videoSvtId
              episode { __typename ... on Episode { number validFrom } }
            }
          }
        }
      }
    }
  }
}`

type SearchResponse = {
  searchPage: {
    flat: {
      hits: {
        teaser: {
          heading: string
          image: SvtImage
          item: { __typename: string; id: string; videoSvtId: string; urls: { svtplay: string } }
        } | null
      }[]
    } | null
  }
}

type ShowResponse = {
  detailsPageByPath: {
    heading: string
    associatedContent: {
      id: string
      name: string
      items: { heading: string; image: SvtImage; item: { videoSvtId: string } }[]
    }[]
  } | null
}

type PlayerResponse = {
  playerPage: {
    whenToDisplaySkipToNext: number | null
    playQueue: {
      selections: {
        selectionType: string
        items: {
          heading: string
          image: SvtImage
          // Empty for non-Variant items such as trailers
          item: {
            videoSvtId?: string
            episode?: { __typename: string; number?: number | null; validFrom?: string | null }
          }
        }[]
      }[]
    }
  }
}

type VideoResponse = {
  programTitle: string
  episodeTitle: string
  videoReferences?: { format: string; url: string }[]
}

async function graphql<T>(query: string, variables: object, signal: AbortSignal): Promise<T> {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal,
  })
  if (!response.ok) {
    throw new Error(`SVT:s API svarade ${response.status}`)
  }
  const body = (await response.json()) as { data?: T; errors?: { message: string }[] }
  if (body.errors != null && body.errors.length > 0) {
    throw new Error(body.errors.map((error) => error.message).join("\n"))
  }
  if (body.data == null) {
    throw new Error("SVT:s API svarade utan data")
  }
  return body.data
}

function slugFromPath(path: string): string {
  const slug = path.replace(/^\//, "")
  if (slug === "" || slug.includes("/")) {
    throw new Error(`Oväntad programlänk: ${path}`)
  }
  return slug
}
