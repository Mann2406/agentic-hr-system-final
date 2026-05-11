// 'use client'

// import { useState } from 'react'
// import { apiFetch } from '@/lib/api'
// import { Job } from '@/lib/types'
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from '@/components/ui/dialog'
// import { Button } from '@/components/ui/button'
// import { Textarea } from '@/components/ui/textarea'
// import { FieldGroup, FieldLabel } from '@/components/ui/field'
// import { toast } from 'sonner'

// interface ApplyModalProps {
//   job: Job
//   isOpen: boolean
//   onClose: () => void
//   onSuccess: () => void
// }

// export default function ApplyModal({ job, isOpen, onClose, onSuccess }: ApplyModalProps) {
//   const [isLoading, setIsLoading] = useState(false)
//   const [formData, setFormData] = useState({
//     jobDescription: job.description,
//     resume: '',
//   })

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()

//     if (!formData.resume.trim()) {
//       toast.error('Please enter your resume')
//       return
//     }

//     setIsLoading(true)
//     try {
//       const response = await apiFetch<{ application_id: string }>('/api/v1/apply', {
//         method: 'POST',
//         body: JSON.stringify({
//           job_id: job.id,
//           jd: formData.jobDescription,
//           resume: formData.resume,
//         }),
//       })

//       toast.success(`Application submitted! ID: ${response.application_id}`)
//       setFormData({ jobDescription: job.description, resume: '' })
//       onSuccess()
//     } catch (error) {
//       if (error instanceof Error) {
//         if (error.message.includes('already applied')) {
//           toast.error('You have already applied for this job')
//         } else {
//           toast.error(error.message)
//         }
//       } else {
//         toast.error('Failed to submit application')
//       }
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="max-w-2xl">
//         <DialogHeader>
//           <DialogTitle>Apply for {job.title}</DialogTitle>
//           <DialogDescription>
//             Submit your application for the {job.title} position
//           </DialogDescription>
//         </DialogHeader>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           <FieldGroup>
//             <FieldLabel htmlFor="jobDescription">Job Description</FieldLabel>
//             <Textarea
//               id="jobDescription"
//               value={formData.jobDescription}
//               onChange={(e) =>
//                 setFormData({ ...formData, jobDescription: e.target.value })
//               }
//               className="min-h-32"
//               disabled
//             />
//           </FieldGroup>

//           <FieldGroup>
//             <FieldLabel htmlFor="resume">Your Resume</FieldLabel>
//             <Textarea
//               id="resume"
//               placeholder="Paste your resume here..."
//               value={formData.resume}
//               onChange={(e) =>
//                 setFormData({ ...formData, resume: e.target.value })
//               }
//               className="min-h-40"
//               disabled={isLoading}
//             />
//           </FieldGroup>

//           <div className="flex gap-3 justify-end pt-4">
//             <Button
//               type="button"
//               variant="outline"
//               onClick={onClose}
//               disabled={isLoading}
//             >
//               Cancel
//             </Button>
//             <Button type="submit" disabled={isLoading}>
//               {isLoading ? 'Submitting...' : 'Submit Application'}
//             </Button>
//           </div>
//         </form>
//       </DialogContent>
//     </Dialog>
//   )
// }





'use client'

// Replace: components/candidate/ApplyModal.tsx
// NEW: PDF/DOC file upload for resume + JD overflow fix

import { useState, useRef } from 'react'
import { apiFetch } from '@/lib/api'
import { Job } from '@/lib/types'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Upload, FileText, X, Loader2, ChevronDown, ChevronUp } from 'lucide-react'

interface ApplyModalProps {
  job: Job
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export default function ApplyModal({ job, isOpen, onClose, onSuccess }: ApplyModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [resume, setResume] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isParsingFile, setIsParsingFile] = useState(false)
  const [showFullJD, setShowFullJD] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ── Extract text from uploaded PDF or DOCX ──────────────────────────────
  const handleFileUpload = async (file: File) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
    ]
    if (!allowed.includes(file.type)) {
      toast.error('Please upload a PDF, DOCX, DOC, or TXT file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB')
      return
    }

    setUploadedFile(file)
    setIsParsingFile(true)

    try {
      if (file.type === 'text/plain') {
        // Plain text — read directly
        const text = await file.text()
        setResume(text)
        toast.success('Resume loaded successfully')
      } else if (file.type.includes('pdf')) {
        // PDF — use pdf.js via CDN to extract text
        const arrayBuffer = await file.arrayBuffer()
        const text = await extractPdfText(arrayBuffer)
        if (text.trim()) {
          setResume(text)
          toast.success('Resume extracted from PDF')
        } else {
          toast.error('Could not extract text from this PDF. Please paste your resume manually.')
          setResume('')
        }
      } else {
        // DOCX/DOC — use mammoth via CDN
        const arrayBuffer = await file.arrayBuffer()
        const text = await extractDocxText(arrayBuffer)
        if (text.trim()) {
          setResume(text)
          toast.success('Resume extracted from document')
        } else {
          toast.error('Could not extract text from this document. Please paste your resume manually.')
          setResume('')
        }
      }
    } catch (err) {
      console.error('File parsing error:', err)
      toast.error('Failed to parse file. Please paste your resume as text.')
      setResume('')
    } finally {
      setIsParsingFile(false)
    }
  }

  // const extractPdfText = async (arrayBuffer: ArrayBuffer): Promise<string> => {
  //   // Dynamic import of pdfjs-dist (already in most Next.js projects)
  //   // Falls back gracefully if not available
  //   try {
  //     const pdfjsLib = await import('pdfjs-dist')
  //     pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`
  //     const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  //     const texts: string[] = []
  //     for (let i = 1; i <= pdf.numPages; i++) {
  //       const page = await pdf.getPage(i)
  //       const content = await page.getTextContent()
  //       const pageText = content.items.map((item: any) => item.str).join(' ')
  //       texts.push(pageText)
  //     }
  //     return texts.join('\n\n')
  //   } catch {
  //     throw new Error('PDF parsing failed')
  //   }
  // }
  const extractPdfText = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Load pdf.js from CDN if not already loaded
      const loadPdfJs = () => new Promise<any>((res, rej) => {
        if ((window as any).pdfjsLib) {
          res((window as any).pdfjsLib)
          return
        }
        const script = document.createElement('script')
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
        script.onload = () => {
          const lib = (window as any).pdfjsLib
          lib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
          res(lib)
        }
        script.onerror = () => rej(new Error('Failed to load PDF.js'))
        document.head.appendChild(script)
      })
  
      loadPdfJs().then(async (pdfjsLib) => {
        try {
          const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise
          const texts: string[] = []
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i)
            const content = await page.getTextContent()
            const pageText = content.items
              .map((item: any) => item.str ?? '')
              .join(' ')
            texts.push(pageText)
          }
          resolve(texts.join('\n\n'))
        } catch (err) {
          reject(new Error('PDF parsing failed'))
        }
      }).catch(reject)
    })
  }

  const extractDocxText = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    try {
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ arrayBuffer })
      return result.value
    } catch {
      throw new Error('DOCX parsing failed')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    setResume('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resume.trim()) {
      toast.error('Please provide your resume — upload a file or paste the text')
      return
    }
    setIsLoading(true)
    try {
      const response = await apiFetch<{ application_id: string }>('/api/v1/apply', {
        method: 'POST',
        body: JSON.stringify({
          job_id: job.id,
          jd: job.description,
          resume: resume,
        }),
      })
      toast.success(`Application submitted! ID: ${response.application_id}`)
      setResume('')
      setUploadedFile(null)
      onSuccess()
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message.includes('already applied')
          ? 'You have already applied for this job'
          : error.message)
      } else {
        toast.error('Failed to submit application')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setResume('')
      setUploadedFile(null)
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{
          background: 'oklch(0.17 0.014 258)',
          border: '1px solid oklch(0.26 0.018 258)',
        }}
      >
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg font-semibold">{job.title}</DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            {job.department} · {job.location}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto pr-1">
          <form onSubmit={handleSubmit} className="space-y-5 pb-2">

            {/* ── Job Description (collapsible, bounded) ── */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Job Description
                </label>
                <button
                  type="button"
                  onClick={() => setShowFullJD(v => !v)}
                  className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
                >
                  {showFullJD ? <><ChevronUp className="w-3 h-3" />Show less</> : <><ChevronDown className="w-3 h-3" />Show full JD</>}
                </button>
              </div>
              <div
                className="rounded-lg p-3 text-sm text-muted-foreground overflow-y-auto transition-all duration-200"
                style={{
                  background: 'oklch(0.15 0.012 260)',
                  border: '1px solid oklch(0.22 0.014 258)',
                  maxHeight: showFullJD ? '280px' : '100px',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {job.description || 'No description provided.'}
              </div>
            </div>

            {/* ── Resume Upload ── */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
                Your Resume
              </label>

              {/* Drag-and-drop zone */}
              {!uploadedFile ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={e => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="relative rounded-xl border-2 border-dashed p-6 flex flex-col items-center gap-2 cursor-pointer transition-all duration-150 group mb-3"
                  style={{
                    borderColor: 'oklch(0.30 0.025 264)',
                    background: 'oklch(0.15 0.012 260)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'oklch(0.50 0.12 264)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'oklch(0.30 0.025 264)')}
                >
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center mb-1">
                    <Upload className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-sm font-medium text-foreground">Drop your resume here</p>
                  <p className="text-xs text-muted-foreground">PDF, DOCX, DOC, or TXT · max 5MB</p>
                  <p className="text-xs text-primary">or click to browse</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="hidden"
                    onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0]) }}
                  />
                </div>
              ) : (
                <div
                  className="flex items-center gap-3 px-4 py-3 rounded-xl mb-3"
                  style={{
                    background: 'oklch(0.20 0.025 264)',
                    border: '1px solid oklch(0.32 0.04 264)',
                  }}
                >
                  {isParsingFile ? (
                    <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
                  ) : (
                    <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{uploadedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {isParsingFile ? 'Extracting text...' : 'Text extracted successfully'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors flex-shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Divider */}
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-px" style={{ background: 'oklch(0.26 0.018 258)' }} />
                <span className="text-xs text-muted-foreground">or paste as text</span>
                <div className="flex-1 h-px" style={{ background: 'oklch(0.26 0.018 258)' }} />
              </div>

              {/* Text paste fallback */}
              <Textarea
                placeholder="Paste your resume text here..."
                value={resume}
                onChange={e => {
                  setResume(e.target.value)
                  if (e.target.value && uploadedFile) setUploadedFile(null)
                }}
                rows={8}
                disabled={isLoading || isParsingFile}
                className="resize-none text-sm"
                style={{
                  background: 'oklch(0.15 0.012 260)',
                  border: '1px solid oklch(0.26 0.018 258)',
                  color: 'oklch(0.88 0.008 250)',
                }}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-2">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || isParsingFile || !resume.trim()}
                className="gap-2"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
                  boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
                }}
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}