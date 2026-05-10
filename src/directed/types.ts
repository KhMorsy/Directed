export type ContentGoal = 'awareness' | 'convert' | 'community'

export type Industry =
  | 'Transportation'
  | 'Technology'
  | 'Retail'
  | 'Food & Beverage'
  | 'Health & Fitness'
  | 'Finance'
  | 'Other'

export type BrandVoice = 'Professional' | 'Playful' | 'Inspirational' | 'Bold'

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type DaySchedule = {
  enabled: boolean
  start: string
  end: string
}

export type DashboardPostStatus = 'scheduled' | 'posted'

export type Platform = 'instagram' | 'tiktok'

export type DashboardPost = {
  id: string
  productId: string
  platform: Platform
  caption: string
  status: DashboardPostStatus
  /** HH:mm label */
  timeLabel: string
  day: Weekday
  score?: number
  metrics?: Partial<Record<AnalyticsMetric, string>>
}

export type AnalyticsMetric =
  | 'impressions'
  | 'reach'
  | 'clicksPerPost'
  | 'saves'
  | 'shares'
  | 'comments'
  | 'followerGrowth'
  | 'ctr'
  | 'storyViews'
  | 'linkClicks'

export const ANALYTIC_METRIC_OPTIONS: { id: AnalyticsMetric; label: string }[] = [
  { id: 'impressions', label: 'Impressions' },
  { id: 'reach', label: 'Reach' },
  { id: 'clicksPerPost', label: 'Clicks per Post' },
  { id: 'saves', label: 'Saves' },
  { id: 'shares', label: 'Shares' },
  { id: 'comments', label: 'Comments' },
  { id: 'followerGrowth', label: 'Follower Growth' },
  { id: 'ctr', label: 'CTR' },
  { id: 'storyViews', label: 'Story Views' },
  { id: 'linkClicks', label: 'Link Clicks' },
]

export type ProductAgent = {
  id: string
  name: string
  features: string[]
  goal: ContentGoal
  photoDataUrl: string | null
}

export type CompanyProfile = {
  name: string
  industry: Industry
  brandVoice: BrandVoice
  description: string
  audience: string
}

export type OnboardingSchedule = {
  postsPerDay: number
  weekendsEnabled: boolean
  customExpanded: boolean
  /** Per-day preferred window */
  days: Record<Weekday, DaySchedule>
}

export type DirectedState = {
  company: CompanyProfile
  products: ProductAgent[]
  schedule: OnboardingSchedule
  platforms: { instagram: boolean; tiktok: boolean }
  dashboardTab: 'feed' | 'calendar' | 'analytics'
  feedPosts: DashboardPost[]
  selectedMetrics: AnalyticsMetric[]
  /** Bar heights 0-100 per weekday for chart */
  analyticsBarsByProduct: Record<string, Record<Weekday, number>>
  onboardingStep: 1 | 2 | 3 | 4
}
