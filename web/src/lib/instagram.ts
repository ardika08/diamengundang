declare global {
  interface Window {
    instgrm?: { Embeds?: { process?: () => void } }
  }
}

export const INSTAGRAM_EMBED_SRC = 'https://www.instagram.com/embed.js'

// Accepts post / reel / reels / tv permalinks (optional scheme, optional "www.", trailing query/hash),
// returns the canonical https://www.instagram.com/<kind>/<id>/ form, or null when it is not a permalink.
const PERMALINK = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(p|reels?|tv)\/([A-Za-z0-9_-]+)\/?(?:[?#].*)?$/i

export function normalizeInstagramUrl(raw?: string | null): string | null {
  if (!raw) return null
  const match = raw.trim().match(PERMALINK)
  if (!match) return null
  const kind = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase()
  return `https://www.instagram.com/${kind}/${match[2]}/`
}

let embedPromise: Promise<void> | null = null

// embed.js is only requested on the first play click; a failed load is cleaned up so a later click can retry.
export function loadInstagramEmbed(): Promise<void> {
  if (window.instgrm?.Embeds?.process) return Promise.resolve()
  if (embedPromise) return embedPromise
  embedPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = INSTAGRAM_EMBED_SRC
    script.async = true
    script.dataset.instgrmEmbed = 'true'
    script.addEventListener('load', () => {
      if (window.instgrm?.Embeds?.process) resolve()
      else { embedPromise = null; script.remove(); reject(new Error('Instagram embed.js loaded without Embeds.process')) }
    }, { once: true })
    script.addEventListener('error', () => {
      embedPromise = null
      script.remove()
      reject(new Error('Instagram embed.js failed to load'))
    }, { once: true })
    document.head.appendChild(script)
  })
  return embedPromise
}
