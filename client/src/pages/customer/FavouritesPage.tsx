import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, HeartOff, Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { WorkerCard } from '@/components/cards/WorkerCard'
import { ContactModal } from '@/components/feature/ContactModal'
import { HireWorkerModal } from '@/components/feature/HireWorkerModal'
import { Button, LinkButton } from '@/components/ui/Button'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { areaOf, distanceFor } from '@/lib/utils'
import type { Worker } from '@/types'

export function FavouritesPage() {
  const { user } = useAuth()
  const { workers, favourites, jobs, loading, toggleFavourite } = useAppData()
  const [contactWorker, setContactWorker] = useState<Worker | null>(null)
  const [hireTarget, setHireTarget] = useState<Worker | null>(null)

  const saved = useMemo(() => workers.filter((worker) => favourites.includes(worker._id)), [workers, favourites])
  const myArea = areaOf(user?.location ?? '').toLowerCase()

  return (
    <div>
      <PageHeader
        title="Favourite workers"
        subtitle={saved.length ? `${saved.length} worker${saved.length === 1 ? '' : 's'} saved for quick re-hiring` : 'Save the workers you want to call again.'}
        actions={
          <LinkButton to="/customer/find-workers" variant="outline" leftIcon={<Search className="h-4 w-4" />}>
            Find more workers
          </LinkButton>
        }
      />

      {loading ? (
        <SkeletonGrid count={3} />
      ) : saved.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {saved.map((worker, index) => (
              <motion.div
                key={worker._id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.22 } }}
                transition={{ delay: Math.min(index * 0.07, 0.4), type: 'spring', stiffness: 320, damping: 28 }}
                className="relative"
              >
                <WorkerCard
                  worker={worker}
                  distanceKm={distanceFor(worker._id, areaOf(worker.location).toLowerCase() === myArea)}
                  onContact={setContactWorker}
                  onHire={setHireTarget}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute right-3 top-3 z-10 text-signal-alert hover:bg-signal-alert/12"
                  onClick={() => void toggleFavourite(worker._id)}
                  leftIcon={<HeartOff className="h-3.5 w-3.5" />}
                  aria-label={`Remove ${worker.name} from favourites`}
                >
                  Remove
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <EmptyState
          icon={<Heart className="h-7 w-7" />}
          title="No favourite workers yet"
          message="Tap the heart on any worker card to keep them here — handy when you find someone you want to call again."
          action={
            <LinkButton to="/customer/find-workers" leftIcon={<Search className="h-4 w-4" />}>
              Browse workers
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

export default FavouritesPage
