'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { Job } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import HRLayout from '@/components/hr/HRLayout'
import JobsTable from '@/components/hr/JobsTable'
import JobModal from '@/components/hr/JobModal'
import { Skeleton } from '@/components/ui/skeleton'

export default function JobsPage() {
  const router = useRouter()
  const { isLoading, isAuthenticated, role, logout } = useAuth()
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoadingJobs, setIsLoadingJobs] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)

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
      fetchJobs()
    }
  }, [isAuthenticated])

  const fetchJobs = async () => {
    setIsLoadingJobs(true)
    try {
      const data = await apiFetch<Job[]>('/api/v1/jobs')
      setJobs(data)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load jobs'
      toast.error(message)
    } finally {
      setIsLoadingJobs(false)
    }
  }

  const handleCreateJob = () => {
    setSelectedJob(null)
    setIsModalOpen(true)
  }

  const handleEditJob = (job: Job) => {
    setSelectedJob(job)
    setIsModalOpen(true)
  }

  const handleModalSuccess = () => {
    setIsModalOpen(false)
    setSelectedJob(null)
    fetchJobs()
  }

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <HRLayout onLogout={logout}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Jobs</h1>
            <p className="text-muted-foreground mt-2">Manage job postings</p>
          </div>
          <Button onClick={handleCreateJob}>Create Job</Button>
        </div>

        {isLoadingJobs ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <JobsTable
            jobs={jobs}
            onEdit={handleEditJob}
            onDelete={fetchJobs}
          />
        )}
      </div>

      {isModalOpen && (
        <JobModal
          job={selectedJob}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setSelectedJob(null)
          }}
          onSuccess={handleModalSuccess}
        />
      )}
    </HRLayout>
  )
}
