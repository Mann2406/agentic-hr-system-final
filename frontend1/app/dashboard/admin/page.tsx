'use client'

// app/dashboard/admin/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'
import AdminLayout from '@/components/admin/AdminLayout'
import { Skeleton } from '@/components/ui/skeleton'
import HiringVelocityChart from '@/components/hr/HiringVelocityChart'
import AgentEfficiencyChart from '@/components/hr/AgentEfficiencyChart'
import { PipelineSummary, HiringVelocityPoint, AgentEfficiencyPoint } from '@/lib/types'
import { Users, Briefcase, FileText, ShieldCheck, TrendingUp, UserCheck } from 'lucide-react'

interface AdminStats {
  total_users: number
  total_candidates: number
  total_hr_managers: number
  total_jobs: number
  total_applications: number
}

interface MetricsData {
  pipeline: PipelineSummary
  velocity: HiringVelocityPoint[]
  efficiency: AgentEfficiencyPoint[]
}

const ACCENT = 'oklch(0.78 0.16 85)'

function AdminStatCard({
  title, value, icon: Icon, accent,
}: {
  title: string
  value: number | string
  icon: React.ElementType
  accent?: string
}) {
  const color = accent ?? ACCENT
  return (
    <div
      className="relative rounded-xl p-5 overflow-hidden"
      style={{
        background: 'linear-gradient(145deg, oklch(0.19 0.018 258), oklch(0.16 0.013 262))',
        border: '1px solid oklch(0.26 0.018 258)',
        boxShadow: '0 8px 32px -8px oklch(0.08 0.01 260 / 0.6)',
      }}
    >
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
        style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
      {/* Corner glow */}
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}10, transparent 70%)`, transform: 'translate(30%,-30%)' }} />
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <p className="text-3xl font-bold text-foreground tabular-nums">{value}</p>
    </div>
  )
}

export default function AdminOverview() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [metrics, setMetrics] = useState<MetricsData | null>(null)
  const [isLoadingData, setIsLoadingData] = useState(true)

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || role !== 'admin')) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (isAuthenticated && role === 'admin') fetchAll()
  }, [isAuthenticated, role])

  const fetchAll = async () => {
    setIsLoadingData(true)
    try {
      const [adminStats, pipeline, velocity, efficiency] = await Promise.all([
        apiFetch<AdminStats>('/api/v1/admin/stats'),
        apiFetch<PipelineSummary>('/api/v1/metrics/pipeline-summary'),
        apiFetch<HiringVelocityPoint[]>('/api/v1/metrics/hiring-velocity'),
        apiFetch<AgentEfficiencyPoint[]>('/api/v1/metrics/agent-efficiency'),
      ])
      setStats(adminStats)
      setMetrics({ pipeline, velocity, efficiency })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load admin data')
    } finally {
      setIsLoadingData(false)
    }
  }

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <AdminLayout onLogout={logout}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <ShieldCheck className="w-5 h-5" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            System-wide platform metrics and activity
          </p>
        </div>

        {/* Platform stat cards */}
        {isLoadingData ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <AdminStatCard title="Total Users"       value={stats.total_users}        icon={Users}     accent="oklch(0.62 0.19 264)" />
            <AdminStatCard title="Candidates"        value={stats.total_candidates}   icon={UserCheck} accent="oklch(0.68 0.18 155)" />
            <AdminStatCard title="HR Managers"       value={stats.total_hr_managers}  icon={ShieldCheck} accent={ACCENT} />
            <AdminStatCard title="Active Jobs"       value={stats.total_jobs}         icon={Briefcase} accent="oklch(0.65 0.18 300)" />
            <AdminStatCard title="Total Applications"value={stats.total_applications} icon={FileText}  accent="oklch(0.72 0.17 48)" />
          </div>
        ) : null}

        {/* Pipeline breakdown */}
        {isLoadingData ? (
          <Skeleton className="h-32 w-full rounded-xl" />
        ) : metrics ? (
          <div
            className="rounded-xl p-5"
            style={{
              background: 'linear-gradient(145deg, oklch(0.19 0.018 258), oklch(0.16 0.013 262))',
              border: '1px solid oklch(0.26 0.018 258)',
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4" style={{ color: ACCENT }} />
              <p className="text-sm font-semibold text-foreground">Pipeline Breakdown</p>
            </div>
            <div className="flex flex-wrap gap-3">
              {Object.entries(metrics.pipeline).map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
                  style={{
                    background: 'oklch(0.22 0.016 258)',
                    border: '1px solid oklch(0.28 0.018 258)',
                  }}
                >
                  <span className="text-muted-foreground">
                    {status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </span>
                  <span className="font-bold text-foreground tabular-nums">{count}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isLoadingData ? (
            <><Skeleton className="h-72 rounded-xl" /><Skeleton className="h-72 rounded-xl" /></>
          ) : metrics ? (
            <>
              <HiringVelocityChart data={metrics.velocity} />
              <AgentEfficiencyChart data={metrics.efficiency} />
            </>
          ) : null}
        </div>
      </div>
    </AdminLayout>
  )
}