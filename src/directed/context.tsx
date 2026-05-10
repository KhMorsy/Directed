import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createInitialDirectedState } from './demoData'
import type {
  AnalyticsMetric,
  CompanyProfile,
  OnboardingSchedule,
  ProductAgent,
  Weekday,
} from './types'

export const PRODUCT_COLORS: Record<
  string,
  { bar: string; ring: string; label: string }
> = {
  'p-summer': { bar: '#7c3aed', ring: 'ring-violet-500', label: 'Violet' },
  'p-student': { bar: '#3b82f6', ring: 'ring-blue-500', label: 'Blue' },
  'p-family': { bar: '#2dd4bf', ring: 'ring-teal-400', label: 'Teal' },
}

type DirectedContextValue = {
  state: ReturnType<typeof createInitialDirectedState>
  setOnboardingStep: (s: 1 | 2 | 3 | 4) => void
  setCompany: (c: Partial<CompanyProfile>) => void
  setProducts: (p: ProductAgent[]) => void
  updateProduct: (id: string, patch: Partial<ProductAgent>) => void
  setSchedule: (s: Partial<OnboardingSchedule>) => void
  setDaySchedule: (day: Weekday, patch: Partial<OnboardingSchedule['days'][Weekday]>) => void
  setPlatforms: (p: Partial<{ instagram: boolean; tiktok: boolean }>) => void
  setDashboardTab: (t: 'feed' | 'calendar' | 'analytics') => void
  toggleMetric: (m: AnalyticsMetric) => void
  setSelectedMetrics: (m: AnalyticsMetric[]) => void
  applyFrequencySuggestion: (productId: string, newPostsPerDay: number) => void
  /** For inline edit on agents page */
  setPostsPerDay: (n: number) => void
}

const DirectedContext = createContext<DirectedContextValue | null>(null)

export function DirectedProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(createInitialDirectedState)

  const setOnboardingStep = useCallback((onboardingStep: 1 | 2 | 3 | 4) => {
    setState((s) => ({ ...s, onboardingStep }))
  }, [])

  const setCompany = useCallback((c: Partial<CompanyProfile>) => {
    setState((s) => ({ ...s, company: { ...s.company, ...c } }))
  }, [])

  const setProducts = useCallback((products: ProductAgent[]) => {
    setState((s) => ({ ...s, products }))
  }, [])

  const updateProduct = useCallback((id: string, patch: Partial<ProductAgent>) => {
    setState((s) => ({
      ...s,
      products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }, [])

  const setSchedule = useCallback((patch: Partial<OnboardingSchedule>) => {
    setState((s) => ({ ...s, schedule: { ...s.schedule, ...patch } }))
  }, [])

  const setDaySchedule = useCallback(
    (day: Weekday, patch: Partial<OnboardingSchedule['days'][Weekday]>) => {
      setState((s) => ({
        ...s,
        schedule: {
          ...s.schedule,
          days: {
            ...s.schedule.days,
            [day]: { ...s.schedule.days[day], ...patch },
          },
        },
      }))
    },
    [],
  )

  const setPlatforms = useCallback((p: Partial<{ instagram: boolean; tiktok: boolean }>) => {
    setState((s) => ({ ...s, platforms: { ...s.platforms, ...p } }))
  }, [])

  const setDashboardTab = useCallback((dashboardTab: 'feed' | 'calendar' | 'analytics') => {
    setState((s) => ({ ...s, dashboardTab }))
  }, [])

  const toggleMetric = useCallback((m: AnalyticsMetric) => {
    setState((s) => {
      const has = s.selectedMetrics.includes(m)
      const selectedMetrics = has
        ? s.selectedMetrics.filter((x) => x !== m)
        : [...s.selectedMetrics, m]
      return { ...s, selectedMetrics }
    })
  }, [])

  const setSelectedMetrics = useCallback((selectedMetrics: AnalyticsMetric[]) => {
    setState((s) => ({ ...s, selectedMetrics }))
  }, [])

  const setPostsPerDay = useCallback((postsPerDay: number) => {
    setState((s) => ({ ...s, schedule: { ...s.schedule, postsPerDay } }))
  }, [])

  const applyFrequencySuggestion = useCallback((_productId: string, newPostsPerDay: number) => {
    setState((s) => ({
      ...s,
      schedule: { ...s.schedule, postsPerDay: newPostsPerDay },
    }))
  }, [])

  const value = useMemo(
    () => ({
      state,
      setOnboardingStep,
      setCompany,
      setProducts,
      updateProduct,
      setSchedule,
      setDaySchedule,
      setPlatforms,
      setDashboardTab,
      toggleMetric,
      setSelectedMetrics,
      applyFrequencySuggestion,
      setPostsPerDay,
    }),
    [
      state,
      setOnboardingStep,
      setCompany,
      setProducts,
      updateProduct,
      setSchedule,
      setDaySchedule,
      setPlatforms,
      setDashboardTab,
      toggleMetric,
      setSelectedMetrics,
      applyFrequencySuggestion,
      setPostsPerDay,
    ],
  )

  return <DirectedContext.Provider value={value}>{children}</DirectedContext.Provider>
}

export function useDirected() {
  const ctx = useContext(DirectedContext)
  if (!ctx) throw new Error('useDirected requires DirectedProvider')
  return ctx
}
