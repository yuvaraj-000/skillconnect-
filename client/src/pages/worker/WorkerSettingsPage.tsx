import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Bell, BriefcaseBusiness, LogOut, Save, ShieldCheck, Signal, Smartphone, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { ChipGroup, Input, Select } from '@/components/ui/Field'
import { ConfirmDialog } from '@/components/ui/Modal'
import { Avatar, Switch } from '@/components/ui/Primitives'
import { SettingsSection } from '@/components/feature/SettingsSection'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { updateWorker } from '@/services/workerService'
import { toApiFailure } from '@/lib/api'
import { LANGUAGES, LOCATIONS } from '@/lib/constants'
import { maskMobile } from '@/lib/utils'
import type { PhoneType } from '@/types'

export function WorkerSettingsPage() {
  const { user, updateUser, signOut } = useAuth()
  const { workers, refresh } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()

  const me = workers.find((worker) => worker._id === user?.id)

  const [name] = useState(user?.name ?? '')
  const [location, setLocation] = useState(me?.location ?? user?.location ?? '')
  const [languages, setLanguages] = useState<string[]>(me?.languages ?? ['Tamil'])
  const [phoneType, setPhoneType] = useState<PhoneType>(me?.phoneType ?? 'android')
  const [available, setAvailable] = useState(me?.available ?? true)
  const [rate, setRate] = useState(String(me?.hourlyRate ?? ''))
  const [saving, setSaving] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)

  const [prefs, setPrefs] = useState({
    jobAlerts: true,
    smsAlerts: phoneType === 'feature',
    reviewAlerts: true,
    weeklySummary: false,
    hideNumber: true,
  })

  const save = async () => {
    if (!me) return
    setSaving(true)
    try {
      await updateWorker(me._id, {
        location,
        languages,
        phoneType,
        available,
        hourlyRate: Number(rate) || me.hourlyRate,
      })
      updateUser({ location, phoneType })
      toast.success('Profile updated', 'Your working preferences have been saved.')
      void refresh({ silent: true })
    } catch (caught) {
      toast.error('Could not save changes', toApiFailure(caught).message)
    } finally {
      setSaving(false)
    }
  }

  const doSignOut = () => {
    signOut()
    toast.success('Signed out', 'See you again soon.')
    void navigate({ to: '/' })
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Control how you receive work and what customers can see." />

      <div className="space-y-5">
        <SettingsSection icon={BriefcaseBusiness} title="Working preferences" description="These decide which jobs are matched to you.">
          <div className="flex items-center gap-4 pb-4">
            <Avatar name={name} src={user?.photo} size="lg" online={available} />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-white">{name}</p>
              <p className="text-[13px] text-haze-400">
                {me?.profession ?? user?.profession} · {me?.experience ?? '—'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 pt-4 sm:grid-cols-2">
            <Select
              label="Area you work in"
              options={LOCATIONS.map((item) => ({ value: item, label: item }))}
              placeholder="Choose your main area"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
            <Input label="Starting rate (₹)" type="number" min={0} step={50} value={rate} onChange={(event) => setRate(event.target.value)} />
            <Input label="Mobile number" value={maskMobile(user?.mobile)} disabled hint="Your number is your login and cannot be changed here." />
          </div>

          <div className="pt-4">
            <ChipGroup
              label="Languages you speak"
              multiple
              options={LANGUAGES.map((item) => ({ value: item, label: item }))}
              value={languages}
              onChange={setLanguages}
            />
          </div>

          <div className="pt-4">
            <span className="sc-label">Phone type</span>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[
                { value: 'android' as const, icon: Smartphone, title: 'Android phone', text: 'Alerts arrive in the app' },
                { value: 'feature' as const, icon: Signal, title: 'Feature phone', text: 'Alerts arrive by SMS' },
              ].map((option) => {
                const Icon = option.icon
                const active = phoneType === option.value
                return (
                  <motion.button
                    key={option.value}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setPhoneType(option.value)
                      setPrefs((current) => ({ ...current, smsAlerts: option.value === 'feature' }))
                    }}
                    className={`rounded-2xl border p-4 text-left transition-all duration-200 ${
                      active ? 'border-brand-500 bg-brand-500/10 ring-2 ring-brand-500/12' : 'border-white/[0.12] bg-white/[0.035] hover:border-brand-400/35'
                    }`}
                    aria-pressed={active}
                  >
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${active ? 'bg-brand-gradient text-white' : 'bg-white/[0.07] text-haze-400'}`}>
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="mt-2.5 block text-[14px] font-bold text-white">{option.title}</span>
                    <span className="mt-0.5 block text-[12px] text-haze-400">{option.text}</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <div className="pt-2">
            <Switch checked={available} onChange={setAvailable} label="Available for work" description="Turn off while you are busy — you will stop receiving alerts" />
          </div>

          <Button className="mt-4" onClick={() => void save()} loading={saving} loadingText="Saving…" leftIcon={<Save className="h-4 w-4" />}>
            Save changes
          </Button>
        </SettingsSection>

        <SettingsSection icon={Bell} title="Notifications" description="How SkillConnect reaches you about work.">
          <Switch checked={prefs.jobAlerts} onChange={(value) => setPrefs((p) => ({ ...p, jobAlerts: value }))} label="New job alerts" description="Matching jobs posted near you" />
          <Switch
            checked={prefs.smsAlerts}
            onChange={(value) => setPrefs((p) => ({ ...p, smsAlerts: value }))}
            label="SMS alerts"
            description="Recommended if you use a feature phone or switch your data off"
          />
          <Switch checked={prefs.reviewAlerts} onChange={(value) => setPrefs((p) => ({ ...p, reviewAlerts: value }))} label="New reviews" description="When a customer rates your work" />
          <Switch checked={prefs.weeklySummary} onChange={(value) => setPrefs((p) => ({ ...p, weeklySummary: value }))} label="Weekly earnings summary" description="A short recap every Sunday evening" />
        </SettingsSection>

        <SettingsSection icon={ShieldCheck} title="Privacy" description="What customers can see before they book you.">
          <Switch
            checked={prefs.hideNumber}
            onChange={(value) => setPrefs((p) => ({ ...p, hideNumber: value }))}
            label="Hide my number until I accept a job"
            description="Recommended — stops unsolicited calls from people who have not booked"
          />
          <div className="py-3">
            <p className="text-[13px] leading-relaxed text-haze-400">
              Your profile always shows your trade, area, languages, rating and completed job count. Your exact address is
              never shown — only the area you selected.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection icon={LogOut} title="Account" description="Sign out or remove your worker profile.">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setSignOutOpen(true)} leftIcon={<LogOut className="h-4 w-4" />}>
              Logout
            </Button>
            <Button
              variant="ghost"
              className="text-signal-alert hover:bg-signal-alert/12"
              onClick={() => toast.info('Account deletion', 'Contact support on 44 4000 1200 and we will remove your profile within 48 hours.')}
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Delete profile
            </Button>
          </div>
        </SettingsSection>
      </div>

      <ConfirmDialog
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={doSignOut}
        title="Sign out of SkillConnect?"
        message="You will need to verify your mobile number again to sign back in. Job alerts will keep arriving by SMS."
        confirmLabel="Sign out"
        tone="danger"
      />
    </div>
  )
}

export default WorkerSettingsPage
