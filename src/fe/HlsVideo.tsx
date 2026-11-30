import Hls from "hls.js"
import { useEffect, useEffectEvent, useRef } from "react"

type Props = {
  /** null while the next stream is loading; the element stays so fullscreen isn't lost */
  src: string | null
  onTime: (time: number, duration: number) => void
  onEnded: () => void
}

export function HlsVideo({ src, onTime, onEnded }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const reportTime = useEffectEvent(onTime)
  const reportEnded = useEffectEvent(onEnded)

  useEffect(() => {
    const video = videoRef.current
    if (video == null) {
      throw new Error("Video element missing")
    }
    // Focused, so the browser's own keys (arrows to seek) work without clicking first
    video.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== " " || event.ctrlKey || event.altKey || event.metaKey) {
        return
      }
      // Always ours: stops the browser's own toggle on the focused video (which would undo
      // ours), and space from pressing "Tillbaka" or other focused buttons
      event.preventDefault()
      if (event.repeat) {
        return
      }
      if (video.paused) {
        video.play().catch((_error: unknown) => undefined)
      } else {
        video.pause()
      }
    }
    // Capture phase, so it runs before anything on the page can react to the key
    window.addEventListener("keydown", handleKey, { capture: true })
    return () => window.removeEventListener("keydown", handleKey, { capture: true })
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (video == null) {
      throw new Error("Video element missing")
    }
    if (src == null) {
      return
    }
    // Until the new stream's metadata arrives, the element still reports the previous
    // episode's position, which would trigger the countdown right away
    let loaded = false
    const handleMetadata = () => {
      loaded = true
    }
    const handleTime = () => {
      if (loaded) {
        reportTime(video.currentTime, video.duration)
      }
    }
    const handleEnded = () => {
      if (loaded) {
        reportEnded()
      }
    }
    video.addEventListener("loadedmetadata", handleMetadata)
    video.addEventListener("timeupdate", handleTime)
    video.addEventListener("ended", handleEnded)
    const detach = attach(video, src)
    return () => {
      video.removeEventListener("loadedmetadata", handleMetadata)
      video.removeEventListener("timeupdate", handleTime)
      video.removeEventListener("ended", handleEnded)
      detach()
    }
  }, [src])

  return <video ref={videoRef} className="player__video" controls autoPlay />
}

function attach(video: HTMLVideoElement, src: string): () => void {
  // Safari plays HLS natively; everything else needs hls.js
  if (!Hls.isSupported()) {
    video.src = src
    return () => video.removeAttribute("src")
  }
  const hls = new Hls()
  hls.loadSource(src)
  hls.attachMedia(video)
  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    // Rejected if the browser blocks autoplay; the controls are still there to press play
    video.play().catch((_error: unknown) => undefined)
  })
  return () => hls.destroy()
}
