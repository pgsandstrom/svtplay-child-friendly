import "./PlayerPage.scss"
import { useState } from "react"
import { useLocation, useParams } from "wouter"

import { upNextCountdown } from "../player/autoplay"
import { fetchVideo } from "../svt/api"
import { HlsVideo } from "./HlsVideo"
import { useAsync } from "./hooks"
import { Status } from "./Status"
import { UpNext } from "./UpNext"

/** Tagged with the video it belongs to, so it resets when the next episode starts. */
type Playback = { videoSvtId: string; time: number; duration: number; dismissed: boolean }

export function PlayerPage() {
  const { videoSvtId } = useParams<{ videoSvtId: string }>()
  const [, navigate] = useLocation()
  const state = useAsync((signal) => fetchVideo(videoSvtId, signal), videoSvtId)
  const [stored, setStored] = useState<Playback | null>(null)

  const playback: Playback =
    stored?.videoSvtId === videoSvtId
      ? stored
      : { videoSvtId, time: 0, duration: Number.NaN, dismissed: false }
  const video = state.status === "done" ? state.value : null
  const next = video?.next ?? null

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

  const secondsLeft = countdownAt(playback.time, playback.duration)

  return (
    <>
      <button className="player__back" type="button" onClick={() => window.history.back()}>
        ← Tillbaka
      </button>
      {/* The video element stays mounted between episodes, so fullscreen survives autoplay */}
      <div className={`player__stage${secondsLeft == null ? "" : " player__stage--up-next"}`}>
        <HlsVideo
          src={video?.hlsUrl ?? null}
          onTime={(time, duration) => {
            setStored({ ...playback, time, duration })
            if (countdownAt(time, duration) === 0) {
              playNext()
            }
          }}
          onEnded={playNext}
        />
        {next != null && (
          <UpNext
            episode={next}
            secondsLeft={secondsLeft}
            onPlay={playNext}
            onDismiss={() => setStored({ ...playback, dismissed: true })}
          />
        )}
      </div>
      {video == null ? (
        state.status !== "done" && <Status state={state} />
      ) : (
        <>
          <h1 className="player__title">{video.episodeTitle}</h1>
          <p className="player__program">{video.programTitle}</p>
        </>
      )}
    </>
  )
}
