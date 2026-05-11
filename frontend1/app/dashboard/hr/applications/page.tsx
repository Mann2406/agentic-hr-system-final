'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { Application } from '@/lib/types'
import { toast } from 'sonner'
import HRLayout from '@/components/hr/HRLayout'
import ApplicationsTable from '@/components/hr/ApplicationsTable'
import HRApplicationDrawer from '@/components/hr/HRApplicationDrawer'
import { Skeleton } from '@/components/ui/skeleton'

export default function ApplicationsPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoadingApps, setIsLoadingApps] = useState(true)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // useEffect(() => {
  //   if (!isLoading && (!isAuthenticated || (role !== 'hr' && role !== 'admin'))) {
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
      fetchApplications()
    }
  }, [isAuthenticated])

  const fetchApplications = async () => {
    setIsLoadingApps(true)
    try {
      const data = await apiFetch<Application[]>('/api/v1/applications')
      setApplications(data)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load applications'
      toast.error(message)
    } finally {
      setIsLoadingApps(false)
    }
  }

  const handleRowClick = (app: Application) => {
    setSelectedApp(app)
    setIsDrawerOpen(true)
  }

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <HRLayout onLogout={logout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
          <p className="text-muted-foreground mt-2">Review and manage candidate applications</p>
        </div>

        {isLoadingApps ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <ApplicationsTable
            applications={applications}
            onRowClick={handleRowClick}
            onStatusChange={fetchApplications}
          />
        )}
      </div>

      {selectedApp && (
        <HRApplicationDrawer
          application={selectedApp}
          isOpen={isDrawerOpen}
          onClose={() => {
            setIsDrawerOpen(false)
            setSelectedApp(null)
          }}
          onStatusChange={fetchApplications}
        />
      )}
    </HRLayout>
  )
}
