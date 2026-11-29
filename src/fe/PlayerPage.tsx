import "./PlayerPage.scss"
import Hls from "hls.js"
import { useEffect, useRef } from "react"
import { useParams } from "wouter"

import { fetchVideo } from "../svt/api"
import { useAsync } from "./hooks"
import { Status } from "./Status"

export function PlayerPage() {
  const { videoSvtId } = useParams<{ videoSvtId: string }>()
  const state = useAsync((signal) => fetchVideo(videoSvtId, signal), videoSvtId)

  return (
    <>
      <button className="player__back" type="button" onClick={() => window.history.back()}>
        ← Tillbaka
      </button>
      {state.status === "done" ? (
        <>
          <HlsVideo src={state.value.hlsUrl} />
          <h1 className="player__title">{state.value.episodeTitle}</h1>
          <p className="player__program">{state.value.programTitle}</p>
        </>
      ) : (
        <Status state={state} />
      )}
    </>
  )
}

function HlsVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (video == null) {
      throw new Error("Video element missing")
    }
    // Safari plays HLS natively; everything else needs hls.js
    if (!Hls.isSupported()) {
      video.src = src
      return
    }
    const hls = new Hls()
    hls.loadSource(src)
    hls.attachMedia(video)
    return () => hls.destroy()
  }, [src])

  return <video ref={videoRef} className="player__video" controls autoPlay />
}
