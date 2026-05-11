'use client'

// app/dashboard/admin/jobs/page.tsx

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { Job } from '@/lib/types'
import { toast } from 'sonner'
import AdminLayout from '@/components/admin/AdminLayout'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/hr/StatusBadge'
import { Briefcase, Search } from 'lucide-react'

const ACCENT = 'oklch(0.78 0.16 85)'

export default function AdminJobsPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [filtered, setFiltered] = useState<Job[]>([])
  const [isLoadingJobs, setIsLoadingJobs] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || role !== 'admin')) router.push('/login')
  }, [isLoading, isAuthenticated, role, router])

  useEffect(() => {
    if (isAuthenticated && role === 'admin') fetchJobs()
  }, [isAuthenticated, role])

  useEffect(() => {
    if (!search) { setFiltered(jobs); return }
    const q = search.toLowerCase()
    setFiltered(jobs.filter(j =>
      j.title.toLowerCase().includes(q) ||
      j.department.toLowerCase().includes(q) ||
      j.location.toLowerCase().includes(q)
    ))
  }, [search, jobs])

  const fetchJobs = async () => {
    setIsLoadingJobs(true)
    try {
      const data = await apiFetch<Job[]>('/api/v1/admin/jobs')
      setJobs(data)
      setFiltered(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load jobs')
    } finally {
      setIsLoadingJobs(false)
    }
  }

  const handleCloseJob = async (jobId: string) => {
    try {
      await apiFetch(`/api/v1/jobs/${jobId}`, { method: 'DELETE' })
      toast.success('Job closed successfully')
      fetchJobs()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to close job')
    }
  }

  if (isLoading || !isAuthenticated) return <div className="min-h-screen bg-background" />

  return (
    <AdminLayout onLogout={logout}>
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <Briefcase className="w-5 h-5" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight">All Jobs</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            All job postings across the platform — {jobs.filter(j => j.status === 'active').length} active, {jobs.filter(j => j.status === 'closed').length} closed
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search by title, department, or location..."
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

        {isLoadingJobs ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl p-12 flex flex-col items-center gap-3 text-center"
            style={{ background: 'oklch(0.19 0.016 258)', border: '1px solid oklch(0.26 0.018 258)' }}>
            <Briefcase className="w-8 h-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">No jobs found</p>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid oklch(0.26 0.018 258)' }}>
            {/* Header */}
            <div className="grid grid-cols-12 px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              style={{ background: 'oklch(0.17 0.014 258)', borderBottom: '1px solid oklch(0.24 0.016 258)' }}>
              <div className="col-span-4">Title</div>
              <div className="col-span-2">Department</div>
              <div className="col-span-2">Location</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1">Created</div>
              <div className="col-span-1 text-right">Action</div>
            </div>

            {/* Rows */}
            <div>
              {filtered.map((job, i) => (
                <div
                  key={job.id}
                  className="grid grid-cols-12 px-4 py-3.5 items-center transition-colors duration-100"
                  style={{ background: i % 2 === 0 ? 'oklch(0.16 0.013 262)' : 'oklch(0.175 0.015 260)', borderBottom: '1px solid oklch(0.22 0.014 258)' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'oklch(0.22 0.020 264 / 0.5)')}
                  onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'oklch(0.16 0.013 262)' : 'oklch(0.175 0.015 260)')}
                >
                  <div className="col-span-4">
                    <p className="text-sm font-medium text-foreground truncate">{job.title}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground truncate">{job.department}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground truncate">{job.location}</p>
                  </div>
                  <div className="col-span-2">
                    <span
                      className="inline-flex px-2 py-1 rounded-full text-xs font-medium border"
                      style={job.status === 'active'
                        ? { background: 'oklch(0.68 0.18 155 / 0.12)', color: 'oklch(0.82 0.15 155)', borderColor: 'oklch(0.68 0.18 155 / 0.3)' }
                        : { background: 'oklch(0.50 0.01 255 / 0.12)', color: 'oklch(0.65 0.01 255)', borderColor: 'oklch(0.50 0.01 255 / 0.3)' }
                      }
                    >
                      {job.status}
                    </span>
                  </div>
                  <div className="col-span-1">
                    <p className="text-xs text-muted-foreground">
                      {new Date(job.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <div className="col-span-1 flex justify-end">
                    {job.status === 'active' && (
                      <button
                        onClick={() => handleCloseJob(job.id)}
                        className="text-xs text-muted-foreground hover:text-destructive transition-colors px-2 py-1 rounded"
                      >
                        Close
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-4 py-2.5 text-xs text-muted-foreground"
              style={{ background: 'oklch(0.17 0.014 258)', borderTop: '1px solid oklch(0.24 0.016 258)' }}>
              Showing {filtered.length} of {jobs.length} jobs
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}