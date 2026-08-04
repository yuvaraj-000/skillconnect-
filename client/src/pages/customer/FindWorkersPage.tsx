import { useMemo, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, SlidersHorizontal, Users, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { WorkerCard } from '@/components/cards/WorkerCard'
import { ContactModal } from '@/components/feature/ContactModal'
import { HireWorkerModal } from '@/components/feature/HireWorkerModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, ErrorState, SkeletonGrid } from '@/components/ui/Feedback'
import { FilterPills, SearchBar, Switch } from '@/components/ui/Primitives'
import { Select } from '@/components/ui/Field'
import { Stagger, StaggerItem } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { EXPERIENCE_WEIGHT, LANGUAGES, LOCATIONS, PROFESSIONS } from '@/lib/constants'
import { areaOf, distanceFor } from '@/lib/utils'
import type { Profession, Worker } from '@/types'

type SortKey = 'match' | 'rating' | 'experience' | 'distance' | 'price'

const SORTS: Array<{ value: SortKey; label: string }> = [
  { value: 'match', label: 'Best match' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'experience', label: 'Most experienced' },
  { value: 'distance', label: 'Nearest first' },
  { value: 'price', label: 'Lowest rate' },
]

export function FindWorkersPage() {
  const { user } = useAuth()
  const { workers, loading, error, refresh, refreshing, isFavourite, toggleFavourite, jobs } = useAppData()
  const search = useSearch({ strict: false }) as { profession?: string }

  const [query, setQuery] = useState('')
  const [profession, setProfession] = useState<Profession | 'all'>((search.profession as Profession) ?? 'all')
  const [language, setLanguage] = useState('')
  const [location, setLocation] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [sort, setSort] = useState<SortKey>('match')
  const [showFilters, setShowFilters] = useState(false)
  const [contactWorker, setContactWorker] = useState<Worker | null>(null)
  const [hireTarget, setHireTarget] = useState<Worker | null>(null)

  const myArea = areaOf(user?.location ?? '').toLowerCase()

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase()

    const filtered = workers.filter((worker) => {
      if (profession !== 'all' && worker.profession !== profession) return false
      if (language && !worker.languages.includes(language)) return false
      if (location && worker.location !== location) return false
      if (availableOnly && !worker.available) return false
      if (verifiedOnly && !worker.verified) return false
      if (needle) {
        const haystack = [worker.name, worker.profession, worker.location, worker.about ?? '', ...worker.skills].join(' ').toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      return true
    })

    const distance = (worker: Worker) => distanceFor(worker._id, areaOf(worker.location).toLowerCase() === myArea)

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'rating':
          return b.rating - a.rating
        case 'experience':
          return (EXPERIENCE_WEIGHT[b.experience] ?? 0) - (EXPERIENCE_WEIGHT[a.experience] ?? 0)
        case 'distance':
          return distance(a) - distance(b)
        case 'price':
          return (a.hourlyRate ?? 0) - (b.hourlyRate ?? 0)
        default: {
          // "Best match" blends local-ness, availability and rating.
          const score = (worker: Worker) =>
            (areaOf(worker.location).toLowerCase() === myArea ? 25 : 0) +
            (worker.available ? 15 : 0) +
            worker.rating * 8 +
            (EXPERIENCE_WEIGHT[worker.experience] ?? 0) * 2 +
            (worker.verified ? 5 : 0)
          return score(b) - score(a)
        }
      }
    })
  }, [workers, query, profession, language, location, availableOnly, verifiedOnly, sort, myArea])

  const activeFilters = [language, location, availableOnly && 'available', verifiedOnly && 'verified'].filter(Boolean).length

  const clearFilters = () => {
    setLanguage('')
    setLocation('')
    setAvailableOnly(false)
    setVerifiedOnly(false)
  }

  if (error && !workers.length) return <ErrorState onRetry={() => void refresh()} retrying={refreshing} />

  return (
    <div>
      <PageHeader
        title="Find workers"
        subtitle={`${results.length} skilled worker${results.length === 1 ? '' : 's'} matching your filters`}
        actions={
          <LinkButton to="/customer/post-job" variant="outline">
            Post a job instead
          </LinkButton>
        }
      />

      <div className="sticky top-[calc(var(--sc-nav-h)+0.25rem)] z-20 -mx-4 mb-5 bg-void-900/80 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex gap-2">
          <SearchBar value={query} onChange={setQuery} placeholder="Search by name, skill or area…" className="flex-1" />
          <Button
            variant={showFilters || activeFilters ? 'soft' : 'outline'}
            size="md"
            onClick={() => setShowFilters((open) => !open)}
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            className="shrink-0"
            aria-expanded={showFilters}
          >
            <span className="hidden sm:inline">Filters</span>
            {activeFilters > 0 && (
              <span className="ml-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                {activeFilters}
              </span>
            )}
          </Button>
        </div>

        <FilterPills
          className="mt-3"
          value={profession}
          onChange={setProfession}
          options={[{ value: 'all' as const, label: 'All trades' }, ...PROFESSIONS.map((item) => ({ value: item, label: item }))]}
          counts={{
            all: workers.length,
            ...Object.fromEntries(PROFESSIONS.map((item) => [item, workers.filter((worker) => worker.profession === item).length])),
          }}
        />

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-3 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4 shadow-glass">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Select
                    label="Language"
                    placeholder="Any language"
                    options={LANGUAGES.map((item) => ({ value: item, label: item }))}
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                  />
                  <Select
                    label="Area"
                    placeholder="Anywhere nearby"
                    options={LOCATIONS.map((item) => ({ value: item, label: item }))}
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  />
                  <Select
                    label="Sort by"
                    options={SORTS.map((item) => ({ value: item.value, label: item.label }))}
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortKey)}
                  />
                </div>

                <div className="mt-1 grid gap-x-6 sm:grid-cols-2">
                  <Switch checked={availableOnly} onChange={setAvailableOnly} label="Available now only" description="Hide workers who are on another job" />
                  <Switch checked={verifiedOnly} onChange={setVerifiedOnly} label="Verified workers only" description="ID and trade checked by SkillConnect" />
                </div>

                {activeFilters > 0 && (
                  <Button variant="ghost" size="sm" className="mt-2" onClick={clearFilters} leftIcon={<X className="h-3.5 w-3.5" />}>
                    Clear filters
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {loading ? (
        <SkeletonGrid count={6} />
      ) : results.length ? (
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.07} viewport={false}>
          <AnimatePresence mode="popLayout">
            {results.map((worker) => (
              <StaggerItem key={worker._id}>
                <WorkerCard
                  worker={worker}
                  distanceKm={distanceFor(worker._id, areaOf(worker.location).toLowerCase() === myArea)}
                  isFavourite={isFavourite(worker._id)}
                  onFavourite={(id) => void toggleFavourite(id)}
                  onContact={setContactWorker}
                  onHire={setHireTarget}
                />
              </StaggerItem>
            ))}
          </AnimatePresence>
        </Stagger>
      ) : (
        <EmptyState
          icon={<Search className="h-7 w-7" />}
          title="No workers match those filters"
          message="Try widening the area, clearing a filter, or post the job — matching workers get alerted the moment they join."
          action={
            <Button onClick={() => { clearFilters(); setQuery(''); setProfession('all') }} leftIcon={<Users className="h-4 w-4" />}>
              Reset filters
            </Button>
          }
          secondaryAction={
            <LinkButton to="/customer/post-job" variant="outline">
              Post a job
            </LinkButton>
          }
        />
      )}

      <ContactModal
        worker={contactWorker}
        open={Boolean(contactWorker)}
        onClose={() => setContactWorker(null)}
        unlocked={jobs.some(
          (job) => job.customerId === user?.id && job.workerId === contactWorker?._id && ['accepted', 'in_progress', 'completed'].includes(job.status),
        )}
        onHire={setHireTarget}
      />
      <HireWorkerModal worker={hireTarget} open={Boolean(hireTarget)} onClose={() => setHireTarget(null)} />
    </div>
  )
}

export default FindWorkersPage
