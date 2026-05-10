import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDirected } from '../directed/context'

const LOG_LINES = [
  '✓ 09:14 — Published Reel to @flixbus_de (TikTok) · 1.4k views',
  "✓ 07:30 — Analyzed 5 posts — shifted tone to 'more energetic'",
  '✓ Yesterday 22:00 — Scheduled 3 posts for today peak hours',
]

export function AgentsPage() {
  const { state, setPostsPerDay } = useDirected()
  const [autopilot, setAutopilot] = useState<Record<string, boolean>>({
    'p-summer': true,
    'p-student': true,
    'p-family': true,
  })
  const [editSchedule, setEditSchedule] = useState<string | null>(null)
  const [logLen, setLogLen] = useState(0)

  useEffect(() => {
    const t = setInterval(() => {
      setLogLen((n) => (n >= LOG_LINES.length ? n : n + 1))
    }, 700)
    return () => clearInterval(t)
  }, [])

  const postsPerDay = state.schedule.postsPerDay
  const weekends = state.schedule.weekendsEnabled

  return (
    <div className="min-h-screen bg-directed-bg px-4 py-8 text-zinc-300 md:px-8">
      <div className="mx-auto max-w-4xl">
        <span className="inline-flex rounded-full border border-directed-violet/40 bg-directed-card px-3 py-1 text-xs font-medium text-directed-violet">
          ✦ 3 agents running
        </span>
        <h1 className="mt-4 text-2xl font-bold text-white md:text-3xl">Agent status</h1>
        <p className="mt-1 text-sm text-zinc-500">
          FlixBus demo — autonomous posting visualization (no live OAuth).
        </p>

        <div className="mt-8 flex flex-col gap-6">
          {state.products.map((p) => {
            const on = autopilot[p.id] ?? true
            return (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-directed-border bg-directed-card p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-white">{p.name}</h2>
                      <span className="relative flex h-2 w-2">
                        <span
                          className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50 ${on ? 'animate-ping' : ''}`}
                        />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                      <span className="text-xs font-semibold text-emerald-400">Active</span>
                    </div>
                    <span className="mt-2 inline-block rounded-full border border-directed-violet/40 bg-directed-violet/10 px-2 py-0.5 text-[10px] font-bold text-directed-violet">
                      ✦ Autopilot on
                    </span>
                  </div>
                  <div className="flex gap-2 text-xl">
                    <span title="Instagram">📸</span>
                    <span title="TikTok">🎵</span>
                  </div>
                </div>

                <div
                  className={`mt-6 flex flex-col gap-4 rounded-xl border border-directed-border bg-directed-bg p-4 ${on ? 'toggle-pulse-on' : ''}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-white">Agent active 24/7</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => setAutopilot((a) => ({ ...a, [p.id]: !on }))}
                      className={`relative h-8 w-14 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-zinc-700'}`}
                    >
                      <span
                        className={`absolute top-1 h-6 w-6 rounded-full bg-white transition ${on ? 'left-7' : 'left-1'}`}
                      />
                    </button>
                  </div>
                  {on ? (
                    <>
                      <p className="text-sm text-zinc-400">
                        Next post in <strong className="text-white">2h 14min</strong>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-directed-border px-3 py-1 text-xs font-semibold text-zinc-300">
                          {postsPerDay} posts/day · {weekends ? 'Mon–Sun' : 'Mon–Fri'}
                        </span>
                        <button
                          type="button"
                          aria-label="Edit schedule"
                          onClick={() => setEditSchedule((id) => (id === p.id ? null : p.id))}
                          className="text-directed-violet hover:text-white"
                        >
                          ✎
                        </button>
                      </div>
                      {editSchedule === p.id ? (
                        <div className="rounded-lg border border-directed-violet/30 p-3">
                          <label className="text-xs text-zinc-500">Posts per day</label>
                          <input
                            type="range"
                            min={1}
                            max={5}
                            value={postsPerDay}
                            onChange={(e) => setPostsPerDay(Number(e.target.value))}
                            className="mt-2 w-full accent-directed-violet"
                          />
                          <p className="text-center text-sm font-bold text-white">{postsPerDay}</p>
                        </div>
                      ) : null}
                    </>
                  ) : null}
                </div>

                <div className="mt-4 font-mono text-xs text-zinc-400">
                  {LOG_LINES.slice(0, logLen).map((line) => (
                    <p key={line} className="py-1">
                      {line}
                    </p>
                  ))}
                  {logLen < LOG_LINES.length ? (
                    <span className="inline-block h-3 w-1.5 animate-pulse bg-directed-violet" />
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold uppercase text-zinc-500">
                  <span className="rounded border border-directed-border px-2 py-1 text-emerald-400">
                    Instagram ✓
                  </span>
                  <span className="rounded border border-directed-border px-2 py-1 text-emerald-400">
                    TikTok ✓
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-zinc-400">
                  <span>47 posts this week</span>
                  <span>|</span>
                  <span>Avg score: 82/100</span>
                  <span>|</span>
                  <span>Top format: Question hook</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to="/dashboard"
                    className="rounded-lg border border-directed-border px-4 py-2 text-xs font-semibold text-white"
                  >
                    View All Posts
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEditSchedule(p.id)}
                    className="rounded-lg border border-directed-violet/40 px-4 py-2 text-xs font-semibold text-directed-violet"
                  >
                    Edit Schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutopilot((a) => ({ ...a, [p.id]: false }))}
                    className="rounded-lg border border-directed-border px-4 py-2 text-xs font-semibold text-zinc-500"
                  >
                    Pause Agent
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
