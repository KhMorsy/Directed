import type { DashboardPost } from './types'

const STORAGE_KEY = 'directed-feed-thumbs-v1'

/** Stable key when caption/product changes → new generation. */
export function feedThumbCacheKey(
  post: Pick<DashboardPost, 'id' | 'caption' | 'productId'>,
): string {
  let h = 0
  const s = `${post.id}|${post.productId}|${post.caption}`
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return `${post.id}_${Math.abs(h).toString(36)}`
}

export function loadFeedThumbCache(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const j = JSON.parse(raw) as Record<string, string>
    return j && typeof j === 'object' ? j : {}
  } catch {
    return {}
  }
}

export function saveFeedThumbCacheEntry(key: string, url: string) {
  const all = loadFeedThumbCache()
  all[key] = url
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

export function clearFeedThumbCache() {
  localStorage.removeItem(STORAGE_KEY)
}
