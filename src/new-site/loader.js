// Lets main.jsx load the main-site chunk before the first render, so the
// pre-rendered HTML is replaced directly instead of flashing the fallback.
let loaded = null

export const loadNewSite = () =>
  import('./NewSiteApp').then((mod) => {
    loaded = mod.default
    return mod
  })

export const getLoadedNewSite = () => loaded
