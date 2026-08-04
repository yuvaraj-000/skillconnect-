import { motion } from 'framer-motion'
import { Copy, Lock, MessageCircle, Phone, Signal, Smartphone } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Primitives'
import { useToast } from '@/context/ToastContext'
import { maskMobile } from '@/lib/utils'
import type { Worker } from '@/types'

/**
 * Contact sheet.
 *
 * The number stays masked until there is an accepted booking between the two
 * parties — the same privacy rule the platform promises on the worker profile.
 */
export function ContactModal({
  worker,
  open,
  onClose,
  unlocked,
  onHire,
}: {
  worker: Worker | null
  open: boolean
  onClose: () => void
  unlocked: boolean
  onHire?: (worker: Worker) => void
}) {
  const toast = useToast()
  if (!worker) return null

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(`+91${worker.mobile}`)
      toast.success('Number copied')
    } catch {
      toast.info(`Worker number: +91 ${worker.mobile}`)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={`Contact ${worker.name}`} size="sm">
      <div className="flex flex-col items-center text-center">
        <Avatar name={worker.name} src={worker.photo} size="xl" online={worker.available} verified={worker.verified} />
        <p className="mt-3 text-[15px] font-bold text-ink-900">{worker.name}</p>
        <p className="text-[13px] text-ink-500">
          {worker.profession} · {worker.location}
        </p>

        <div className="mt-5 w-full rounded-2xl border border-ink-100 bg-ink-50 p-4">
          <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink-400">Mobile number</p>
          <motion.p
            initial={{ opacity: 0, filter: 'blur(6px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.4 }}
            className="mt-1 font-mono text-xl font-extrabold tracking-wide text-ink-900"
          >
            {unlocked ? `+91 ${worker.mobile}` : maskMobile(worker.mobile)}
          </motion.p>

          {!unlocked && (
            <p className="mt-2 flex items-start gap-1.5 text-left text-[12.5px] leading-snug text-ink-500">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
              Numbers are revealed once the worker accepts your job. This protects workers from unsolicited calls.
            </p>
          )}
        </div>

        <div className="mt-4 w-full rounded-2xl border border-brand-100 bg-brand-50/60 p-3.5 text-left">
          <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-brand-800">
            {worker.phoneType === 'feature' ? <Signal className="h-3.5 w-3.5" aria-hidden /> : <Smartphone className="h-3.5 w-3.5" aria-hidden />}
            {worker.phoneType === 'feature' ? 'Uses a feature phone' : 'Uses an Android phone'}
          </p>
          <p className="mt-1 text-[12.5px] leading-snug text-brand-900/70">
            {worker.phoneType === 'feature'
              ? 'Reach them by a normal phone call or SMS — they do not use WhatsApp or in-app chat.'
              : 'You can call or message on WhatsApp. They also receive in-app job updates.'}
          </p>
        </div>

        {unlocked ? (
          <div className="mt-5 grid w-full gap-2 sm:grid-cols-2">
            <a href={`tel:+91${worker.mobile}`} className="contents">
              <Button fullWidth leftIcon={<Phone className="h-4 w-4" />}>
                Call
              </Button>
            </a>
            {worker.phoneType === 'android' ? (
              <a
                href={`https://wa.me/91${worker.mobile}`}
                target="_blank"
                rel="noopener noreferrer"
                className="contents"
              >
                <Button variant="success" fullWidth leftIcon={<MessageCircle className="h-4 w-4" />}>
                  WhatsApp
                </Button>
              </a>
            ) : (
              <a href={`sms:+91${worker.mobile}`} className="contents">
                <Button variant="outline" fullWidth leftIcon={<MessageCircle className="h-4 w-4" />}>
                  Send SMS
                </Button>
              </a>
            )}
            <Button variant="ghost" size="sm" fullWidth className="sm:col-span-2" onClick={() => void copyNumber()} leftIcon={<Copy className="h-3.5 w-3.5" />}>
              Copy number
            </Button>
          </div>
        ) : (
          <div className="mt-5 grid w-full gap-2">
            <Button
              fullWidth
              onClick={() => {
                onHire?.(worker)
                onClose()
              }}
            >
              Send a job request to unlock
            </Button>
            <Button variant="ghost" fullWidth onClick={onClose}>
              Close
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}
