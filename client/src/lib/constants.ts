import {
  Wrench,
  Zap,
  Scissors,
  Hammer,
  PaintRoller,
  Car,
  type LucideIcon,
} from 'lucide-react'
import type { ExperienceBand, JobStatus, Language, Profession } from '@/types'

export const APP_NAME = 'SkillConnect'
export const TAGLINE = 'Find trusted local workers. Get work done.'

export interface ServiceMeta {
  profession: Profession
  label: string
  slug: string
  icon: LucideIcon
  blurb: string
  examples: string[]
  gradient: string
  tint: string
  accent: string
  startingAt: number
}

export const SERVICES: ServiceMeta[] = [
  {
    profession: 'Plumber',
    label: 'Plumbing',
    slug: 'plumbing',
    icon: Wrench,
    blurb: 'Leaks, blockages, fittings, motors and tank work — fixed the same day where possible.',
    examples: ['Leak repair', 'Tap & sink fitting', 'Geyser installation', 'Motor & tank'],
    gradient: 'from-sky-500 to-blue-600',
    tint: 'bg-sky-50 text-sky-700 border-sky-100',
    accent: '#0284c7',
    startingAt: 299,
  },
  {
    profession: 'Electrician',
    label: 'Electrical',
    slug: 'electrical',
    icon: Zap,
    blurb: 'Wiring, switches, fans, inverters and emergency call-outs by licensed electricians.',
    examples: ['House wiring', 'Fan & light fitting', 'Inverter setup', 'Short-circuit repair'],
    gradient: 'from-amber-400 to-orange-500',
    tint: 'bg-amber-50 text-amber-700 border-amber-100',
    accent: '#f59e0b',
    startingAt: 349,
  },
  {
    profession: 'Tailor',
    label: 'Tailoring',
    slug: 'tailoring',
    icon: Scissors,
    blurb: 'Stitching, alterations and festive wear from tailors who deliver on time.',
    examples: ['Blouse stitching', 'Alterations', 'Curtains', 'Uniforms'],
    gradient: 'from-pink-500 to-rose-500',
    tint: 'bg-rose-50 text-rose-700 border-rose-100',
    accent: '#e11d48',
    startingAt: 199,
  },
  {
    profession: 'Carpenter',
    label: 'Carpentry',
    slug: 'carpentry',
    icon: Hammer,
    blurb: 'Furniture, wardrobes, modular kitchens and repairs by seasoned craftsmen.',
    examples: ['Wardrobe & shelves', 'Door repair', 'Modular kitchen', 'Furniture polish'],
    gradient: 'from-amber-600 to-yellow-700',
    tint: 'bg-orange-50 text-orange-700 border-orange-100',
    accent: '#b45309',
    startingAt: 399,
  },
  {
    profession: 'Painter',
    label: 'Painting',
    slug: 'painting',
    icon: PaintRoller,
    blurb: 'Interior, exterior, texture and waterproofing with clean, covered worksites.',
    examples: ['Interior painting', 'Texture finish', 'Waterproofing', 'Wood polish'],
    gradient: 'from-violet-500 to-purple-600',
    tint: 'bg-violet-50 text-violet-700 border-violet-100',
    accent: '#7c3aed',
    startingAt: 249,
  },
  {
    profession: 'Mechanic',
    label: 'Mechanic',
    slug: 'mechanic',
    icon: Car,
    blurb: 'Doorstep two-wheeler and car service, breakdown help and battery replacement.',
    examples: ['Doorstep service', 'Battery replacement', 'AC service', 'Breakdown help'],
    gradient: 'from-emerald-500 to-teal-600',
    tint: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    accent: '#059669',
    startingAt: 349,
  },
]

export const PROFESSIONS: Profession[] = SERVICES.map((service) => service.profession)

export const serviceFor = (profession?: string): ServiceMeta =>
  SERVICES.find((service) => service.profession === profession) ?? SERVICES[0]

export const serviceBySlug = (slug?: string): ServiceMeta | undefined =>
  SERVICES.find((service) => service.slug === slug)

export const EXPERIENCE_BANDS: ExperienceBand[] = ['0-1 Years', '1-3 Years', '3-5 Years', '5-10 Years', '10+ Years']

export const EXPERIENCE_WEIGHT: Record<ExperienceBand, number> = {
  '0-1 Years': 1,
  '1-3 Years': 2,
  '3-5 Years': 3,
  '5-10 Years': 4,
  '10+ Years': 5,
}

export const LANGUAGES: Language[] = ['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam', 'Kannada']

export const LOCATIONS = [
  'T. Nagar, Chennai',
  'Adyar, Chennai',
  'Velachery, Chennai',
  'Anna Nagar, Chennai',
  'Mylapore, Chennai',
  'Guindy, Chennai',
  'Porur, Chennai',
  'Tambaram, Chennai',
  'OMR, Chennai',
  'Nungambakkam, Chennai',
  'Ashok Nagar, Chennai',
  'Perungudi, Chennai',
]

export const STATUS_META: Record<JobStatus, { label: string; className: string; dot: string }> = {
  open: {
    label: 'Open',
    className: 'bg-brand-50 text-brand-700 border-brand-100',
    dot: 'bg-brand-500',
  },
  requested: {
    label: 'Awaiting worker',
    className: 'bg-amber-50 text-amber-700 border-amber-100',
    dot: 'bg-amber-500',
  },
  accepted: {
    label: 'Accepted',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    dot: 'bg-emerald-500',
  },
  in_progress: {
    label: 'In progress',
    className: 'bg-violet-50 text-violet-700 border-violet-100',
    dot: 'bg-violet-500',
  },
  completed: {
    label: 'Completed',
    className: 'bg-ink-100 text-ink-700 border-ink-200',
    dot: 'bg-ink-500',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-red-50 text-red-700 border-red-100',
    dot: 'bg-red-500',
  },
}

export const TIME_SLOTS = [
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
]

export const REVIEW_CATEGORIES = [
  { key: 'professionalism', label: 'Professionalism' },
  { key: 'quality', label: 'Quality of work' },
  { key: 'punctuality', label: 'Punctuality' },
  { key: 'communication', label: 'Communication' },
] as const
