'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import HRLayout from '@/components/hr/HRLayout'
import StatCard from '@/components/hr/StatCard'
import HiringVelocityChart from '@/components/hr/HiringVelocityChart'
import AgentEfficiencyChart from '@/components/hr/AgentEfficiencyChart'
import { PipelineSummary, HiringVelocityPoint, AgentEfficiencyPoint } from '@/lib/types'
import { Skeleton } from '@/components/ui/skeleton'

interface MetricsData {
  pipeline: PipelineSummary
  velocity: HiringVelocityPoint[]
  efficiency: AgentEfficiencyPoint[]
}

export default function HROverview() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [metrics, setMetrics] = useState<MetricsData | null>(null)
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(true)

  // useEffect(() => {
  //   if (!isLoading && (!isAuthenticated || (role !== 'hr_manager' && role !== 'admin'))) {
  //     router.push('/login')
  //   }
  // }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    if (!isLoading && isAuthenticated && role !== null && role !== 'hr_manager' && role !== 'admin') {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (isAuthenticated) {
      fetchMetrics()
    }
  }, [isAuthenticated])

  const fetchMetrics = async () => {
    setIsLoadingMetrics(true)
    try {
      const [pipeline, velocity, efficiency] = await Promise.all([
        apiFetch<PipelineSummary>('/api/v1/metrics/pipeline-summary'),
        apiFetch<HiringVelocityPoint[]>('/api/v1/metrics/hiring-velocity'),
        apiFetch<AgentEfficiencyPoint[]>('/api/v1/metrics/agent-efficiency'),
      ])

      setMetrics({ pipeline, velocity, efficiency })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load metrics'
      toast.error(message)
    } finally {
      setIsLoadingMetrics(false)
    }
  }

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <HRLayout onLogout={logout}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-2">
            Monitor your hiring pipeline and metrics
          </p>
        </div>

        {/* Pipeline Summary Cards */}
        {isLoadingMetrics ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        ) : metrics ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Total Applications"
              value={Object.values(metrics.pipeline).reduce((a, b) => a + b, 0)}
            />
            {Object.entries(metrics.pipeline).map(([status, count]) => (
              <StatCard
                key={status}
                title={status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                value={count}
              />
            ))}
          </div>
        ) : null}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isLoadingMetrics ? (
            <>
              <Skeleton className="h-80" />
              <Skeleton className="h-80" />
            </>
          ) : metrics ? (
            <>
              <HiringVelocityChart data={metrics.velocity} />
              <AgentEfficiencyChart data={metrics.efficiency} />
            </>
          ) : null}
        </div>
      </div>
    </HRLayout>
  )
}
