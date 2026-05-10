import type {
  CompanyProfile,
  DashboardPost,
  DirectedState,
  OnboardingSchedule,
  ProductAgent,
  Weekday,
} from './types'

const DAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

function defaultSchedule(): OnboardingSchedule {
  const days = {} as OnboardingSchedule['days']
  for (const d of DAYS) {
    const weekend = d === 'sat' || d === 'sun'
    days[d] = {
      enabled: true,
      start: '08:00',
      end: '12:00',
    }
    if (weekend) {
      days[d] = { enabled: true, start: '10:00', end: '14:00' }
    }
  }
  return {
    postsPerDay: 3,
    weekendsEnabled: true,
    customExpanded: false,
    days,
  }
}

export const DEMO_COMPANY: CompanyProfile = {
  name: 'FlixBus',
  industry: 'Transportation',
  brandVoice: 'Bold',
  description:
    "Europe's largest intercity bus network. Sustainable, affordable, connected travel across 40+ countries.",
  audience:
    '18–35 budget-conscious travelers across Europe planning city breaks, study trips, and summer holidays.',
}

export const DEMO_PRODUCTS: ProductAgent[] = [
  {
    id: 'p-summer',
    name: 'Sommer-Routen Italien 2026',
    features: ['New Milan route', 'From €9.99', 'Eco-friendly coaches', 'Free WiFi'],
    goal: 'awareness',
    photoDataUrl: null,
  },
  {
    id: 'p-student',
    name: 'Student Pass',
    features: ['Unlimited rides', '30% discount', 'Flexible booking', 'No commitment'],
    goal: 'convert',
    photoDataUrl: null,
  },
  {
    id: 'p-family',
    name: 'FlixFamily Bundle',
    features: [
      'Up to 4 travelers',
      'Save 40% vs individual tickets',
      'Free kids under 14',
      'One booking for the whole family',
    ],
    goal: 'community',
    photoDataUrl: null,
  },
]

function demoFeedPosts(): DashboardPost[] {
  return [
    {
      id: 'fp-1',
      productId: 'p-summer',
      platform: 'tiktok',
      caption: 'POV: summer in Italy starts at one seat on the bus 🇮🇹 Sommer-Routen 2026—grab yours early.',
      status: 'scheduled',
      timeLabel: '14:00',
      day: 'mon',
      score: 87,
      metrics: { reach: '1.2k', ctr: '4.3%', followerGrowth: '+42' },
    },
    {
      id: 'fp-2',
      productId: 'p-student',
      platform: 'instagram',
      caption: 'Study hard. Travel smarter. Student Pass: flexible rides, real savings.',
      status: 'posted',
      timeLabel: '09:30',
      day: 'mon',
      score: 82,
      metrics: { reach: '980', ctr: '3.1%', clicksPerPost: '126' },
    },
    {
      id: 'fp-3',
      productId: 'p-family',
      platform: 'instagram',
      caption: 'One booking. Four smiles. FlixFamily Bundle—travel together for less.',
      status: 'scheduled',
      timeLabel: '18:15',
      day: 'tue',
      score: 91,
      metrics: { reach: '2.4k', ctr: '5.0%', saves: '312' },
    },
    {
      id: 'fp-4',
      productId: 'p-summer',
      platform: 'instagram',
      caption: 'Milan is calling. New route energy + summer sunsets from €9.99.',
      status: 'posted',
      timeLabel: '11:00',
      day: 'wed',
      score: 85,
    },
    {
      id: 'fp-5',
      productId: 'p-student',
      platform: 'tiktok',
      caption: '“Unlimited rides” sounds fake until you see the pass. 30% off—students only.',
      status: 'scheduled',
      timeLabel: '19:45',
      day: 'thu',
      score: 79,
    },
    {
      id: 'fp-6',
      productId: 'p-family',
      platform: 'tiktok',
      caption: 'Kids under 14? Covered. Parents on a budget? Also covered.',
      status: 'posted',
      timeLabel: '08:20',
      day: 'fri',
      score: 88,
    },
  ]
}

function demoBars(): Record<string, Record<Weekday, number>> {
  return {
    'p-summer': {
      mon: 62,
      tue: 48,
      wed: 71,
      thu: 55,
      fri: 64,
      sat: 38,
      sun: 42,
    },
    'p-student': {
      mon: 44,
      tue: 58,
      wed: 52,
      thu: 66,
      fri: 49,
      sat: 72,
      sun: 61,
    },
    'p-family': {
      mon: 51,
      tue: 54,
      wed: 46,
      thu: 59,
      fri: 63,
      sat: 77,
      sun: 68,
    },
  }
}

export function createInitialDirectedState(): DirectedState {
  return {
    company: { ...DEMO_COMPANY },
    products: DEMO_PRODUCTS.map((p) => ({ ...p, features: [...p.features] })),
    schedule: defaultSchedule(),
    platforms: { instagram: true, tiktok: true },
    dashboardTab: 'feed',
    feedPosts: demoFeedPosts(),
    selectedMetrics: ['reach', 'clicksPerPost', 'ctr', 'followerGrowth'],
    analyticsBarsByProduct: demoBars(),
    onboardingStep: 1,
  }
}
