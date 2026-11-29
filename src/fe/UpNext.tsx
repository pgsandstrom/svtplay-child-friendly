import "./UpNext.scss"
import { imageUrl } from "../svt/api"
import type { Episode } from "../svt/api"

type Props = {
  episode: Episode
  /** null while the panel is hidden */
  secondsLeft: number | null
  onPlay: () => void
  onDismiss: () => void
}

/** Slides in beside the video during the credits. Always rendered so it can animate. */
export function UpNext({ episode, secondsLeft, onPlay, onDismiss }: Props) {
  return (
    <aside className="up-next" inert={secondsLeft == null} aria-label="Nästa avsnitt">
      <div className="up-next__content">
        <p className="up-next__label">Nästa avsnitt</p>
        <button className="up-next__episode" type="button" onClick={onPlay}>
          <img className="up-next__image" src={imageUrl(episode.image, 400)} alt="" />
          <span className="up-next__title">{episode.title}</span>
        </button>
        <p className="up-next__countdown">Startar om {secondsLeft ?? 0} s</p>
        <div className="up-next__actions">
          <button className="up-next__play" type="button" onClick={onPlay}>
            ▶ Spela nu
          </button>
          <button className="up-next__dismiss" type="button" onClick={onDismiss}>
            Fortsätt titta
          </button>
        </div>
      </div>
    </aside>
  )
}
