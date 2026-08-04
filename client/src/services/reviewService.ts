import { API, withFallback } from '@/lib/api'
import { local } from '@/lib/localDb'
import type { Review, ReviewCategories } from '@/types'

export interface CreateReviewInput {
  jobId: string
  jobTitle?: string
  workerId: string
  customerId: string
  customerName: string
  rating: number
  comment: string
  categories: ReviewCategories
}

/** GET /api/reviews */
export async function getReviews(filters: { workerId?: string; customerId?: string } = {}): Promise<Review[]> {
  return withFallback(
    async () => {
      const { data } = await API.get<{ reviews: Review[] }>('/reviews', { params: filters })
      return data.reviews
    },
    () => {
      let reviews = local.listReviews()
      if (filters.workerId) reviews = reviews.filter((review) => review.workerId === filters.workerId)
      if (filters.customerId) reviews = reviews.filter((review) => review.customerId === filters.customerId)
      return reviews
    },
  )
}

/** POST /api/reviews */
export async function createReview(input: CreateReviewInput): Promise<Review> {
  return withFallback(
    async () => {
      const { data } = await API.post<{ review: Review }>('/reviews', input)
      // Mirror locally so the worker's rating updates instantly everywhere.
      local.createReview(input)
      return data.review
    },
    () => local.createReview(input),
  )
}
