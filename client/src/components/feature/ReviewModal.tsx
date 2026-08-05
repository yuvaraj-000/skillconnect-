import { useState } from 'react'
import { motion } from 'framer-motion'
import { PartyPopper } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Field'
import { Avatar, RatingStars } from '@/components/ui/Primitives'
import { SuccessCheck } from '@/components/ui/Motion'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { toApiFailure } from '@/lib/api'
import { REVIEW_CATEGORIES } from '@/lib/constants'
import { sleep } from '@/lib/utils'
import type { Job, ReviewCategories } from '@/types'

const RATING_WORDS = ['', 'Poor', 'Below average', 'Good', 'Very good', 'Excellent']

export function ReviewModal({ job, open, onClose }: { job: Job | null; open: boolean; onClose: () => void }) {
  const { submitReview } = useAppData()
  const { user } = useAuth()
  const toast = useToast()

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [categories, setCategories] = useState<ReviewCategories>({
    professionalism: 0,
    quality: 0,
    punctuality: 0,
    communication: 0,
  })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  if (!job) return null

  const reset = () => {
    setRating(0)
    setComment('')
    setCategories({ professionalism: 0, quality: 0, punctuality: 0, communication: 0 })
    setDone(false)
    setError('')
  }

  const close = () => {
    onClose()
    window.setTimeout(reset, 250)
  }

  const submit = async () => {
    if (!rating) {
      setError('Please choose a star rating first.')
      return
    }
    setSubmitting(true)
    setError('')

    try {
      await submitReview({
        jobId: job._id,
        jobTitle: job.title,
        workerId: job.workerId ?? '',
        customerId: user?.id ?? job.customerId,
        customerName: user?.name ?? job.customerName,
        rating,
        comment: comment.trim(),
        categories: {
          professionalism: categories.professionalism || rating,
          quality: categories.quality || rating,
          punctuality: categories.punctuality || rating,
          communication: categories.communication || rating,
        },
      })

      setDone(true)
      toast.success('Review submitted 🎉', `Thanks for rating ${job.workerName}.`)
      await sleep(1900)
      close()
    } catch (caught) {
      const failure = toApiFailure(caught)
      setError(failure.message)
      toast.error('Could not submit your review', failure.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open={open} onClose={close} title={done ? undefined : 'Rate your experience'} hideClose={done} disableBackdropClose={done} size="md">
      {done ? (
        <div className="py-6 text-center">
          <div className="mx-auto w-fit">
            <SuccessCheck size={88} />
          </div>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <h3 className="mt-5 text-xl font-extrabold text-white">Thank you for the feedback</h3>
            <p className="mt-1.5 text-[14.5px] text-haze-400">
              Your review is now on {job.workerName}’s profile and their rating has been updated.
            </p>
            <motion.div
              className="mt-4 flex justify-center"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.55, type: 'spring', stiffness: 300, damping: 18 }}
            >
              <RatingStars value={rating} size="lg" showValue={false} />
            </motion.div>
          </motion.div>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5">
            <Avatar name={job.workerName ?? 'Worker'} size="md" />
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-bold text-white">{job.workerName}</p>
              <p className="truncate text-[12.5px] text-haze-400">{job.title}</p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-[13.5px] font-semibold text-haze-200">How was the overall experience?</p>
            <div className="mt-3 flex justify-center">
              <RatingStars value={rating} size="xl" interactive showValue={false} onChange={(value) => { setRating(value); setError('') }} />
            </div>
            <motion.p
              key={rating}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 h-5 text-[13.5px] font-bold text-brand-300"
            >
              {RATING_WORDS[rating] ?? ''}
            </motion.p>
          </div>

          <div className="mt-5 space-y-3 rounded-2xl border border-white/[0.08] p-4">
            <p className="text-[13px] font-bold text-haze-200">Rate the details (optional)</p>
            {REVIEW_CATEGORIES.map((category) => (
              <div key={category.key} className="flex items-center justify-between gap-3">
                <span className="text-[13.5px] text-haze-300">{category.label}</span>
                <RatingStars
                  value={categories[category.key]}
                  size="sm"
                  interactive
                  showValue={false}
                  onChange={(value) => setCategories((current) => ({ ...current, [category.key]: value }))}
                />
              </div>
            ))}
          </div>

          <Textarea
            containerClassName="mt-5"
            label="Add a comment"
            placeholder={`What should other customers know about working with ${job.workerName?.split(' ')[0] ?? 'this worker'}?`}
            value={comment}
            maxLength={500}
            onChange={(event) => setComment(event.target.value)}
            hint={`${comment.length}/500`}
          />

          {error && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-[13px] font-medium text-signal-alert" role="alert">
              {error}
            </motion.p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={close}>
              Maybe later
            </Button>
            <Button loading={submitting} loadingText="Submitting…" onClick={() => void submit()} leftIcon={<PartyPopper className="h-4 w-4" />}>
              Submit review
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
