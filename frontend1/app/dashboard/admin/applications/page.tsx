'use client'

// app/dashboard/admin/applications/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { Application } from '@/lib/types'
import { toast } from 'sonner'
import AdminLayout from '@/components/admin/AdminLayout'
import ApplicationsTable from '@/components/hr/ApplicationsTable'
import HRApplicationDrawer from '@/components/hr/HRApplicationDrawer'
import { Skeleton } from '@/components/ui/skeleton'
import { FileText } from 'lucide-react'

const ACCENT = 'oklch(0.78 0.16 85)'

export default function AdminApplicationsPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoadingApps, setIsLoadingApps] = useState(true)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || role !== 'admin')) router.push('/login')
  }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (isAuthenticated && role === 'admin') fetchApplications()
  }, [isAuthenticated, role])

  const fetchApplications = async () => {
    setIsLoadingApps(true)
    try {
      const data = await apiFetch<Application[]>('/api/v1/applications')
      setApplications(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load applications')
    } finally {
      setIsLoadingApps(false)
    }
  }

  if (isLoading || !isAuthenticated) return <div className="min-h-screen bg-background" />

  return (
    <AdminLayout onLogout={logout}>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <FileText className="w-5 h-5" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight">All Applications</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Platform-wide view of all {applications.length} candidate applications
          </p>
        </div>

        {isLoadingApps ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : (
          <ApplicationsTable
            applications={applications}
            onRowClick={(app) => { setSelectedApp(app); setIsDrawerOpen(true) }}
            onStatusChange={fetchApplications}
          />
        )}
      </div>

      {selectedApp && (
        <HRApplicationDrawer
          application={selectedApp}
          isOpen={isDrawerOpen}
          onClose={() => { setIsDrawerOpen(false); setSelectedApp(null) }}
          onStatusChange={fetchApplications}
        />
      )}
    </AdminLayout>
  )
}