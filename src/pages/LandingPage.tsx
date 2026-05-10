import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

const features = [
  {
    title: 'AI Content Agent',
    body:
      'Each product gets its own agent that understands your brand and never sleeps.',
  },
  {
    title: 'Multi-Platform Publishing',
    body: 'Instagram Reels + TikTok, fully automated, zero manual effort.',
  },
  {
    title: 'Self-Optimizing',
    body: 'Agents learn from engagement data and improve every post automatically.',
  },
]

/** Social proof avatars — Unsplash portraits (bundled in /public/landing). */
const reviewerAvatars = [
  '/landing/reviewer-1.jpg',
  '/landing/reviewer-2.jpg',
  '/landing/reviewer-3.jpg',
  '/landing/reviewer-4.jpg',
  '/landing/reviewer-5.jpg',
] as const

/** Static demo assets in /public/landing — illustrative of FlixBus-style outputs (not live OpenAI). */
const previewCards = [
  {
    kind: 'instagram' as const,
    title: 'Instagram Reel',
    product: 'Sommer-Routen Italien 2026',
    snippet: 'Sommer in Italy hits different from €9.99 — new Milan route energy ✈️',
    image: '/landing/preview-instagram.jpg',
  },
  {
    kind: 'tiktok' as const,
    title: 'TikTok',
    product: 'Student Pass',
    snippet: 'POV: you booked the window seat on purpose. 30% off — no cap.',
    image: '/landing/preview-tiktok.jpg',
  },
  {
    kind: 'analytics' as const,
    title: 'Analytics',
    product: 'FlixFamily Bundle',
    snippet: 'Reach ↑ 12% · “One booking, whole crew” hooks outperform singles by 34%',
    image: '/landing/preview-analytics.jpg',
  },
]

export function LandingPage() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % previewCards.length), 2500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-directed-bg text-zinc-300">
      {/* Hero strip: photography + dark wash (bundled asset, works offline once in /public). */}
      <div className="relative overflow-hidden border-b border-directed-border">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/landing/hero-bg.jpg')" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-directed-bg/82" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-directed-violet/25 via-transparent to-directed-blue/20" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(124,58,237,0.35),transparent)]" />

        <div className="relative z-10">
          <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 md:px-6">
            <Link to="/" className="text-lg font-bold tracking-tight text-white">
              Directed<span className="text-directed-violet"> AI</span>
            </Link>
            <div className="flex gap-3">
              <Link
                to="/dashboard"
                className="hidden rounded-lg border border-directed-border px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-directed-violet/50 hover:text-white sm:inline-block"
              >
                Dashboard
              </Link>
              <Link
                to="/setup"
                className="gradient-cta rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-[var(--shadow-glow-violet)]"
              >
                Start Free Demo
              </Link>
            </div>
          </header>

          <main className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 md:grid-cols-2 md:items-center md:px-6 md:pb-28">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-directed-violet/40 bg-directed-card/80 px-3 py-1 text-xs font-medium text-directed-violet backdrop-blur-sm">
                ✦ Social media, on autopilot
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-white md:text-5xl lg:text-[3.25rem]">
                Your AI Social Media Team.{' '}
                <span className="gradient-text">Always On.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 md:text-lg">
                Describe your product. Your agent generates, schedules and posts content 24/7 —
                completely autonomously.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/setup"
                  className="gradient-cta inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-glow-violet)]"
                >
                  Start Free Demo
                </Link>
                <Link
                  to="/generate"
                  className="inline-flex items-center justify-center rounded-xl border border-directed-border bg-directed-card/80 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-directed-violet/40"
                >
                  Watch Demo
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto h-[380px] w-full max-w-sm md:mx-0 md:ml-auto md:h-[420px]"
            >
              {/* Decorative stack behind active card */}
              <div className="absolute left-1/2 top-8 z-0 h-[300px] w-[82%] -translate-x-1/2 rounded-2xl border border-directed-border/50 bg-directed-card/60 shadow-lg" />
              <div className="absolute left-1/2 top-5 z-[1] h-[300px] w-[85%] -translate-x-1/2 rounded-2xl border border-directed-border/70 bg-directed-card/80 shadow-xl" />

              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-directed-violet/25 via-directed-blue/10 to-transparent blur-2xl" />

              <AnimatePresence mode="wait">
                {previewCards.map((card, i) =>
                  i === index ? (
                    <motion.div
                      key={card.kind}
                      initial={{ opacity: 0, y: 24, rotate: -2 }}
                      animate={{ opacity: 1, y: 0, rotate: i % 2 === 0 ? -2 : 2 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute left-1/2 top-2 z-[5] w-[88%] -translate-x-1/2 overflow-hidden rounded-2xl border border-directed-border bg-directed-card shadow-2xl shadow-black/40"
                    >
                      <div className="flex items-center justify-between border-b border-directed-border bg-directed-bg/90 px-4 py-3 backdrop-blur-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-directed-violet">
                          {card.title}
                        </p>
                        <span className="rounded-full bg-directed-violet/20 px-2 py-0.5 text-[10px] font-semibold text-directed-violet">
                          {card.product}
                        </span>
                      </div>
                      <div className="relative aspect-[9/13] w-full overflow-hidden bg-zinc-900">
                        <img
                          src={card.image}
                          alt=""
                          className="h-full w-full object-cover"
                          width={400}
                          height={711}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
                        <div className="absolute inset-x-0 bottom-0 p-4">
                          <p className="text-sm font-semibold leading-snug text-white drop-shadow-md">
                            {card.snippet}
                          </p>
                          <p className="mt-2 text-xs text-zinc-400">✦ AI-generated sample · demo</p>
                        </div>
                      </div>
                    </motion.div>
                  ) : null,
                )}
              </AnimatePresence>

              <div className="absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 pt-2">
                {previewCards.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show preview ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 w-7 rounded-full transition ${i === index ? 'bg-directed-violet' : 'bg-zinc-600 hover:bg-zinc-500'}`}
                  />
                ))}
              </div>
            </motion.div>
          </main>
        </div>
      </div>

      <section className="border-t border-directed-border bg-directed-card/40 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3 md:px-6">
          {features.map((f, i) => (
            <motion.article
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className="rounded-2xl border border-directed-border bg-directed-bg p-6"
            >
              <h3 className="text-lg font-bold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{f.body}</p>
            </motion.article>
          ))}
        </div>

        <div className="mx-auto mt-14 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-directed-border px-4 pt-10 md:flex-row md:px-6">
          <p className="text-sm font-medium text-zinc-400">
            Trusted by <span className="text-white">200+ founders</span>
          </p>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {reviewerAvatars.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full border-2 border-directed-bg object-cover shadow-md"
                  style={{ zIndex: reviewerAvatars.length - i }}
                />
              ))}
            </div>
            <div className="text-sm text-zinc-400">
              <span className="text-amber-400">★★★★★</span> 4.9 / 5
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
