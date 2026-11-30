import type { SeasonEpisode } from "../svt/api"

/**
 * The episode to autoplay after `videoSvtId`, in the season's real order, or null after the
 * last one. SVT lists about half of all seasons newest first, and its own "next" follows that
 * list, so "Del 1" would be followed by an older episode instead of "Del 2".
 */
export function nextEpisode(season: SeasonEpisode[], videoSvtId: string): SeasonEpisode | null {
  const ordered = playbackOrder(season)
  const index = ordered.findIndex((episode) => episode.videoSvtId === videoSvtId)
  if (index === -1) {
    return null
  }
  return ordered[index + 1] ?? null
}

/**
 * Sorts by episode number when the numbers run cleanly up or down. Otherwise by publish date:
 * rolling seasons of daily shows mix productions (e.g. 18–32 of one, then 1–6 of the next).
 */
export function playbackOrder(season: SeasonEpisode[]): SeasonEpisode[] {
  const numbers = season.map((episode) => episode.number)
  if (isMonotonic(numbers)) {
    return season.toSorted((a, b) => (a.number ?? 0) - (b.number ?? 0))
  }
  return season.toSorted(
    (a, b) => (a.publishedAt ?? 0) - (b.publishedAt ?? 0) || (a.number ?? 0) - (b.number ?? 0),
  )
}

/** All present, and every change between neighbours goes the same way. */
function isMonotonic(numbers: (number | null)[]): numbers is number[] {
  let direction = 0
  for (let i = 1; i < numbers.length; i++) {
    const previous = numbers[i - 1]
    const current = numbers[i]
    if (previous == null || current == null) {
      return false
    }
    const step = Math.sign(current - previous)
    if (step === 0) {
      continue
    }
    if (direction !== 0 && step !== direction) {
      return false
    }
    direction = step
  }
  return direction !== 0
}
