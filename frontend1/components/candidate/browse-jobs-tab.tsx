'use client'

import { useEffect, useState } from 'react'
import { Job } from '@/lib/types'
import { apiFetch } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Empty } from '@/components/ui/empty'
import { ApplyModal } from './apply-modal'

export function BrowseJobsTab() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [showApplyModal, setShowApplyModal] = useState(false)

  useEffect(() => {
    fetchJobs()
  }, [])

  const fetchJobs = async () => {
    try {
      setIsLoading(true)
      const data = await apiFetch('/api/v1/jobs')
      setJobs(data || [])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load jobs'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApplyClick = (job: Job) => {
    setSelectedJob(job)
    setShowApplyModal(true)
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-2">
              <div className="h-6 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded" />
                <div className="h-4 bg-muted rounded w-5/6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (jobs.length === 0) {
    return <Empty title="No jobs available" description="Check back later for more opportunities." />
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {jobs.map(job => (
          <Card key={job.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-lg">{job.title}</CardTitle>
              <CardDescription>{job.department}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-2 text-sm">
                <p><span className="font-semibold">Location:</span> {job.location}</p>
                <p className="line-clamp-3">{job.description}</p>
              </div>
            </CardContent>
            <div className="px-6 py-4 border-t">
              <Button
                onClick={() => handleApplyClick(job)}
                className="w-full"
              >
                Apply Now
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {selectedJob && (
        <ApplyModal
          job={selectedJob}
          open={showApplyModal}
          onOpenChange={setShowApplyModal}
          onSuccess={() => {
            setShowApplyModal(false)
            fetchJobs()
          }}
        />
      )}
    </>
  )
}
