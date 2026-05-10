import { Link, NavLink, Outlet } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useDirected, PRODUCT_COLORS } from '../directed/context'
import type { AnalyticsMetric, Weekday } from '../directed/types'
import { ANALYTIC_METRIC_OPTIONS } from '../directed/types'
import { useFeedThumbnails } from '../directed/useFeedThumbnails'
import { useMemo, useState } from 'react'

const WEEK_ORDER: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
const WEEK_LABEL: Record<Weekday, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
}

function metricLabel(m: AnalyticsMetric): string {
  return ANALYTIC_METRIC_OPTIONS.find((o) => o.id === m)?.label ?? m
}

/** Dark tooltip body; hover band cursor disabled via Tooltip cursor={false}. */
function AnalyticsBarTooltip(props: {
  active?: boolean
  payload?: ReadonlyArray<{ name?: string; value?: number; dataKey?: string | number }>
  label?: string | number
}) {
  const { active, payload, label } = props
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-directed-border bg-directed-card px-3 py-2 text-left shadow-xl">
      <p className="text-xs text-zinc-400">{label}</p>
      {payload.map((entry: { name?: string; value?: number; dataKey?: string | number }) => (
        <p key={String(entry.dataKey)} className="text-sm text-white">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  )
}

export function DashboardLayout() {
  const { state, setDashboardTab } = useDirected()

  return (
    <div className="flex min-h-screen bg-directed-bg text-zinc-300">
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-directed-border bg-directed-card/40 py-6 md:flex">
        <div className="px-5">
          <Link to="/" className="text-lg font-bold text-white">
            {state.company.name}
          </Link>
          <p className="mt-1 text-xs text-zinc-500">Directed AI</p>
        </div>
        <nav className="mt-8 flex flex-col gap-1 px-2">
          <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
            Products
          </div>
          {state.products.map((p) => (
            <div
              key={p.id}
              className="mx-2 flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-zinc-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="truncate font-medium text-white">{p.name}</span>
            </div>
          ))}
          <div className="mt-4 border-t border-directed-border pt-4">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-directed-violet/15 text-white' : 'text-zinc-400 hover:text-white'}`
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/agents"
              className={({ isActive }) =>
                `mt-1 block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-directed-violet/15 text-white' : 'text-zinc-400 hover:text-white'}`
              }
            >
              Agents
            </NavLink>
            <Link
              to="/dashboard"
              onClick={() => setDashboardTab('analytics')}
              className="mt-1 block rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white"
            >
              Analytics
            </Link>
            <Link
              to="/setup"
              className="mt-1 block rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 hover:text-white"
            >
              Settings
            </Link>
          </div>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-directed-border bg-directed-card/20 px-4 py-3 md:hidden">
          <Link to="/" className="text-sm font-bold text-white">
            Directed<span className="text-directed-violet"> AI</span>
          </Link>
          <div className="flex gap-2 text-xs">
            <Link to="/dashboard" className="text-directed-violet">
              Home
            </Link>
            <Link to="/agents">Agents</Link>
            <Link to="/generate">Gen</Link>
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export function DashboardHome() {
  const { state, setDashboardTab, toggleMetric, applyFrequencySuggestion } = useDirected()
  const { dashboardTab, feedPosts, products, selectedMetrics, analyticsBarsByProduct, schedule } =
    state

  const [metricsOpen, setMetricsOpen] = useState(false)

  const { thumbs, refreshAll } = useFeedThumbnails(
    feedPosts,
    products,
    dashboardTab === 'feed',
  )

  const postsByDay = useMemo(() => {
    const m: Record<Weekday, typeof feedPosts> = {
      mon: [],
      tue: [],
      wed: [],
      thu: [],
      fri: [],
      sat: [],
      sun: [],
    }
    for (const p of feedPosts) {
      m[p.day].push(p)
    }
    return m
  }, [feedPosts])

  const tabs = (
    <div className="flex flex-wrap gap-2 rounded-xl border border-directed-border bg-directed-bg p-1">
      {(
        [
          ['feed', 'Content Feed'],
          ['calendar', 'Calendar'],
          ['analytics', 'Analytics'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => setDashboardTab(id)}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            dashboardTab === id
              ? 'bg-directed-card text-white shadow-sm'
              : 'text-zinc-500 hover:text-white'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )

  return (
    <div className="px-4 py-6 md:px-8 md:py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="inline-flex rounded-full border border-directed-violet/40 bg-directed-card px-3 py-1 text-xs font-medium text-directed-violet">
            ✦ {state.company.name} · 3 agents active
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white md:text-3xl">Command center</h1>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            to="/generate"
            className="relative inline-flex items-center justify-center overflow-hidden rounded-xl px-6 py-3 text-sm font-bold text-white gradient-cta shadow-[var(--shadow-glow-pulse)]"
          >
            <span className="absolute inset-0 animate-pulse bg-white/10" />
            <span className="relative">Generate Campaign</span>
          </Link>
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center justify-center rounded-xl border border-directed-border bg-directed-card px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-directed-violet/40 hover:text-white"
          >
            Refresh AI visuals
          </button>
        </div>
      </div>

      {tabs}

      <AnimatePresence mode="wait">
        {dashboardTab === 'feed' ? (
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {feedPosts.map((post) => {
              const col = PRODUCT_COLORS[post.productId]?.bar ?? '#7c3aed'
              const prod = products.find((p) => p.id === post.productId)
              const thumb = thumbs[post.id]
              const showImg = Boolean(thumb?.url)
              const showShimmer = !thumb || thumb.loading
              const showErr = thumb?.error && !thumb?.url

              return (
                <div
                  key={post.id}
                  className="rounded-2xl border border-directed-border bg-directed-card p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-lg">{post.platform === 'instagram' ? '📸' : '🎵'}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        post.status === 'posted'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-amber-500/15 text-amber-400'
                      }`}
                    >
                      {post.status === 'posted' ? 'Posted ✓' : 'Scheduled 🕐'}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-zinc-300">{post.caption}</p>
                  <div
                    className="relative mt-3 h-28 overflow-hidden rounded-xl bg-directed-bg"
                    style={{ boxShadow: `inset 0 0 0 1px ${col}33` }}
                  >
                    {showShimmer ? (
                      <div
                        className="absolute inset-0 feed-thumb-shimmer opacity-90"
                        style={{
                          background: `linear-gradient(135deg, ${col}22, transparent 60%)`,
                        }}
                      />
                    ) : null}
                    {showImg ? (
                      <motion.img
                        src={thumb!.url}
                        alt=""
                        className="feed-thumb-living h-full w-full object-cover"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.35 }}
                      />
                    ) : null}
                    {showErr ? (
                      <div className="relative flex h-full flex-col items-center justify-center gap-1 px-3 text-center">
                        <p className="text-[10px] text-zinc-500">Image gen needs API</p>
                        <p className="text-[10px] text-zinc-600">npm run dev + .env key</p>
                      </div>
                    ) : null}
                    <span className="absolute left-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-300/95">
                      AI art
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">
                    {prod?.name} · {WEEK_LABEL[post.day]} {post.timeLabel}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      className="flex-1 rounded-lg border border-directed-border py-2 text-xs font-semibold text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="flex-1 rounded-lg border border-directed-violet/50 py-2 text-xs font-semibold text-directed-violet"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              )
            })}
          </motion.div>
        ) : null}

        {dashboardTab === 'calendar' ? (
          <motion.div
            key="cal"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-7"
          >
            {WEEK_ORDER.map((d) => (
              <div key={d} className="rounded-2xl border border-directed-border bg-directed-card p-3">
                <p className="text-center text-xs font-bold text-zinc-500">{WEEK_LABEL[d]}</p>
                <div className="mt-3 flex flex-col gap-2">
                  {postsByDay[d].map((post) => (
                    <div
                      key={post.id}
                      className="rounded-xl border border-directed-border bg-directed-bg p-2 text-[11px]"
                    >
                      <span>{post.platform === 'instagram' ? '📸' : '🎵'}</span>
                      <p className="mt-1 line-clamp-2 text-zinc-300">{post.caption}</p>
                      <span
                        className="mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold"
                        style={{
                          background: `${PRODUCT_COLORS[post.productId]?.bar}22`,
                          color: PRODUCT_COLORS[post.productId]?.bar,
                        }}
                      >
                        {post.status === 'posted' ? 'Posted' : 'Queued'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        ) : null}

        {dashboardTab === 'analytics' ? (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 space-y-6"
          >
            <div className="relative rounded-2xl border border-directed-border bg-directed-card p-4">
              <button
                type="button"
                onClick={() => setMetricsOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-xl border border-directed-border bg-directed-bg px-4 py-3 text-left text-sm font-semibold text-white"
              >
                Track metrics
                <span className="text-zinc-500">{metricsOpen ? '▲' : '▼'}</span>
              </button>
              {metricsOpen ? (
                <div className="absolute left-4 right-4 z-10 mt-2 max-h-64 overflow-auto rounded-xl border border-directed-border bg-directed-bg p-3 shadow-xl">
                  {ANALYTIC_METRIC_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 hover:bg-directed-card"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMetrics.includes(opt.id)}
                        onChange={() => toggleMetric(opt.id)}
                        className="accent-directed-violet"
                      />
                      <span className="text-sm">{opt.label}</span>
                    </label>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid gap-6 lg:grid-cols-1">
              {products.map((prod) => {
                const color = PRODUCT_COLORS[prod.id]?.bar ?? '#7c3aed'
                const chartData = WEEK_ORDER.map((w) => ({
                  day: WEEK_LABEL[w],
                  posts: analyticsBarsByProduct[prod.id]?.[w] ?? 0,
                }))
                const prodPosts = feedPosts
                  .filter((p) => p.productId === prod.id)
                  .slice(0, 5)

                const insight =
                  prod.id === 'p-summer'
                    ? 'Question hook captions outperform Statement style by 34% — agent auto-adjusted ✓'
                    : prod.id === 'p-student'
                      ? 'Shorter CTAs lifted CTR by 21% on student audiences — agent auto-adjusted ✓'
                      : 'Family bundle posts with “one booking” framing win saves — agent auto-adjusted ✓'

                return (
                  <div
                    key={prod.id}
                    className="rounded-2xl border border-directed-border bg-directed-card p-6"
                  >
                    <h3 className="text-lg font-bold text-white">{prod.name}</h3>
                    <div className="mt-4 h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid stroke="#1e1e2e" vertical={false} />
                          <XAxis dataKey="day" stroke="#71717a" tick={{ fontSize: 11 }} />
                          <YAxis stroke="#71717a" tick={{ fontSize: 11 }} />
                          <Tooltip
                            cursor={false}
                            content={(p) => (
                              <AnalyticsBarTooltip
                                active={p.active}
                                payload={
                                  p.payload as readonly {
                                    name?: string
                                    value?: number
                                    dataKey?: string | number
                                  }[]
                                }
                                label={p.label}
                              />
                            )}
                          />
                          <Bar dataKey="posts" fill={color} radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Recent posts
                    </p>
                    <ul className="mt-2 space-y-2">
                      {prodPosts.map((p, i) => (
                        <li
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-directed-border bg-directed-bg px-3 py-2 text-sm"
                        >
                          <span className="line-clamp-1 text-zinc-400">{p.caption}</span>
                          <span className="shrink-0 rounded-full bg-directed-violet/20 px-2 py-0.5 text-xs font-bold text-directed-violet">
                            {87 - i * 3}/100 🔥
                          </span>
                          <span className="w-full text-xs text-zinc-500">
                            {selectedMetrics
                              .map((m) => {
                                const v =
                                  m === 'reach'
                                    ? '1.2k reach'
                                    : m === 'ctr'
                                      ? '4.3% CTR'
                                      : m === 'clicksPerPost'
                                        ? '312 clicks'
                                        : m === 'followerGrowth'
                                          ? '+42 followers'
                                          : `${metricLabel(m)}: demo`
                                return v
                              })
                              .join(' · ')}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 rounded-xl border border-directed-violet/30 bg-directed-violet/5 p-3 text-sm text-zinc-300">
                      <strong className="text-white">A/B insight</strong>
                      <p className="mt-1 text-zinc-400">{insight}</p>
                    </div>
                    {prod.id === 'p-family' ? (
                      <div className="mt-4 rounded-xl border border-directed-violet/40 bg-directed-bg p-4">
                        <p className="text-sm text-zinc-300">
                          💡 Increasing to 4 posts/day for FlixFamily Bundle could boost reach by
                          ~18%. Adjust?
                        </p>
                        <button
                          type="button"
                          onClick={() => applyFrequencySuggestion('p-family', 4)}
                          className="mt-3 w-full rounded-lg border border-directed-violet py-2 text-sm font-semibold text-directed-violet"
                        >
                          Apply suggestion
                        </button>
                        <p className="mt-2 text-center text-xs text-zinc-600">
                          Global schedule is now {schedule.postsPerDay} posts/day
                        </p>
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
