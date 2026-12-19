// Latin covers å, ä and ö
import "@fontsource/andika/latin-400.css"
import "@fontsource/andika/latin-700.css"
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
    <Switch>
      {/* The player fills the whole window, without the header */}
      <Route path="/spela/:videoSvtId" component={PlayerPage} />
      <Route>
        <Header />
        <main>
          <Switch>
            <Route path="/program/:slug" component={ShowPage} />
            <Route path="/" component={SearchPage} />
          </Switch>
        </main>
      </Route>
    </Switch>
  </StrictMode>,
)
