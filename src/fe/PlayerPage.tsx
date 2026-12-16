import "./PlayerPage.scss"
import { useState } from "react"
import { useLocation, useParams, useSearchParams } from "wouter"

import { upNextCountdown } from "../player/autoplay"
import { endMessage } from "../player/endMessage"
import { nextEpisode } from "../player/order"
import { fetchVideo } from "../svt/api"
import { HlsVideo } from "./HlsVideo"
import { useAsync, useIdle } from "./hooks"
import { Status } from "./Status"
import { UpNext } from "./UpNext"

/** Tagged with the video it belongs to, so it resets when the next episode starts. */
type Playback = {
  videoSvtId: string
  time: number
  duration: number
  dismissed: boolean
  /** Set when a last episode has ended */
  endMessage: string | null
}

/** How long without mouse or keyboard input before the overlay fades out */
const IDLE_MS = 3000

export function PlayerPage() {
  const { videoSvtId } = useParams<{ videoSvtId: string }>()
  const [, navigate] = useLocation()
  const [searchParams] = useSearchParams()
  const isLastEpisode = searchParams.has("sista")
  const state = useAsync((signal) => fetchVideo(videoSvtId, signal), videoSvtId)
  const [stored, setStored] = useState<Playback | null>(null)

  const playback: Playback =
    stored?.videoSvtId === videoSvtId
      ? stored
      : { videoSvtId, time: 0, duration: Number.NaN, dismissed: false, endMessage: null }
  const video = state.status === "done" ? state.value : null
  // No next episode means no "up next" panel and no autoplay
  const next = video == null || isLastEpisode ? null : nextEpisode(video.season, videoSvtId)

  function countdownAt(time: number, duration: number) {
    if (video == null || next == null || playback.dismissed) {
      return null
    }
    return upNextCountdown(time, duration, video.creditsAt)
  }

  function playNext() {
    if (next != null) {
      // replace, so "back" goes to the show rather than through every autoplayed episode
      navigate(`/spela/${next.videoSvtId}`, { replace: true })
    }
  }

  function handleEnded() {
    if (!isLastEpisode) {
      playNext()
      return
    }
    // In fullscreen only the video itself shows, not the message on top of it
    if (document.fullscreenElement != null) {
      document.exitFullscreen().catch((_error: unknown) => undefined)
    }
    setStored({ ...playback, endMessage: endMessage(new Date()) })
  }

  const secondsLeft = countdownAt(playback.time, playback.duration)
  const [idle, wake] = useIdle(IDLE_MS)

  return (
    <div
      className={classNames(
        "player",
        secondsLeft != null && "player--up-next",
        idle && "player--idle",
      )}
      onPointerMove={wake}
      onPointerDown={wake}
      onKeyDown={wake}
    >
      <div className="player__screen">
        {/* Stays mounted between episodes, so fullscreen survives autoplay */}
        <HlsVideo
          src={video?.hlsUrl ?? null}
          onTime={(time, duration) => {
            setStored({ ...playback, time, duration })
            if (countdownAt(time, duration) === 0) {
              playNext()
            }
          }}
          onEnded={handleEnded}
        />
        {playback.endMessage != null && (
          <div className="player__end">
            <p className="player__end-message">{playback.endMessage}</p>
          </div>
        )}
        <div className="player__top">
          <button className="player__back" type="button" onClick={() => window.history.back()}>
            ← Tillbaka
          </button>
          {video != null && (
            <h1 className="player__title">
              {video.programTitle}
              {video.episodeTitle !== video.programTitle && (
                <span className="player__episode"> · {video.episodeTitle}</span>
              )}
            </h1>
          )}
        </div>
        {state.status !== "done" && (
          <div className="player__status">
            <Status state={state} />
          </div>
        )}
      </div>
      {next != null && (
        <UpNext
          episode={next}
          secondsLeft={secondsLeft}
          onPlay={playNext}
          onDismiss={() => setStored({ ...playback, dismissed: true })}
        />
      )}
    </div>
  )
}

function classNames(...names: (string | false)[]): string {
  return names.filter((name) => name !== false).join(" ")
}
