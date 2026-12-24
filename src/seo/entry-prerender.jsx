import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import NewSiteApp from '../new-site/NewSiteApp'

export * from './siteSeo'

/** Render one main-site route to HTML. Build-time only (scripts/prerender.mjs). */
export function renderPage(path) {
  return renderToString(
    <StaticRouter location={path}>
      <NewSiteApp />
    </StaticRouter>
  )
}
