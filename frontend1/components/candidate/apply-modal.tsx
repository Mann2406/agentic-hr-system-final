'use client'

import { useState } from 'react'
import { Job } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { toast } from 'sonner'

interface ApplyModalProps {
  job: Job
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function ApplyModal({ job, open, onOpenChange, onSuccess }: ApplyModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [resumeText, setResumeText] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!resumeText.trim()) {
      toast.error('Please enter your resume')
      return
    }

    setIsLoading(true)
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/application`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            job_id: job.id,
            resume_text: resumeText,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.detail || 'Failed to submit application')
      }

      toast.success('Application submitted successfully!')
      setResumeText('')
      onOpenChange(false)
      onSuccess()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit application'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Apply for {job.title}</DialogTitle>
          <DialogDescription>{job.department} • {job.location}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="resume">Resume / Cover Letter</FieldLabel>
              <Textarea
                id="resume"
                placeholder="Paste your resume or cover letter here..."
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
                disabled={isLoading}
                className="min-h-32"
              />
            </Field>
          </FieldGroup>

          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit Application'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
