import { motion } from 'framer-motion'
import { Compass, Home, Search } from 'lucide-react'
import { LinkButton } from '@/components/ui/Button'
import { GradientBlobs } from '@/components/ui/Motion'
import { WorkerCharacter } from '@/components/illustrations/WorkerCharacter'
import { Logo } from '@/components/layout/Logo'

export function NotFoundPage() {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-mesh px-4">
      <GradientBlobs />

      <div className="absolute left-0 right-0 top-0">
        <div className="sc-container flex h-[var(--sc-nav-h)] items-center">
          <Logo />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg text-center"
      >
        <div className="mx-auto w-40">
          <WorkerCharacter palette="amber" />
        </div>

        <motion.p
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-2 text-[64px] font-extrabold leading-none tracking-tight sc-gradient-text sm:text-[84px]"
        >
          404
        </motion.p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">This page is off the job site</h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-500">
          The link may be out of date, or the job you were looking for has been completed and archived.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <LinkButton to="/" size="lg" leftIcon={<Home className="h-4 w-4" />}>
            Go home
          </LinkButton>
          <LinkButton to="/services" size="lg" variant="outline" leftIcon={<Search className="h-4 w-4" />}>
            Browse services
          </LinkButton>
        </div>

        <p className="mt-6 inline-flex items-center gap-1.5 text-[13px] text-ink-400">
          <Compass className="h-3.5 w-3.5" aria-hidden />
          Lost? Every SkillConnect journey starts from the home page.
        </p>
      </motion.div>
    </div>
  )
}

export default NotFoundPage
