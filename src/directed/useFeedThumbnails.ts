import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { generateFeedThumbnail } from './openai'
import {
  clearFeedThumbCache,
  feedThumbCacheKey,
  loadFeedThumbCache,
  saveFeedThumbCacheEntry,
} from './feedImageCache'
import type { DashboardPost, ProductAgent } from './types'

export type FeedThumbState = {
  url?: string
  loading: boolean
  error?: boolean
}

const staggerMs = 720

export function useFeedThumbnails(
  posts: DashboardPost[],
  products: ProductAgent[],
  enabled: boolean,
) {
  const [thumbs, setThumbs] = useState<Record<string, FeedThumbState>>({})
  const [refreshNonce, setRefreshNonce] = useState(0)
  const runId = useRef(0)
  const postsRef = useRef(posts)
  const productsRef = useRef(products)
  postsRef.current = posts
  productsRef.current = products

  const postsSig = useMemo(() => posts.map((p) => feedThumbCacheKey(p)).join('|'), [posts])

  useEffect(() => {
    if (!enabled) return
    const list = postsRef.current
    if (list.length === 0) return

    const myRun = ++runId.current

    const cache = loadFeedThumbCache()
    const initial: Record<string, FeedThumbState> = {}
    for (const p of list) {
      const key = feedThumbCacheKey(p)
      const hit = cache[key]
      initial[p.id] = hit ? { url: hit, loading: false } : { loading: true }
    }
    setThumbs(initial)

    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

    ;(async () => {
      for (const post of list) {
        if (runId.current !== myRun) return
        const key = feedThumbCacheKey(post)
        const disk = loadFeedThumbCache()[key]
        if (disk) {
          setThumbs((prev) => ({ ...prev, [post.id]: { url: disk, loading: false } }))
          continue
        }

        setThumbs((prev) => ({
          ...prev,
          [post.id]: { loading: true, error: false },
        }))

        try {
          const productName =
            productsRef.current.find((x) => x.id === post.productId)?.name ?? 'FlixBus'
          const url = await generateFeedThumbnail({
            caption: post.caption,
            productName,
            platform: post.platform,
          })
          if (runId.current !== myRun) return
          saveFeedThumbCacheEntry(key, url)
          setThumbs((prev) => ({ ...prev, [post.id]: { url, loading: false } }))
        } catch {
          if (runId.current !== myRun) return
          setThumbs((prev) => ({
            ...prev,
            [post.id]: { loading: false, error: true },
          }))
        }
        await delay(staggerMs)
      }
    })()

    return () => {
      runId.current += 1
    }
  }, [enabled, postsSig, refreshNonce])

  const refreshAll = useCallback(() => {
    clearFeedThumbCache()
    setThumbs({})
    setRefreshNonce((n) => n + 1)
  }, [])

  return { thumbs, refreshAll }
}
