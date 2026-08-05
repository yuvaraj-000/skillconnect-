import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { CalendarDays, PlusCircle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Primitives'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { toApiFailure } from '@/lib/api'
import { cn, formatDayLabel, inr } from '@/lib/utils'
import { serviceFor } from '@/lib/constants'
import type { Worker } from '@/types'

/**
 * Hiring always attaches a worker to a real job, so the customer either picks
 * one of their open jobs in the same trade or is taken to post a new one.
 */
export function HireWorkerModal({ worker, open, onClose }: { worker: Worker | null; open: boolean; onClose: () => void }) {
  const { jobs, hire } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)

  if (!worker) return null

  const service = serviceFor(worker.profession)
  const openJobs = jobs.filter((job) => job.profession === worker.profession && ['open', 'requested'].includes(job.status))

  const sendRequest = async () => {
    if (!selected) return
    setSubmitting(true)
    try {
      await hire(selected, worker)
      toast.success('Job request sent 🎉', `${worker.name} has been notified and will respond shortly.`)
      onClose()
      void navigate({ to: '/customer/bookings' })
    } catch (caught) {
      toast.error('Could not send the request', toApiFailure(caught).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Hire ${worker.name}`} description={`Pick which ${worker.profession.toLowerCase()} job to send.`}>
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5">
        <Avatar name={worker.name} src={worker.photo} size="md" online={worker.available} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14.5px] font-bold text-white">{worker.name}</p>
          <p className="truncate text-[12.5px] text-haze-400">
            {worker.profession} · {worker.experience} · {inr(worker.hourlyRate)}
          </p>
        </div>
      </div>

      {openJobs.length > 0 ? (
        <div className="mt-5 space-y-2">
          <p className="text-[13px] font-bold text-haze-200">Your open {service.label.toLowerCase()} jobs</p>
          {openJobs.map((job) => {
            const active = selected === job._id
            return (
              <motion.button
                key={job._id}
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() => setSelected(job._id)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200',
                  active ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/15' : 'border-white/[0.12] bg-white/[0.035] hover:border-brand-400/35',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition-colors',
                    active ? 'border-brand-500 bg-brand-500' : 'border-white/[0.16]',
                  )}
                >
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-bold text-white">{job.title}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[12px] text-haze-400">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" aria-hidden />
                      {formatDayLabel(job.preferredDate)}
                    </span>
                    <span className="font-semibold text-haze-200">{inr(job.budget)}</span>
                  </span>
                </span>
              </motion.button>
            )
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.03] p-5 text-center">
          <p className="text-[14px] font-bold text-white">No open {service.label.toLowerCase()} job yet</p>
          <p className="mt-1 text-[13px] leading-relaxed text-haze-400">
            Post the job first and we will send it straight to {worker.name.split(' ')[0]}.
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={openJobs.length ? 'outline' : 'primary'}
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => {
            onClose()
            void navigate({ to: '/customer/post-job', search: { profession: worker.profession, workerId: worker._id } })
          }}
        >
          Post a new job
        </Button>
        {openJobs.length > 0 && (
          <Button disabled={!selected} loading={submitting} loadingText="Sending…" onClick={() => void sendRequest()}>
            Send job request
          </Button>
        )}
      </div>
    </Modal>
  )
}
