type BuildInfo = {
  sha: string
  builtAt?: string
}

const BUILD_INFO_PATH = "/build-info.json"
const RELOAD_GUARD_KEY = "app:lastReloadedToBuild"

export function ensureLatestBuild() {
  if (!import.meta.env.PROD) return

  fetch(`${BUILD_INFO_PATH}?t=${Date.now()}`, { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((info: BuildInfo | null) => {
      if (!info?.sha || info.sha === __APP_BUILD_SHA__) return

      const lastReloadedToBuild = sessionStorage.getItem(RELOAD_GUARD_KEY)
      if (lastReloadedToBuild === info.sha) return

      sessionStorage.setItem(RELOAD_GUARD_KEY, info.sha)

      const url = new URL(window.location.href)
      url.searchParams.set("build", info.sha)
      window.location.replace(url.toString())
    })
    .catch((err) => {
      console.warn("Failed to check for newer build", err)
    })
}
