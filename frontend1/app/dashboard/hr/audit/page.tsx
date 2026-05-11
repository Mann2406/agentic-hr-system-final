'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { AuditLog } from '@/lib/types'
import { toast } from 'sonner'
import HRLayout from '@/components/hr/HRLayout'
import AuditLogTable from '@/components/hr/AuditLogTable'
import { Input } from '@/components/ui/input'
import { FieldGroup, FieldLabel } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'

export default function AuditPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [isLoadingLogs, setIsLoadingLogs] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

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
      fetchAuditLogs()
    }
  }, [isAuthenticated])

  useEffect(() => {
    // Client-side filtering
    const filtered = auditLogs.filter((log) => {
      const query = searchQuery.toLowerCase()
      return (
        log.action.toLowerCase().includes(query) ||
        log.details.toLowerCase().includes(query) ||
        log.app_id.toLowerCase().includes(query)
      )
    })
    setFilteredLogs(filtered)
  }, [searchQuery, auditLogs])

  const fetchAuditLogs = async () => {
    setIsLoadingLogs(true)
    try {
      const data = await apiFetch<AuditLog[]>('/api/v1/audit-log')
      // Sort by timestamp descending
      const sorted = data.sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      setAuditLogs(sorted)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load audit logs'
      toast.error(message)
    } finally {
      setIsLoadingLogs(false)
    }
  }

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <HRLayout onLogout={logout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
          <p className="text-muted-foreground mt-2">Track all system actions and changes</p>
        </div>

        <FieldGroup>
          <FieldLabel htmlFor="search">Search</FieldLabel>
          <Input
            id="search"
            placeholder="Search by action, details, or application ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </FieldGroup>

        {isLoadingLogs ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <AuditLogTable logs={filteredLogs} />
        )}
      </div>
    </HRLayout>
  )
}
