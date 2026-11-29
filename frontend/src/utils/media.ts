/**
 * Responsive sources for uploaded product photos (/media/{uuid}).
 * The server makes 480px and 960px WebP copies on demand and the browser picks
 * the smallest that fills the slot, instead of every card downloading the full
 * 1600px upload. Other image URLs are returned unchanged.
 */
const MEDIA = /^\/media\/[0-9a-f-]{36}$/i

export function isMedia(url: string | undefined | null): url is string {
  return !!url && MEDIA.test(url)
}

/** Default src: a mid-size copy for uploads, the URL itself otherwise. */
export function mediaSrc(url: string, width: 480 | 960 = 480): string {
  return isMedia(url) ? `${url}?w=${width}` : url
}

/** srcset covering card, grid and full sizes. Empty for non-media URLs. */
export function mediaSrcset(url: string | undefined | null): string {
  if (!isMedia(url)) return ''
  return `${url}?w=480 480w, ${url}?w=960 960w, ${url} 1600w`
}
