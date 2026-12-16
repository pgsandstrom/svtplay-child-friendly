import "./Card.scss"
import type { ReactNode } from "react"
import { Link } from "wouter"

import { imageUrl } from "../svt/api"
import type { SvtImage } from "../svt/api"

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="card-grid">{children}</div>
}

type CardProps = {
  href: string
  title: string
  image: SvtImage
  badge?: string | null
  duration?: string | null
}

export function Card({ href, title, image, badge, duration }: CardProps) {
  return (
    <Link href={href} className="card">
      <div className="card__frame">
        <img
          className="card__image"
          src={imageUrl(image, 400)}
          srcSet={`${imageUrl(image, 400)} 400w, ${imageUrl(image, 800)} 800w`}
          sizes="(max-width: 600px) 100vw, 400px"
          alt=""
          loading="lazy"
        />
        {badge != null && <span className="card__badge">{badge}</span>}
        {duration != null && <span className="card__duration">{duration}</span>}
      </div>
      <span className="card__title">{title}</span>
    </Link>
  )
}
