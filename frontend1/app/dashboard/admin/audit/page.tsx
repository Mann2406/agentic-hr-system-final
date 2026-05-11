'use client'

// app/dashboard/admin/audit/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { AuditLog } from '@/lib/types'
import { toast } from 'sonner'
import AdminLayout from '@/components/admin/AdminLayout'
import AuditLogTable from '@/components/hr/AuditLogTable'
import { Skeleton } from '@/components/ui/skeleton'
import { Clock, Search } from 'lucide-react'

const ACCENT = 'oklch(0.78 0.16 85)'

export default function AdminAuditPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [filtered, setFiltered] = useState<AuditLog[]>([])
  const [isLoadingLogs, setIsLoadingLogs] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || role !== 'admin')) router.push('/login')
  }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (isAuthenticated && role === 'admin') fetchLogs()
  }, [isAuthenticated, role])

  useEffect(() => {
    if (!search) { setFiltered(auditLogs); return }
    const q = search.toLowerCase()
    setFiltered(auditLogs.filter(l =>
      l.action.toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q) ||
      l.app_id.toLowerCase().includes(q)
    ))
  }, [search, auditLogs])

  const fetchLogs = async () => {
    setIsLoadingLogs(true)
    try {
      const data = await apiFetch<AuditLog[]>('/api/v1/audit-log')
      const sorted = [...data].sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      setAuditLogs(sorted)
      setFiltered(sorted)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load audit logs')
    } finally {
      setIsLoadingLogs(false)
    }
  }

  if (isLoading || !isAuthenticated) return <div className="min-h-screen bg-background" />

  return (
    <AdminLayout onLogout={logout}>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Clock className="w-5 h-5" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight">System Audit Log</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Complete audit trail — {auditLogs.length} total events across all users and applications
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search by action, details, or application ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all"
            style={{
              background: 'oklch(0.19 0.016 258)',
              border: '1px solid oklch(0.26 0.018 258)',
              color: 'oklch(0.88 0.008 250)',
            }}
          />
        </div>

        {isLoadingLogs ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : (
          <AuditLogTable logs={filtered} />
        )}
      </div>
    </AdminLayout>
  )
}