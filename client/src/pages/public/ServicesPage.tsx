import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Users } from 'lucide-react'
import { LinkButton, Button } from '@/components/ui/Button'
import { GradientBlobs, Reveal, Stagger, StaggerItem } from '@/components/ui/Motion'
import { Avatar, RatingStars } from '@/components/ui/Primitives'
import { WorkerCardSkeleton } from '@/components/ui/Feedback'
import { SERVICES } from '@/lib/constants'
import { cn, inr } from '@/lib/utils'
import { useAppData } from '@/context/AppDataContext'
import { getSession } from '@/lib/authStore'
import type { Profession } from '@/types'

export function ServicesPage() {
  const { workers, loading } = useAppData()
  const navigate = useNavigate()
  const [preview, setPreview] = useState<Profession | null>(null)

  const workersFor = (profession: Profession) => workers.filter((worker) => worker.profession === profession)

  const openDiscovery = (profession: Profession) => {
    const session = getSession()
    if (session?.user.role === 'customer') {
      void navigate({ to: '/customer/find-workers', search: { profession } })
    } else {
      setPreview((current) => (current === profession ? null : profession))
    }
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-void-950 py-14 sm:py-20">
        <GradientBlobs />
        <div className="sc-container relative text-center">
          <Reveal>
            <span className="sc-chip mx-auto border-brand-400/25 bg-brand-500/14 text-brand-300">Services</span>
            <h1 className="mt-4 text-[32px] font-extrabold tracking-tight sm:text-5xl">
              Every trade you need, <span className="sc-gradient-text">one platform</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-haze-300">
              Pick a category to see who is available near you, what they charge and how customers rated their last jobs.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="sc-container pb-20 sm:pb-24">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
          {SERVICES.map((service) => {
            const Icon = service.icon
            const available = workersFor(service.profession)
            const online = available.filter((worker) => worker.available).length
            const expanded = preview === service.profession

            return (
              <StaggerItem key={service.profession}>
                <motion.article
                  id={service.slug}
                  layout
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  className={cn(
                    'group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-3xl border bg-white/[0.035] p-6 shadow-glass transition-shadow hover:shadow-lift',
                    expanded ? 'border-brand-400/50 ring-1 ring-brand-400/25' : 'border-white/[0.08]',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        'grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-glass transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3',
                        service.gradient,
                      )}
                    >
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-signal-live/12 px-2.5 py-1 text-[11.5px] font-bold text-signal-live">
                      <Users className="h-3 w-3" aria-hidden />
                      {available.length} worker{available.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-white">{service.label}</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-haze-400">{service.blurb}</p>

                  <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2">
                    {service.examples.map((example) => (
                      <li key={example} className="flex items-center gap-1.5 text-[12.5px] text-haze-300">
                        <Check className="h-3.5 w-3.5 shrink-0 text-signal-live" aria-hidden />
                        {example}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 text-[13px]">
                    <span className="text-haze-400">
                      from <span className="font-bold text-white">{inr(service.startingAt)}</span>
                    </span>
                    <span className="font-semibold text-signal-live">{online} available now</span>
                  </div>

                  <Button
                    className="mt-4"
                    fullWidth
                    onClick={() => openDiscovery(service.profession)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {expanded ? 'Hide workers' : 'View workers'}
                  </Button>

                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-4">
                        {available.slice(0, 3).map((worker) => (
                          <li key={worker._id} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-2.5">
                            <Avatar name={worker.name} size="sm" online={worker.available} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13.5px] font-bold text-white">{worker.name}</span>
                              <span className="block truncate text-[11.5px] text-haze-400">{worker.location}</span>
                            </span>
                            <RatingStars value={worker.rating} size="sm" showValue />
                          </li>
                        ))}
                        {available.length === 0 && (
                          <li className="rounded-2xl bg-white/[0.04] p-3 text-center text-[13px] text-haze-400">
                            No {service.label.toLowerCase()} workers in your area yet.
                          </li>
                        )}
                      </ul>
                      <LinkButton to="/signin" variant="soft" fullWidth className="mt-3">
                        Sign in to hire a {service.profession.toLowerCase()}
                      </LinkButton>
                    </motion.div>
                  )}
                </motion.article>
              </StaggerItem>
            )
          })}
        </Stagger>

        {loading && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <WorkerCardSkeleton key={index} />
            ))}
          </div>
        )}

        <Reveal delay={0.15}>
          <div className="mt-14 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-8 text-center sm:p-12">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Cannot find your trade?</h2>
            <p className="mx-auto mt-2.5 max-w-lg text-[15px] leading-relaxed text-haze-400">
              We add new categories based on what customers search for. Tell us what you need and we will find workers for it.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton to="/contact" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Request a service
              </LinkButton>
              <LinkButton to="/worker/register" variant="outline">
                Join as a worker
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  )
}

export default ServicesPage
