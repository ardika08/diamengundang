// CMS URLs are free-form text; only absolute http(s) URLs may be rendered as links.
export function sanitizeHttpUrl(raw?: string | null): string | null {
  const value = raw?.trim()
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
