'use client'

import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { Job } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import ApplyModal from './ApplyModal'
import { Skeleton } from '@/components/ui/skeleton'

export default function BrowseJobsTab() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    setIsLoading(true)
    try {
      const data = await apiFetch<Job[]>('/api/v1/jobs')
      setJobs(data)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load jobs'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApplyClick = (job: Job) => {
    setSelectedJob(job)
    setIsModalOpen(true)
  }

  const handleApplySuccess = () => {
    setIsModalOpen(false)
    setSelectedJob(null)
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2 mt-2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          No jobs available at the moment
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((job) => (
          <Card key={job.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{job.title}</CardTitle>
              <CardDescription>{job.department}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              <div className="text-sm">
                <p className="font-semibold">Location</p>
                <p className="text-muted-foreground">{job.location}</p>
              </div>
              <div className="text-sm">
                <p className="font-semibold">Description</p>
                <p className="text-muted-foreground line-clamp-3">{job.description}</p>
              </div>
              <Button
                className="w-full mt-4"
                onClick={() => handleApplyClick(job)}
              >
                Apply
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={handleApplySuccess}
        />
      )}
    </>
  )
}
