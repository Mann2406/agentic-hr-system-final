// 'use client'

// import { useEffect, useState } from 'react'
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
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { FieldGroup, FieldLabel } from '@/components/ui/field'
// import { toast } from 'sonner'

// interface JobModalProps {
//   job: Job | null
//   isOpen: boolean
//   onClose: () => void
//   onSuccess: () => void
// }

// export default function JobModal({ job, isOpen, onClose, onSuccess }: JobModalProps) {
//   const [isLoading, setIsLoading] = useState(false)
//   const [formData, setFormData] = useState({
//     title: '',
//     department: '',
//     location: '',
//     description: '',
//   })

//   useEffect(() => {
//     if (job) {
//       setFormData({
//         title: job.title,
//         department: job.department,
//         location: job.location,
//         description: job.description,
//       })
//     } else {
//       setFormData({
//         title: '',
//         department: '',
//         location: '',
//         description: '',
//       })
//     }
//   }, [job, isOpen])

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()

//     if (!formData.title || !formData.department || !formData.location || !formData.description) {
//       toast.error('Please fill in all fields')
//       return
//     }

//     setIsLoading(true)
//     try {
//       if (job) {
//         // Update job
//         await apiFetch(`/api/v1/jobs/${job.id}`, {
//           method: 'PATCH',
//           body: JSON.stringify(formData),
//         })
//         toast.success('Job updated successfully')
//       } else {
//         // Create job
//         await apiFetch('/api/v1/jobs', {
//           method: 'POST',
//           body: JSON.stringify(formData),
//         })
//         toast.success('Job created successfully')
//       }
//       onSuccess()
//     } catch (error) {
//       const message = error instanceof Error ? error.message : 'Operation failed'
//       toast.error(message)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="max-w-2xl">
//         <DialogHeader>
//           <DialogTitle>{job ? 'Edit Job' : 'Create New Job'}</DialogTitle>
//           <DialogDescription>
//             {job ? 'Update job details' : 'Add a new job posting'}
//           </DialogDescription>
//         </DialogHeader>

//         <form onSubmit={handleSubmit} className="space-y-4">
//           <FieldGroup>
//             <FieldLabel htmlFor="title">Job Title</FieldLabel>
//             <Input
//               id="title"
//               placeholder="e.g. Senior Software Engineer"
//               value={formData.title}
//               onChange={(e) => setFormData({ ...formData, title: e.target.value })}
//               disabled={isLoading}
//             />
//           </FieldGroup>

//           <div className="grid grid-cols-2 gap-4">
//             <FieldGroup>
//               <FieldLabel htmlFor="department">Department</FieldLabel>
//               <Input
//                 id="department"
//                 placeholder="e.g. Engineering"
//                 value={formData.department}
//                 onChange={(e) => setFormData({ ...formData, department: e.target.value })}
//                 disabled={isLoading}
//               />
//             </FieldGroup>

//             <FieldGroup>
//               <FieldLabel htmlFor="location">Location</FieldLabel>
//               <Input
//                 id="location"
//                 placeholder="e.g. New York, NY"
//                 value={formData.location}
//                 onChange={(e) => setFormData({ ...formData, location: e.target.value })}
//                 disabled={isLoading}
//               />
//             </FieldGroup>
//           </div>

//           <FieldGroup>
//             <FieldLabel htmlFor="description">Description</FieldLabel>
//             <Textarea
//               id="description"
//               placeholder="Enter job description..."
//               value={formData.description}
//               onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//               className="min-h-32"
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
//               {isLoading ? 'Saving...' : job ? 'Update Job' : 'Create Job'}
//             </Button>
//           </div>
//         </form>
//       </DialogContent>
//     </Dialog>
//   )
// }







'use client'

// Replace: components/hr/JobModal.tsx

import { useEffect, useState, useRef } from 'react'
import { apiFetch } from '@/lib/api'
import { Job } from '@/lib/types'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Upload, FileText, X, Loader2 } from 'lucide-react'

interface JobModalProps {
  job: Job | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const inputStyle = {
  background: 'oklch(0.15 0.012 260)',
  border: '1px solid oklch(0.26 0.018 258)',
  color: 'oklch(0.88 0.008 250)',
}

export default function JobModal({ job, isOpen, onClose, onSuccess }: JobModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isParsingFile, setIsParsingFile] = useState(false)
  const [formData, setFormData] = useState({
    title: '', department: '', location: '', description: '',
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setFormData(job
        ? { title: job.title, department: job.department, location: job.location, description: job.description }
        : { title: '', department: '', location: '', description: '' }
      )
      setUploadedFile(null)
    }
  }, [job, isOpen])

  // ── File parsing (same logic as ApplyModal) ──────────────────────────────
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
        const text = await file.text()
        setFormData(prev => ({ ...prev, description: text }))
        toast.success('File loaded successfully')
      } else if (file.type.includes('pdf')) {
        const arrayBuffer = await file.arrayBuffer()
        const text = await extractPdfText(arrayBuffer)
        if (text.trim()) {
          setFormData(prev => ({ ...prev, description: text }))
          toast.success('Text extracted from PDF')
        } else {
          toast.error('Could not extract text from PDF. Please paste the description manually.')
          setFormData(prev => ({ ...prev, description: '' }))
        }
      } else {
        const arrayBuffer = await file.arrayBuffer()
        const text = await extractDocxText(arrayBuffer)
        if (text.trim()) {
          setFormData(prev => ({ ...prev, description: text }))
          toast.success('Text extracted from document')
        } else {
          toast.error('Could not extract text. Please paste the description manually.')
          setFormData(prev => ({ ...prev, description: '' }))
        }
      }
    } catch (err) {
      console.error('File parsing error:', err)
      toast.error('Failed to parse file. Please paste the description as text.')
      setFormData(prev => ({ ...prev, description: '' }))
    } finally {
      setIsParsingFile(false)
    }
  }

  const extractPdfText = async (arrayBuffer: ArrayBuffer): Promise<string> => {
    return new Promise((resolve, reject) => {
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
    const mammoth = await import('mammoth') as any
    const result = await mammoth.extractRawText({ arrayBuffer })
    return result.value
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    setFormData(prev => ({ ...prev, description: '' }))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.department || !formData.location || !formData.description) {
      toast.error('Please fill in all fields')
      return
    }
    setIsLoading(true)
    try {
      if (job) {
        await apiFetch(`/api/v1/jobs/${job.id}`, {
          method: 'PATCH',
          body: JSON.stringify(formData),
        })
        toast.success('Job updated successfully')
      } else {
        await apiFetch('/api/v1/jobs', {
          method: 'POST',
          body: JSON.stringify(formData),
        })
        toast.success('Job created successfully')
      }
      onSuccess()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Operation failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) onClose()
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
          <DialogTitle className="text-lg font-semibold">
            {job ? 'Edit Job' : 'Create New Job'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm">
            {job ? 'Update the job posting details' : 'Fill in the details for a new job posting'}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable form area */}
        <div className="flex-1 overflow-y-auto pr-1">
          <form onSubmit={handleSubmit} className="space-y-4 pb-2">

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Job Title
              </label>
              <input
                type="text"
                placeholder="e.g. Senior Software Engineer"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                disabled={isLoading}
                className="w-full px-3 py-2.5 rounded-lg text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                style={inputStyle}
              />
            </div>

            {/* Department + Location */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Department
                </label>
                <input
                  type="text"
                  placeholder="e.g. Engineering"
                  value={formData.department}
                  onChange={e => setFormData({ ...formData, department: e.target.value })}
                  disabled={isLoading}
                  className="w-full px-3 py-2.5 rounded-lg text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                  style={inputStyle}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Remote / Mumbai"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  disabled={isLoading}
                  className="w-full px-3 py-2.5 rounded-lg text-sm placeholder:text-muted-foreground/50 outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Description — upload + paste */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider block">
                Job Description
              </label>

              {/* Drop zone — only show when no file uploaded */}
              {!uploadedFile ? (
                <div
                  onDrop={handleDrop}
                  onDragOver={e => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl border-2 border-dashed p-5 flex flex-col items-center gap-2 cursor-pointer transition-all duration-150"
                  style={{ borderColor: 'oklch(0.30 0.025 264)', background: 'oklch(0.15 0.012 260)' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'oklch(0.50 0.12 264)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'oklch(0.30 0.025 264)')}
                >
                  <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                    <Upload className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-sm font-medium text-foreground">Upload JD file</p>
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
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{
                    background: 'oklch(0.20 0.025 264)',
                    border: '1px solid oklch(0.32 0.04 264)',
                  }}
                >
                  {isParsingFile
                    ? <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
                    : <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  }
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
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px" style={{ background: 'oklch(0.26 0.018 258)' }} />
                <span className="text-xs text-muted-foreground">or type / paste</span>
                <div className="flex-1 h-px" style={{ background: 'oklch(0.26 0.018 258)' }} />
              </div>

              {/* Bounded textarea */}
              <Textarea
                placeholder="Paste or type the job description here..."
                value={formData.description}
                onChange={e => {
                  setFormData({ ...formData, description: e.target.value })
                  if (e.target.value && uploadedFile) setUploadedFile(null)
                }}
                disabled={isLoading || isParsingFile}
                className="resize-none text-sm"
                rows={8}
                style={{
                  ...inputStyle,
                  maxHeight: '240px',
                  overflowY: 'auto',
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
                disabled={isLoading || isParsingFile}
                className="gap-2"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
                  boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
                }}
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? 'Saving...' : job ? 'Update Job' : 'Create Job'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}