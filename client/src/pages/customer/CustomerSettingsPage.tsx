import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Bell, LogOut, MapPin, Save, ShieldCheck, Trash2, UserRound } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { ConfirmDialog } from '@/components/ui/Modal'
import { Avatar, Switch } from '@/components/ui/Primitives'
import { SettingsSection } from '@/components/feature/SettingsSection'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { updateCustomer } from '@/services/authService'
import { toApiFailure } from '@/lib/api'
import { LANGUAGES, LOCATIONS } from '@/lib/constants'
import { maskMobile } from '@/lib/utils'

export function CustomerSettingsPage() {
  const { user, updateUser, signOut } = useAuth()
  const { refresh } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name ?? '')
  const [location, setLocation] = useState(user?.location ?? '')
  const [language, setLanguage] = useState('Tamil')
  const [saving, setSaving] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)

  const [prefs, setPrefs] = useState({
    jobUpdates: true,
    workerMessages: true,
    reminders: true,
    marketing: false,
    hideNumber: true,
    shareLocation: true,
  })

  const save = async () => {
    if (!user) return
    if (name.trim().length < 2) {
      toast.error('Please enter your full name')
      return
    }

    setSaving(true)
    try {
      await updateCustomer(user.id, { name: name.trim(), location })
      updateUser({ name: name.trim(), location })
      toast.success('Profile updated', 'Your details have been saved.')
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
      <PageHeader title="Settings" subtitle="Manage your account, notifications and privacy." />

      <div className="space-y-5">
        <SettingsSection icon={UserRound} title="Profile" description="How workers see you when you book them.">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name ?? 'SkillConnect'} src={user?.photo} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-white">{user?.name}</p>
              <p className="text-[13px] text-haze-400">Customer account</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input label="Full name" value={name} onChange={(event) => setName(event.target.value)} />
            <Input
              label="Mobile number"
              value={maskMobile(user?.mobile)}
              disabled
              hint="Your number is your login and cannot be changed here."
            />
            <Select
              label="Your area"
              options={LOCATIONS.map((item) => ({ value: item, label: item }))}
              placeholder="Choose your locality"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
            <Select
              label="Preferred language"
              options={LANGUAGES.map((item) => ({ value: item, label: item }))}
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            />
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-haze-500">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            Your area decides which workers are matched to your jobs first.
          </p>

          <Button className="mt-5" onClick={() => void save()} loading={saving} loadingText="Saving…" leftIcon={<Save className="h-4 w-4" />}>
            Save changes
          </Button>
        </SettingsSection>

        <SettingsSection icon={Bell} title="Notifications" description="Choose what SkillConnect tells you about.">
          <Switch checked={prefs.jobUpdates} onChange={(value) => setPrefs((p) => ({ ...p, jobUpdates: value }))} label="Job status updates" description="Accepted, started, completed and cancelled" />
          <Switch checked={prefs.workerMessages} onChange={(value) => setPrefs((p) => ({ ...p, workerMessages: value }))} label="Worker messages" description="When a worker responds to your request" />
          <Switch checked={prefs.reminders} onChange={(value) => setPrefs((p) => ({ ...p, reminders: value }))} label="Booking reminders" description="The evening before a scheduled visit" />
          <Switch checked={prefs.marketing} onChange={(value) => setPrefs((p) => ({ ...p, marketing: value }))} label="Offers and new services" description="Occasional updates about new trades in your area" />
        </SettingsSection>

        <SettingsSection icon={ShieldCheck} title="Privacy" description="You control what workers can see.">
          <Switch
            checked={prefs.hideNumber}
            onChange={(value) => setPrefs((p) => ({ ...p, hideNumber: value }))}
            label="Hide my number until a job is accepted"
            description="Recommended — workers only get your number once they confirm"
          />
          <Switch
            checked={prefs.shareLocation}
            onChange={(value) => setPrefs((p) => ({ ...p, shareLocation: value }))}
            label="Share my area for matching"
            description="Turning this off makes matching much less accurate"
          />
        </SettingsSection>

        <SettingsSection icon={LogOut} title="Account" description="Sign out or remove your SkillConnect account.">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setSignOutOpen(true)} leftIcon={<LogOut className="h-4 w-4" />}>
              Logout
            </Button>
            <Button
              variant="ghost"
              className="text-signal-alert hover:bg-signal-alert/12"
              onClick={() => toast.info('Account deletion', 'Contact support and we will remove your account within 48 hours.')}
              leftIcon={<Trash2 className="h-4 w-4" />}
            >
              Delete account
            </Button>
          </div>
        </SettingsSection>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-4 text-center text-[12.5px] text-haze-500">
          SkillConnect · Preferences are stored on this device until notification delivery is connected.
        </motion.p>
      </div>

      <ConfirmDialog
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={doSignOut}
        title="Sign out of SkillConnect?"
        message="You will need to verify your mobile number again to sign back in."
        confirmLabel="Sign out"
        tone="danger"
      />
    </div>
  )
}

export default CustomerSettingsPage
