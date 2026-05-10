import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  generatePortraitImage,
  parseCampaignOutput,
  runCampaignStream,
} from '../directed/openai'
import { useDirected } from '../directed/context'

type Phase = 'thinking' | 'output'

const THINKING_DURATION_MS = 8000

function buildThinkingLines(
  postsPerDay: number,
  weekendsOn: boolean,
  productName: string,
): string[] {
  const week = weekendsOn ? 'Mon–Sun' : 'Mon–Fri'
  return [
    '🔍 Loading company profile: FlixBus...',
    `📦 Analyzing product: ${productName}...`,
    `📅 Checking posting schedule: ${postsPerDay} posts/day, ${week}...`,
    '🎯 Identifying audience: 18–35 travel-oriented Europeans...',
    '💡 Brainstorming content angles...',
    '   → Angle 1: Wanderlust + affordability (emotional)',
    '   → Angle 2: Summer FOMO — last seats hook (urgency)',
    '   → Angle 3: Eco-travel positioning (values-led)',
    '✍️  Selecting best hook for TikTok/Reel format...',
    '🎬 Drafting video script...',
    '🖼️  Generating visual with DALL-E 3...',
    '✅ Campaign ready.',
  ]
}

export function GeneratePage() {
  const { state } = useDirected()
  const [phase, setPhase] = useState<Phase>('thinking')
  const [typedChars, setTypedChars] = useState(0)
  const [rawText, setRawText] = useState('')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [phoneMode, setPhoneMode] = useState<'tiktok' | 'instagram'>('tiktok')
  const runId = useRef(0)
  const rafRef = useRef<number>(0)

  const productName =
    state.products.find((p) => p.id === 'p-summer')?.name ?? 'Sommer-Routen Italien 2026'

  const thinkingLines = useMemo(
    () =>
      buildThinkingLines(
        state.schedule.postsPerDay,
        state.schedule.weekendsEnabled,
        productName,
      ),
    [state.schedule.postsPerDay, state.schedule.weekendsEnabled, productName],
  )

  const thinkingFullText = useMemo(() => thinkingLines.join('\n'), [thinkingLines])
  const thinkingLen = thinkingFullText.length

  const beginPipeline = useCallback(() => {
    const id = ++runId.current
    setError(null)
    setRawText('')
    setImageUrl(null)
    setImageLoading(false)

    ;(async () => {
      try {
        const full = await runCampaignStream((chunk) => {
          if (runId.current !== id) return
          setRawText((t) => t + chunk)
        })
        if (runId.current !== id) return
        const parsed = parseCampaignOutput(full)
        setImageLoading(true)
        const url = await generatePortraitImage(parsed)
        if (runId.current !== id) return
        setImageUrl(url)
      } catch (e) {
        if (runId.current !== id) return
        setError(
          e instanceof Error
            ? e.message
            : 'Generation failed. Run `npm run dev` and set OPENAI_API_KEY in .env (see .env.example).',
        )
      } finally {
        if (runId.current === id) setImageLoading(false)
      }
    })()
  }, [])

  useEffect(() => {
    if (phase !== 'thinking') return
    setTypedChars(0)
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const p = Math.min(1, elapsed / THINKING_DURATION_MS)
      setTypedChars(Math.max(0, Math.floor(p * thinkingLen)))
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setTypedChars(thinkingLen)
        setPhase('output')
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase, thinkingFullText, thinkingLen])

  useEffect(() => {
    if (phase !== 'output') return
    beginPipeline()
  }, [phase, beginPipeline])

  const parsed = useMemo(() => parseCampaignOutput(rawText), [rawText])

  const fullThinking = phase === 'thinking'

  const restartFromScratch = () => {
    runId.current += 1
    cancelAnimationFrame(rafRef.current)
    setTypedChars(0)
    setRawText('')
    setImageUrl(null)
    setError(null)
    setPhase('thinking')
  }

  const visibleThinking = thinkingFullText.slice(0, typedChars)

  return (
    <div className="flex min-h-screen flex-col bg-directed-bg text-zinc-300">
      <header className="shrink-0 border-b border-directed-border bg-directed-card/30 px-4 py-4 md:px-8">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between">
          <Link
            to="/dashboard"
            className="text-sm font-bold text-white transition hover:text-directed-violet"
          >
            ← Back
          </Link>
          <motion.span
            key={fullThinking ? 'think' : 'ready'}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              fullThinking
                ? 'border-directed-violet/55 bg-directed-violet/10 text-directed-violet shadow-[0_0_20px_-4px_rgba(124,58,237,0.5)]'
                : 'border-emerald-500/45 bg-emerald-500/10 text-emerald-400'
            }`}
          >
            {fullThinking ? '✦ Agent is thinking' : '✦ Ready to publish'}
          </motion.span>
        </div>
      </header>

      {fullThinking ? (
        <main className="flex flex-1 flex-col px-3 pb-6 pt-4 sm:px-6 md:px-8 md:pb-10 md:pt-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="terminal-glow terminal-scanlines flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-emerald-500/20 bg-[#07070c] md:rounded-2xl"
          >
            <div className="flex shrink-0 items-center gap-3 border-b border-white/5 bg-black/40 px-4 py-2.5 backdrop-blur-sm">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="font-mono text-[10px] font-medium uppercase tracking-widest text-zinc-500">
                directed-agent — campaign pipeline · live
              </span>
              <span className="ml-auto font-mono text-[10px] text-emerald-500/80">● streaming_log</span>
            </div>

            <div className="relative min-h-[min(60vh,520px)] flex-1 overflow-auto p-4 sm:p-6 md:p-8">
              <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-emerald-400/95">
                {visibleThinking}
                <span className="terminal-cursor" aria-hidden />
              </pre>
            </div>
          </motion.div>
        </main>
      ) : (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <h1 className="text-xl font-bold text-white">Generated content</h1>
              {error ? (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
                  {error}
                </div>
              ) : null}

              <div className="rounded-xl border border-directed-border bg-directed-card p-4">
                <p className="text-[10px] font-bold uppercase text-directed-violet">HOOK</p>
                <p className="mt-2 text-lg font-bold text-white">{parsed.hook || '…'}</p>
              </div>
              <div className="rounded-xl border border-directed-border bg-directed-card p-4">
                <p className="text-[10px] font-bold uppercase text-directed-violet">SCRIPT</p>
                <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap font-mono text-xs text-zinc-300">
                  {parsed.script || rawText || 'Streaming…'}
                </pre>
              </div>
              <div className="rounded-xl border border-directed-border bg-directed-card p-4">
                <p className="text-[10px] font-bold uppercase text-directed-violet">CAPTION</p>
                <p className="mt-2 text-sm text-zinc-300">{parsed.caption || '…'}</p>
              </div>
              <div className="rounded-xl border border-directed-border bg-directed-card p-4">
                <p className="text-[10px] font-bold uppercase text-directed-violet">HASHTAGS</p>
                <p className="mt-2 text-sm text-directed-violet">{parsed.hashtags || '…'}</p>
              </div>
              <div className="rounded-xl border border-directed-border bg-directed-card p-4">
                <p className="text-[10px] font-bold uppercase text-directed-violet">
                  POSTING TIME
                </p>
                <p className="mt-2 text-sm text-zinc-300">{parsed.postingTime || '…'}</p>
              </div>

              <div className="rounded-xl border border-directed-violet/40 bg-directed-violet/5 p-3 text-xs text-zinc-400">
                💡 <strong className="text-white">Traction tip:</strong> pair with a royalty-safe
                music generator for short-form energy—keep music under VO and avoid copyrighted
                stems in paid ads.
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="flex flex-col items-center"
            >
              <div className="mb-3 flex rounded-full border border-directed-border bg-directed-bg p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setPhoneMode('instagram')}
                  className={`rounded-full px-4 py-1.5 ${phoneMode === 'instagram' ? 'bg-directed-card text-white' : 'text-zinc-500'}`}
                >
                  Instagram
                </button>
                <button
                  type="button"
                  onClick={() => setPhoneMode('tiktok')}
                  className={`rounded-full px-4 py-1.5 ${phoneMode === 'tiktok' ? 'bg-directed-card text-white' : 'text-zinc-500'}`}
                >
                  TikTok
                </button>
              </div>
              <p className="mb-4 text-center text-[10px] text-zinc-500">
                Preview · {phoneMode === 'tiktok' ? '9:16 vertical' : '9:16 Reels crop'}
              </p>

              <div
                className={`relative overflow-hidden rounded-[2.2rem] border-4 border-zinc-900 bg-black shadow-2xl ${
                  phoneMode === 'tiktok' ? 'w-[260px]' : 'w-[240px]'
                }`}
                style={{ aspectRatio: '9/16' }}
              >
                <div className="absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden bg-white/10">
                  <motion.div
                    className="h-full bg-white/80"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
                    style={{ width: '40%' }}
                  />
                </div>
                <div className="absolute left-3 right-3 top-3 z-10 flex items-center justify-between text-[10px] text-white">
                  <span className="font-bold">@flixbus ✓</span>
                  <button
                    type="button"
                    className="rounded-md bg-directed-violet px-2 py-0.5 text-[9px] font-bold"
                  >
                    Follow
                  </button>
                </div>
                <div className="relative h-full w-full pt-12">
                  {imageLoading || !imageUrl ? (
                    <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 shimmer-bg px-4 text-center">
                      <span className="text-xs font-semibold text-zinc-400">
                        {imageLoading ? 'Generating visual…' : 'Waiting for image…'}
                      </span>
                      <span className="text-[10px] leading-snug text-zinc-600">
                        DALL·E 3 · matches your hook and Scene 1
                      </span>
                    </div>
                  ) : (
                    <img src={imageUrl} alt="" className="h-full w-full object-cover" />
                  )}
                  {parsed.hook ? (
                    <p className="absolute bottom-24 left-3 right-16 text-lg font-extrabold leading-tight text-white drop-shadow-lg">
                      {parsed.hook}
                    </p>
                  ) : null}
                  <div className="absolute bottom-8 right-2 flex flex-col gap-3 text-[10px] text-white">
                    <span>❤️ 24.3k</span>
                    <span>💬 847</span>
                    <span>➤ 3.1k</span>
                    <span>🔖</span>
                  </div>
                  <span className="absolute left-3 top-14 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 text-[9px] text-white">
                    ✦ AI Generated
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3 border-t border-directed-border pt-8">
            <button
              type="button"
              className="gradient-cta rounded-xl px-6 py-3 text-sm font-bold text-white shadow-[var(--shadow-glow-violet)]"
            >
              ✓ Auto-Publish via Agent
            </button>
            <button
              type="button"
              className="rounded-xl border border-directed-border bg-directed-card px-6 py-3 text-sm font-semibold text-white"
            >
              Schedule Manually
            </button>
            <button
              type="button"
              onClick={beginPipeline}
              className="rounded-xl border border-directed-violet/50 px-6 py-3 text-sm font-semibold text-directed-violet"
            >
              Regenerate
            </button>
            <button
              type="button"
              onClick={restartFromScratch}
              className="rounded-xl border border-directed-border px-6 py-3 text-sm font-semibold text-zinc-400"
            >
              Re-run full agent flow
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-600">
            Schedule context: {state.schedule.postsPerDay} posts/day · weekends{' '}
            {state.schedule.weekendsEnabled ? 'on' : 'off'}
          </p>
        </main>
      )}
    </div>
  )
}
