import assert from "node:assert/strict"
import { describe, test } from "node:test"

import type { SeasonEpisode } from "../svt/api"
import { nextEpisode, playbackOrder } from "./order.ts"

describe("playbackOrder", () => {
  test("reverses a season listed with the highest number first", () => {
    const season = [ep("c", 3, "2026-11-03"), ep("b", 2, "2026-11-02"), ep("a", 1, "2026-11-01")]
    assert.deepEqual(ids(playbackOrder(season)), ["a", "b", "c"])
  })

  test("keeps a season that is already in order, even when published the same day", () => {
    const season = [ep("a", 1, "2022-11-15"), ep("b", 2, "2022-11-15"), ep("c", 3, "2022-05-21")]
    assert.deepEqual(ids(playbackOrder(season)), ["a", "b", "c"])
  })

  test("sorts a rolling season of mixed productions by publish date", () => {
    // Like Smurfarna "Säsong 3": newest first, episodes 2–1 of a new production after 26–25
    const season = [
      ep("new2", 2, "2026-11-26"),
      ep("new1", 1, "2026-11-25"),
      ep("del2", 26, "2026-11-18"),
      ep("del1", 25, "2026-11-17"),
    ]
    assert.deepEqual(ids(playbackOrder(season)), ["del1", "del2", "new1", "new2"])
  })

  test("falls back to publish date when numbers are missing", () => {
    const season = [ep("b", null, "2026-11-02"), ep("a", null, "2026-11-01")]
    assert.deepEqual(ids(playbackOrder(season)), ["a", "b"])
  })
})

describe("nextEpisode", () => {
  const season = [ep("del2", 26, "2026-11-18"), ep("del1", 25, "2026-11-17")]

  test("plays Del 2 after Del 1 even when SVT lists Del 2 first", () => {
    assert.equal(nextEpisode(season, "del1")?.videoSvtId, "del2")
  })

  test("stops after the last episode", () => {
    assert.equal(nextEpisode(season, "del2"), null)
  })

  test("nothing next for a video outside the season", () => {
    assert.equal(nextEpisode(season, "film"), null)
  })
})

function ep(videoSvtId: string, number: number | null, date: string): SeasonEpisode {
  return {
    videoSvtId,
    title: videoSvtId,
    image: { id: "1", changed: 1 },
    number,
    publishedAt: Date.parse(date),
  }
}

function ids(episodes: SeasonEpisode[]): string[] {
  return episodes.map((episode) => episode.videoSvtId)
}
