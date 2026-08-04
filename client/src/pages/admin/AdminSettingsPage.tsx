import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { Database, LogOut, MessageSquare, Server, ShieldCheck, SlidersHorizontal, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { ConfirmDialog } from '@/components/ui/Modal'
import { Chip, Switch } from '@/components/ui/Primitives'
import { SettingsSection } from '@/components/feature/SettingsSection'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { API, pingServer } from '@/lib/api'
import { resetDb } from '@/lib/localDb'
import { LOCATIONS } from '@/lib/constants'

export function AdminSettingsPage() {
  const { signOut } = useAuth()
  const { connection, refresh } = useAppData()
  const toast = useToast()
  const navigate = useNavigate()

  const [online, setOnline] = useState<boolean | null>(null)
  const [checking, setChecking] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)

  const [platform, setPlatform] = useState({
    autoVerify: false,
    smsAlerts: true,
    whatsappAlerts: true,
    hideNumbers: true,
    allowCancellation: true,
  })
  const [matching, setMatching] = useState({ radiusKm: '10', city: LOCATIONS[0] })

  useEffect(() => {
    void checkServer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connection])

  const checkServer = async () => {
    setChecking(true)
    setOnline(await pingServer())
    setChecking(false)
  }

  const doReset = () => {
    resetDb()
    setResetOpen(false)
    toast.success('Local cache cleared', 'Demo data has been restored on this device.')
    void refresh()
  }

  return (
    <div>
      <PageHeader title="Platform settings" subtitle="Operational controls for the SkillConnect platform." />

      <div className="space-y-5">
        <SettingsSection icon={Server} title="API connection" description="Where this console reads its data from.">
          <div className="flex flex-wrap items-center gap-3 py-3">
            <Chip tone={online ? 'success' : online === false ? 'danger' : 'neutral'}>
              {online === null ? 'Checking…' : online ? 'Server reachable' : 'Server unreachable'}
            </Chip>
            <code className="rounded-lg bg-white/[0.07] px-2 py-1 font-mono text-[12px] text-haze-200">{API.defaults.baseURL}</code>
            <Button size="sm" variant="outline" loading={checking} loadingText="Checking…" onClick={() => void checkServer()}>
              Test connection
            </Button>
          </div>
          <p className="py-3 text-[13px] leading-relaxed text-haze-400">
            When the API cannot be reached, SkillConnect falls back to a cached demo dataset so the product stays usable.
            Every figure in this console is recomputed locally in that mode.
          </p>
        </SettingsSection>

        <SettingsSection icon={SlidersHorizontal} title="Matching" description="How jobs are distributed to workers." delay={0.06}>
          <div className="grid gap-4 py-3 sm:grid-cols-2">
            <Input
              label="Default matching radius (km)"
              type="number"
              min={1}
              max={50}
              value={matching.radiusKm}
              onChange={(event) => setMatching((current) => ({ ...current, radiusKm: event.target.value }))}
              hint="Workers beyond this distance are ranked lower, not excluded."
            />
            <Select
              label="Primary city"
              options={LOCATIONS.map((item) => ({ value: item, label: item }))}
              value={matching.city}
              onChange={(event) => setMatching((current) => ({ ...current, city: event.target.value }))}
            />
          </div>
          <Switch
            checked={platform.autoVerify}
            onChange={(value) => setPlatform((current) => ({ ...current, autoVerify: value }))}
            label="Auto-verify new workers"
            description="Not recommended — verification is the platform's main trust signal"
          />
          <Switch
            checked={platform.allowCancellation}
            onChange={(value) => setPlatform((current) => ({ ...current, allowCancellation: value }))}
            label="Allow customers to cancel accepted jobs"
            description="Workers are notified immediately when this happens"
          />
        </SettingsSection>

        <SettingsSection icon={MessageSquare} title="Notification delivery" description="Channels used to reach workers and customers." delay={0.12}>
          <Switch
            checked={platform.smsAlerts}
            onChange={(value) => setPlatform((current) => ({ ...current, smsAlerts: value }))}
            label="SMS job alerts"
            description="Essential for feature-phone workers — requires an SMS gateway on the server"
          />
          <Switch
            checked={platform.whatsappAlerts}
            onChange={(value) => setPlatform((current) => ({ ...current, whatsappAlerts: value }))}
            label="WhatsApp job alerts"
            description="For Android workers who have opted in"
          />
          <div className="py-3">
            <p className="rounded-2xl bg-signal-warn/12 p-3.5 text-[12.5px] leading-relaxed text-signal-warn">
              SMS and WhatsApp delivery are backend integrations. The frontend previews the exact message a worker
              receives but never sends anything itself.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection icon={ShieldCheck} title="Privacy" description="Platform-wide privacy rules." delay={0.18}>
          <Switch
            checked={platform.hideNumbers}
            onChange={(value) => setPlatform((current) => ({ ...current, hideNumbers: value }))}
            label="Mask phone numbers until a job is accepted"
            description="Applies to both customers and workers"
          />
        </SettingsSection>

        <SettingsSection icon={Database} title="Local data" description="Cache stored in this browser." delay={0.24}>
          <div className="flex flex-col gap-2 py-3 sm:flex-row">
            <Button variant="outline" onClick={() => setResetOpen(true)} leftIcon={<Trash2 className="h-4 w-4" />}>
              Clear local cache
            </Button>
            <Button variant="ghost" onClick={() => void refresh()} >
              Reload from API
            </Button>
          </div>
        </SettingsSection>

        <SettingsSection icon={LogOut} title="Session" description="End your admin session." delay={0.3}>
          <div className="py-3">
            <Button variant="outline" onClick={() => setSignOutOpen(true)} leftIcon={<LogOut className="h-4 w-4" />}>
              Logout
            </Button>
          </div>
        </SettingsSection>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-4 text-center text-[12.5px] text-haze-500">
          Platform toggles are held in this session until an admin settings endpoint is added to the API.
        </motion.p>
      </div>

      <ConfirmDialog
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        onConfirm={() => {
          signOut()
          toast.success('Signed out of the admin console')
          void navigate({ to: '/' })
        }}
        title="Sign out of the admin console?"
        message="You will need to sign in again from the sign-in page."
        confirmLabel="Sign out"
      />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={doReset}
        title="Clear the local cache?"
        message="Cached workers, jobs, reviews and notifications on this device will be replaced with the demo dataset. Data on the server is not touched."
        confirmLabel="Clear cache"
      />
    </div>
  )
}

export default AdminSettingsPage
