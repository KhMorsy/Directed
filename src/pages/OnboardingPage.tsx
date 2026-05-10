import { useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDirected } from '../directed/context'
import type { BrandVoice, ContentGoal, Industry, Weekday } from '../directed/types'

const INDUSTRIES: Industry[] = [
  'Transportation',
  'Technology',
  'Retail',
  'Food & Beverage',
  'Health & Fitness',
  'Finance',
  'Other',
]

const VOICES: BrandVoice[] = ['Professional', 'Playful', 'Inspirational', 'Bold']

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

function GoalCard({
  selected,
  title,
  subtitle,
  onClick,
}: {
  selected: boolean
  title: string
  subtitle: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 flex-col rounded-xl border p-4 text-left transition ${
        selected
          ? 'border-directed-violet bg-directed-violet/10 shadow-[0_0_0_1px_rgba(124,58,237,0.35)]'
          : 'border-directed-border bg-directed-bg hover:border-directed-violet/30'
      }`}
    >
      <span className="text-sm font-bold text-white">{title}</span>
      <span className="mt-1 text-xs text-zinc-500">{subtitle}</span>
    </button>
  )
}

function ProductEditor({
  productIndex,
}: {
  productIndex: number
}) {
  const { state, updateProduct } = useDirected()
  const p = state.products[productIndex]
  if (!p) return null
  const [tagInput, setTagInput] = useState('')

  const goals: { id: ContentGoal; title: string; sub: string }[] = [
    { id: 'awareness', title: 'Drive Awareness', sub: 'Reach new travelers' },
    { id: 'convert', title: 'Convert Followers', sub: 'Clicks & bookings' },
    { id: 'community', title: 'Build Community', sub: 'Conversation & loyalty' },
  ]

  const addTag = () => {
    const t = tagInput.trim()
    if (!t || p.features.includes(t)) return
    updateProduct(p.id, { features: [...p.features, t] })
    setTagInput('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    }
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file?.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => updateProduct(p.id, { photoDataUrl: String(reader.result) })
    reader.readAsDataURL(file)
  }

  return (
    <div className="rounded-2xl border border-directed-border bg-directed-bg p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-directed-violet">
        Product {productIndex + 1}
      </p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div>
          <label className="text-xs font-medium text-zinc-500">Product Name</label>
          <input
            className="mt-1 w-full rounded-lg border border-directed-border bg-directed-card px-3 py-2 text-sm text-white outline-none focus:border-directed-violet"
            value={p.name}
            onChange={(e) => updateProduct(p.id, { name: e.target.value })}
          />
        </div>
        <div>
          <label className="text-xs font-medium text-zinc-500">Key Features (Enter to add)</label>
          <input
            className="mt-1 w-full rounded-lg border border-directed-border bg-directed-card px-3 py-2 text-sm text-white outline-none focus:border-directed-violet"
            placeholder="e.g. Free WiFi"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {p.features.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1 rounded-full border border-directed-border bg-directed-card px-2.5 py-0.5 text-xs text-zinc-300"
              >
                {f}
                <button
                  type="button"
                  className="text-zinc-500 hover:text-white"
                  onClick={() =>
                    updateProduct(p.id, { features: p.features.filter((x) => x !== f) })
                  }
                  aria-label={`Remove ${f}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs font-medium text-zinc-500">Content Goal</p>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        {goals.map((g) => (
          <GoalCard
            key={g.id}
            selected={p.goal === g.id}
            title={g.title}
            subtitle={g.sub}
            onClick={() => updateProduct(p.id, { goal: g.id })}
          />
        ))}
      </div>
      <div
        className="mt-4 rounded-xl border border-dashed border-directed-border bg-directed-card/50 p-6 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept="image/*"
          className="hidden"
          id={`photo-${p.id}`}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (!file) return
            const reader = new FileReader()
            reader.onload = () => updateProduct(p.id, { photoDataUrl: String(reader.result) })
            reader.readAsDataURL(file)
          }}
        />
        {p.photoDataUrl ? (
          <img
            src={p.photoDataUrl}
            alt=""
            className="mx-auto max-h-36 rounded-lg object-cover"
          />
        ) : (
          <label htmlFor={`photo-${p.id}`} className="cursor-pointer text-sm text-zinc-400">
            Drop product photo here or <span className="text-directed-violet">browse</span>
          </label>
        )}
      </div>
    </div>
  )
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const { state, setCompany, setSchedule, setDaySchedule, setPlatforms, setOnboardingStep } =
    useDirected()
  const { company, schedule, platforms, onboardingStep } = state

  return (
    <div className="min-h-screen bg-directed-bg text-zinc-300">
      <header className="border-b border-directed-border bg-directed-card/30">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 md:px-6">
          <Link to="/" className="text-sm font-bold text-white">
            Directed<span className="text-directed-violet"> AI</span>
          </Link>
          <span className="rounded-full border border-directed-violet/40 bg-directed-bg px-3 py-1 text-xs font-medium text-directed-violet">
            ✦ 3 min setup
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 md:px-6">
        <div className="mb-8 flex gap-2">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setOnboardingStep(s as 1 | 2 | 3 | 4)}
              className={`h-1.5 flex-1 rounded-full transition ${onboardingStep >= s ? 'bg-directed-violet' : 'bg-zinc-800'}`}
            />
          ))}
        </div>

        <motion.div
          key={onboardingStep}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-directed-border bg-directed-card p-6 md:p-8"
        >
          {onboardingStep === 1 ? (
            <>
              <h1 className="text-xl font-bold text-white">Company profile</h1>
              <p className="mt-1 text-sm text-zinc-500">Tell the agent who you are.</p>
              <div className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-medium text-zinc-500">Company Name</label>
                  <input
                    className="mt-1 w-full rounded-lg border border-directed-border bg-directed-bg px-3 py-2 text-sm text-white"
                    value={company.name}
                    onChange={(e) => setCompany({ name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-500">Industry</label>
                  <select
                    className="mt-1 w-full rounded-lg border border-directed-border bg-directed-bg px-3 py-2 text-sm text-white"
                    value={company.industry}
                    onChange={(e) => setCompany({ industry: e.target.value as Industry })}
                  >
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-500">Brand Voice</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {VOICES.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setCompany({ brandVoice: v })}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                          company.brandVoice === v
                            ? 'border-directed-violet bg-directed-violet/15 text-white'
                            : 'border-directed-border text-zinc-400'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-500">Describe your company</label>
                  <textarea
                    className="mt-1 min-h-[100px] w-full rounded-lg border border-directed-border bg-directed-bg px-3 py-2 text-sm text-white"
                    value={company.description}
                    onChange={(e) => setCompany({ description: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-500">Target audience</label>
                  <textarea
                    className="mt-1 min-h-[80px] w-full rounded-lg border border-directed-border bg-directed-bg px-3 py-2 text-sm text-white"
                    value={company.audience}
                    onChange={(e) => setCompany({ audience: e.target.value })}
                  />
                </div>
              </div>
            </>
          ) : null}

          {onboardingStep === 2 ? (
            <>
              <h1 className="text-xl font-bold text-white">Add products</h1>
              <p className="mt-1 text-sm text-zinc-500">Three FlixBus offers—ready to promote.</p>
              <div className="mt-6 space-y-6">
                {state.products.map((_, i) => (
                  <ProductEditor key={state.products[i].id} productIndex={i} />
                ))}
              </div>
            </>
          ) : null}

          {onboardingStep === 3 ? (
            <>
              <h1 className="text-xl font-bold text-white">Posting schedule</h1>
              <p className="mt-1 text-sm text-zinc-500">Set how aggressively your agent posts.</p>
              <div className="mt-8 text-center">
                <p className="text-4xl font-bold text-white tabular-nums">
                  {schedule.postsPerDay}{' '}
                  <span className="text-lg font-semibold text-zinc-500">posts / day</span>
                </p>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={schedule.postsPerDay}
                  onChange={(e) => setSchedule({ postsPerDay: Number(e.target.value) })}
                  className="mt-6 w-full accent-directed-violet"
                />
              </div>
              <div className="mt-6 flex items-center justify-between rounded-xl border border-directed-border bg-directed-bg px-4 py-3">
                <span className="text-sm text-white">Post on weekends?</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={schedule.weekendsEnabled}
                  onClick={() => setSchedule({ weekendsEnabled: !schedule.weekendsEnabled })}
                  className={`relative h-7 w-12 rounded-full transition ${schedule.weekendsEnabled ? 'bg-directed-violet' : 'bg-zinc-700'}`}
                >
                  <span
                    className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition ${schedule.weekendsEnabled ? 'left-6' : 'left-0.5'}`}
                  />
                </button>
              </div>
              <details
                className="mt-4 rounded-xl border border-directed-border bg-directed-bg"
                onToggle={(e) =>
                  setSchedule({ customExpanded: (e.target as HTMLDetailsElement).open })
                }
              >
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-white">
                  Custom schedule
                </summary>
                <div className="space-y-3 border-t border-directed-border p-4">
                  {WEEK_ORDER.map((d) => (
                    <div
                      key={d}
                      className="flex flex-wrap items-center gap-3 rounded-lg border border-directed-border/60 bg-directed-card/50 px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setDaySchedule(d, { enabled: !schedule.days[d].enabled })
                        }
                        className={`h-8 w-8 rounded-md text-xs font-bold ${
                          schedule.days[d].enabled
                            ? 'bg-directed-violet text-white'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {WEEK_LABEL[d]}
                      </button>
                      <input
                        type="time"
                        disabled={!schedule.days[d].enabled}
                        value={schedule.days[d].start}
                        onChange={(e) => setDaySchedule(d, { start: e.target.value })}
                        className="rounded border border-directed-border bg-directed-bg px-2 py-1 text-xs text-white"
                      />
                      <span className="text-zinc-600">–</span>
                      <input
                        type="time"
                        disabled={!schedule.days[d].enabled}
                        value={schedule.days[d].end}
                        onChange={(e) => setDaySchedule(d, { end: e.target.value })}
                        className="rounded border border-directed-border bg-directed-bg px-2 py-1 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </details>
              <div className="mt-6 rounded-xl border border-directed-violet/40 bg-directed-violet/5 p-4 text-sm text-zinc-300">
                <p className="font-semibold text-directed-violet">💡 Smart suggestion</p>
                <p className="mt-2 leading-relaxed text-zinc-400">
                  Based on your industry, posting 3x/day increases lead generation by ~12%
                  compared to 1x/day. Your agent will auto-adjust this over time.
                </p>
              </div>
            </>
          ) : null}

          {onboardingStep === 4 ? (
            <>
              <h1 className="text-xl font-bold text-white">Choose platforms</h1>
              <p className="mt-1 text-sm text-zinc-500">Where your agents publish.</p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPlatforms({ instagram: !platforms.instagram })}
                  className={`rounded-2xl border p-6 text-left transition ${
                    platforms.instagram
                      ? 'border-directed-violet bg-directed-violet/10'
                      : 'border-directed-border bg-directed-bg'
                  }`}
                >
                  <span className="text-2xl">📸</span>
                  <p className="mt-3 text-lg font-bold text-white">Instagram</p>
                  <p className="text-xs text-zinc-500">Reels + feed</p>
                </button>
                <button
                  type="button"
                  onClick={() => setPlatforms({ tiktok: !platforms.tiktok })}
                  className={`rounded-2xl border p-6 text-left transition ${
                    platforms.tiktok
                      ? 'border-directed-blue bg-directed-blue/10'
                      : 'border-directed-border bg-directed-bg'
                  }`}
                >
                  <span className="text-2xl">🎵</span>
                  <p className="mt-3 text-lg font-bold text-white">TikTok</p>
                  <p className="text-xs text-zinc-500">Short video</p>
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="gradient-cta mt-8 w-full rounded-xl py-3.5 text-sm font-bold text-white shadow-[var(--shadow-glow-violet)]"
              >
                Launch My Agent
              </button>
            </>
          ) : null}

          {onboardingStep < 4 ? (
            <div className="mt-8 flex justify-end gap-3">
              {onboardingStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setOnboardingStep(Math.max(1, onboardingStep - 1) as 1 | 2 | 3 | 4)}
                  className="rounded-xl border border-directed-border px-4 py-2 text-sm font-semibold text-white"
                >
                  Back
                </button>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  setOnboardingStep(Math.min(4, onboardingStep + 1) as 1 | 2 | 3 | 4)
                }
                className="rounded-xl border border-directed-violet bg-directed-violet/20 px-4 py-2 text-sm font-semibold text-white"
              >
                Continue
              </button>
            </div>
          ) : null}
        </motion.div>
      </main>
    </div>
  )
}
