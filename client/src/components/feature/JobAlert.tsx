import { motion } from 'framer-motion'
import { Check, Info, MessageSquare, Phone, Signal, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatDayLabel, inr } from '@/lib/utils'
import type { Job, PhoneType } from '@/types'

/**
 * Preview of the alert a worker receives when a matching job is posted.
 *
 * Android workers get an app/WhatsApp style card; feature-phone workers get the
 * plain SMS they would actually receive. Nothing is sent from the browser — the
 * copy states clearly that delivery is a backend integration.
 */
export function JobAlertPreview({
  job,
  phoneType,
  onAccept,
  onReject,
  busy,
}: {
  job: Job
  phoneType: PhoneType
  onAccept: () => void
  onReject: () => void
  busy?: boolean
}) {
  const isFeature = phoneType === 'feature'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 22, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -50, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card"
    >
      <div className="flex items-center justify-between gap-2 border-b border-ink-100 bg-ink-50/70 px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wide text-ink-500">
          {isFeature ? <Signal className="h-3.5 w-3.5" aria-hidden /> : <MessageSquare className="h-3.5 w-3.5" aria-hidden />}
          {isFeature ? 'SMS alert preview' : 'App notification preview'}
        </span>
        <motion.span
          className="flex h-2 w-2 rounded-full bg-emerald-500"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          aria-hidden
        />
      </div>

      {isFeature ? (
        /* ------------------------------ SMS style ------------------------------ */
        <div className="p-4">
          <div className="rounded-2xl bg-ink-900 p-4 font-mono text-[13px] leading-relaxed text-emerald-300">
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
              NEW SKILLCONNECT JOB
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-2 text-white">
              {job.title.toUpperCase()}
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-ink-300">
              LOCATION: {job.location}
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-ink-300">
              PAYMENT: {inr(job.budget)}
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="text-ink-300">
              DATE: {formatDayLabel(job.preferredDate).toUpperCase()} {job.preferredTime}
            </motion.p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-2 text-amber-300">
              REPLY 1 = ACCEPT · 2 = REJECT
            </motion.p>
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-snug text-ink-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            This is how the SMS looks on your phone. Actual delivery is handled by the SkillConnect SMS gateway on the
            server — nothing is sent from this screen.
          </p>
        </div>
      ) : (
        /* --------------------------- WhatsApp-ish style -------------------------- */
        <div className="p-4">
          <div className="rounded-2xl bg-[#e7f6ea] p-3.5">
            <div className="rounded-2xl rounded-tl-sm bg-white p-3.5 shadow-sm">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-emerald-700">New SkillConnect job</p>
              <p className="mt-1.5 text-[14.5px] font-bold leading-snug text-ink-900">{job.title}</p>
              <dl className="mt-2 space-y-1 text-[12.5px] text-ink-600">
                <div className="flex gap-1.5">
                  <dt className="font-semibold">Location:</dt>
                  <dd>{job.location}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold">Payment:</dt>
                  <dd className="font-bold text-emerald-700">{inr(job.budget)}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt className="font-semibold">Date:</dt>
                  <dd>
                    {formatDayLabel(job.preferredDate)} {job.preferredTime}
                  </dd>
                </div>
              </dl>
              <p className="mt-2 text-right text-[10.5px] text-ink-400">just now</p>
            </div>
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-snug text-ink-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            Push and WhatsApp delivery are handled by backend integrations. This preview shows what lands on your phone.
          </p>
        </div>
      )}

      <div className="flex gap-2 border-t border-ink-100 p-3">
        <Button variant="outline" fullWidth onClick={onReject} disabled={busy} leftIcon={<X className="h-4 w-4" />}>
          Reject
        </Button>
        <Button variant="success" fullWidth onClick={onAccept} loading={busy} loadingText="Accepting…" leftIcon={<Check className="h-4 w-4" />}>
          Accept
        </Button>
      </div>

      {isFeature && (
        <p className="flex items-center justify-center gap-1.5 border-t border-ink-100 bg-ink-50/60 px-3 py-2 text-[11.5px] text-ink-500">
          <Phone className="h-3 w-3" aria-hidden />
          Workers without smartphones can also accept by calling 44 4000 1200.
        </p>
      )}
    </motion.div>
  )
}
