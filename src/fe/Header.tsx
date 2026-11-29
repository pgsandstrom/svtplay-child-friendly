import "./Header.scss"
import { Link, useLocation, useSearchParams } from "wouter"

/** The search box lives in the URL (?q=), so back/forward and reloads keep the search. */
export function Header() {
  const [location, navigate] = useLocation()
  const [searchParams] = useSearchParams()
  const onSearchPage = location === "/"
  const query = onSearchPage ? (searchParams.get("q") ?? "") : ""

  return (
    <header className="header">
      <Link href="/" className="header__logo">
        Barnplay
      </Link>
      <input
        className="header__search"
        type="search"
        placeholder="Sök program…"
        aria-label="Sök program"
        autoFocus={onSearchPage}
        value={query}
        onChange={(event) => {
          const value = event.target.value
          navigate(value === "" ? "/" : `/?q=${encodeURIComponent(value)}`, {
            replace: onSearchPage,
          })
        }}
      />
    </header>
  )
}
