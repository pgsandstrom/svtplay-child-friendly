import "./index.scss"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { Route, Switch } from "wouter"

import { Header } from "./fe/Header"
import { PlayerPage } from "./fe/PlayerPage"
import { SearchPage } from "./fe/SearchPage"
import { ShowPage } from "./fe/ShowPage"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Header />
    <main>
      <Switch>
        <Route path="/program/:slug" component={ShowPage} />
        <Route path="/spela/:videoSvtId" component={PlayerPage} />
        <Route path="/" component={SearchPage} />
      </Switch>
    </main>
  </StrictMode>,
)
