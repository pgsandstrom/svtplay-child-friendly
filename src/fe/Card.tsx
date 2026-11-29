import "./Card.scss"
import type { ReactNode } from "react"
import { Link } from "wouter"

import { imageUrl } from "../svt/api"
import type { SvtImage } from "../svt/api"

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="card-grid">{children}</div>
}

export function Card({ href, title, image }: { href: string; title: string; image: SvtImage }) {
  return (
    <Link href={href} className="card">
      <img
        className="card__image"
        src={imageUrl(image, 400)}
        srcSet={`${imageUrl(image, 400)} 400w, ${imageUrl(image, 800)} 800w`}
        sizes="(max-width: 600px) 100vw, 400px"
        alt=""
        loading="lazy"
      />
      <span className="card__title">{title}</span>
    </Link>
  )
}
