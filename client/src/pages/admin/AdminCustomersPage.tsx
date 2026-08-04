import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Users } from 'lucide-react'
import { PageHeader } from '@/components/layout/AppShell'
import { Button } from '@/components/ui/Button'
import { EmptyState, SkeletonGrid } from '@/components/ui/Feedback'
import { Avatar, Chip, SearchBar } from '@/components/ui/Primitives'
import { StatsCard } from '@/components/cards/StatsCard'
import { getAllCustomers } from '@/services/authService'
import { useAppData } from '@/context/AppDataContext'
import { useToast } from '@/context/ToastContext'
import { formatDate, inr } from '@/lib/utils'
import type { Customer } from '@/types'

export function AdminCustomersPage() {
  const { jobs, connection } = useAppData()
  const toast = useToast()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    getAllCustomers()
      .then((rows) => !cancelled && setCustomers(rows))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [connection])

  const enriched = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return customers
      .map((customer) => {
        const theirJobs = jobs.filter((job) => job.customerId === customer._id)
        return {
          customer,
          jobCount: theirJobs.length,
          completed: theirJobs.filter((job) => job.status === 'completed').length,
          spend: theirJobs.filter((job) => job.status === 'completed').reduce((sum, job) => sum + (job.budget || 0), 0),
        }
      })
      .filter((row) => !needle || [row.customer.name, row.customer.mobile, row.customer.location].join(' ').toLowerCase().includes(needle))
  }, [customers, jobs, query])

  const totals = useMemo(
    () => ({
      customers: customers.length,
      jobs: enriched.reduce((sum, row) => sum + row.jobCount, 0),
      spend: enriched.reduce((sum, row) => sum + row.spend, 0),
    }),
    [customers, enriched],
  )

  const exportCsv = () => {
    const header = ['Name', 'Mobile', 'Area', 'Jobs posted', 'Completed', 'Spend', 'Joined']
    const lines = enriched.map((row) =>
      [row.customer.name, row.customer.mobile, row.customer.location, row.jobCount, row.completed, row.spend, row.customer.createdAt]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `skillconnect-customers-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    toast.success('Export ready', `${enriched.length} customers exported.`)
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${enriched.length} of ${customers.length} registered customers`}
        actions={
          <Button variant="outline" onClick={exportCsv} leftIcon={<Download className="h-4 w-4" />}>
            Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatsCard label="Registered customers" value={totals.customers} icon={Users} tone="violet" />
        <StatsCard label="Jobs posted" value={totals.jobs} icon={Users} tone="brand" delay={0.08} />
        <StatsCard label="Completed job value" value={totals.spend} prefix="₹" icon={Users} tone="emerald" delay={0.16} />
      </div>

      <SearchBar className="mb-5 mt-6" value={query} onChange={setQuery} placeholder="Search customers by name, mobile or area…" />

      {loading ? (
        <SkeletonGrid count={6} />
      ) : enriched.length ? (
        <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.035] shadow-glass">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-white/[0.03] text-[11.5px] font-bold uppercase tracking-wide text-haze-400">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Area</th>
                  <th className="px-5 py-3">Jobs posted</th>
                  <th className="px-5 py-3">Completed</th>
                  <th className="px-5 py-3 text-right">Spend</th>
                </tr>
              </thead>
              <tbody>
                {enriched.map((row, index) => (
                  <motion.tr
                    key={row.customer._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.04, 0.4) }}
                    className="border-t border-white/[0.06] transition-colors hover:bg-brand-500/08"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={row.customer.name} src={row.customer.photo} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-bold text-white">{row.customer.name}</p>
                          <p className="text-[11.5px] text-haze-500">
                            +91 {row.customer.mobile} · joined {formatDate(row.customer.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-haze-300">{row.customer.location || '—'}</td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-haze-100">{row.jobCount}</td>
                    <td className="px-5 py-3">
                      <Chip tone={row.completed > 0 ? 'success' : 'neutral'}>{row.completed} completed</Chip>
                    </td>
                    <td className="px-5 py-3 text-right text-[13px] font-bold text-white">{inr(row.spend)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={<Users className="h-7 w-7" />}
          title="No customers found"
          message="Nobody matches that search yet."
          action={
            <Button variant="outline" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      )}
    </div>
  )
}

export default AdminCustomersPage
