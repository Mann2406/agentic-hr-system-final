// 'use client'

// import { useEffect, useState } from 'react'
// import { apiFetch } from '@/lib/api'
// import { Application } from '@/lib/types'
// import {
//   Sheet,
//   SheetContent,
//   SheetDescription,
//   SheetHeader,
//   SheetTitle,
// } from '@/components/ui/sheet'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { StatusBadge } from '@/components/hr/StatusBadge'
// import { Skeleton } from '@/components/ui/skeleton'

// interface ApplicationDrawerProps {
//   application: Application
//   isOpen: boolean
//   onClose: () => void
// }

// export default function ApplicationDrawer({
//   application,
//   isOpen,
//   onClose,
// }: ApplicationDrawerProps) {
//   const [fullApp, setFullApp] = useState<Application>(application)
//   const [isLoading, setIsLoading] = useState(false)

//   useEffect(() => {
//     if (isOpen && fullApp.id === application.id) {
//       fetchApplicationDetail()
//     }
//   }, [isOpen, application.id])

//   const fetchApplicationDetail = async () => {
//     setIsLoading(true)
//     try {
//       const data = await apiFetch<Application>(`/api/v1/application/${application.id}`)
//       setFullApp(data)
//     } catch (error) {
//       console.error('Failed to fetch application details:', error)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   return (
//     <Sheet open={isOpen} onOpenChange={onClose}>
//       <SheetContent className="w-full md:w-1/2 overflow-y-auto">
//         <SheetHeader>
//           <SheetTitle>Application Details</SheetTitle>
//           <SheetDescription>
//             Job ID: {fullApp.job_id}
//           </SheetDescription>
//         </SheetHeader>

//         <div className="mt-6 space-y-4">
//           {/* Status Section */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="text-base">Status</CardTitle>
//             </CardHeader>
//             <CardContent>
//               <StatusBadge status={fullApp.status} />
//             </CardContent>
//           </Card>

//           {/* Application Info */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="text-base">Application Information</CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-3">
//               <div>
//                 <p className="text-sm font-semibold text-muted-foreground">Submitted</p>
//                 <p>{new Date(fullApp.created_at).toLocaleString()}</p>
//               </div>
//               {fullApp.interview_uri && (
//                 <div>
//                   <p className="text-sm font-semibold text-muted-foreground">Interview Link</p>
//                   <a
//                     href={fullApp.interview_uri}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="text-primary hover:underline break-all"
//                   >
//                     {fullApp.interview_uri}
//                   </a>
//                 </div>
//               )}
//               {fullApp.offer_envelope_id && (
//                 <div>
//                   <p className="text-sm font-semibold text-muted-foreground">Offer Envelope ID</p>
//                   <p>{fullApp.offer_envelope_id}</p>
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           {/* Screening Report */}
//           {isLoading ? (
//             <Card>
//               <CardHeader>
//                 <Skeleton className="h-6 w-1/2" />
//               </CardHeader>
//               <CardContent>
//                 <Skeleton className="h-40 w-full" />
//               </CardContent>
//             </Card>
//           ) : fullApp.screening_report ? (
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-base">Screening Report</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="text-center p-6 bg-muted rounded-lg">
//                   <p className="text-sm text-muted-foreground">Score</p>
//                   <p className="text-4xl font-bold">{fullApp.screening_report.score}</p>
//                 </div>

//                 {fullApp.screening_report.summary && (
//                   <div>
//                     <p className="text-sm font-semibold mb-2">Summary</p>
//                     <p className="text-sm text-muted-foreground">
//                       {fullApp.screening_report.summary}
//                     </p>
//                   </div>
//                 )}

//                 {fullApp.screening_report.key_strengths.length > 0 && (
//                   <div>
//                     <p className="text-sm font-semibold mb-2">Key Strengths</p>
//                     <ul className="space-y-1">
//                       {fullApp.screening_report.key_strengths.map((strength, i) => (
//                         <li key={i} className="text-sm text-muted-foreground">
//                           • {strength}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 {fullApp.screening_report.potential_gaps.length > 0 && (
//                   <div>
//                     <p className="text-sm font-semibold mb-2">Potential Gaps</p>
//                     <ul className="space-y-1">
//                       {fullApp.screening_report.potential_gaps.map((gap, i) => (
//                         <li key={i} className="text-sm text-muted-foreground">
//                           • {gap}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 {fullApp.screening_report.suggested_interview_questions.length > 0 && (
//                   <div>
//                     <p className="text-sm font-semibold mb-2">Suggested Interview Questions</p>
//                     <ol className="space-y-1">
//                       {fullApp.screening_report.suggested_interview_questions.map(
//                         (question, i) => (
//                           <li key={i} className="text-sm text-muted-foreground">
//                             {i + 1}. {question}
//                           </li>
//                         )
//                       )}
//                     </ol>
//                   </div>
//                 )}
//               </CardContent>
//             </Card>
//           ) : (
//             <Card>
//               <CardContent className="pt-6 text-center text-muted-foreground">
//                 Screening report not available yet
//               </CardContent>
//             </Card>
//           )}

//           {/* Job Description */}
//           {fullApp.job_description && (
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-base">Job Description</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm text-muted-foreground whitespace-pre-wrap">
//                   {fullApp.job_description}
//                 </p>
//               </CardContent>
//             </Card>
//           )}

//           {/* Resume */}
//           {fullApp.resume_text && (
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-base">Your Resume</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm text-muted-foreground whitespace-pre-wrap">
//                   {fullApp.resume_text}
//                 </p>
//               </CardContent>
//             </Card>
//           )}
//         </div>
//       </SheetContent>
//     </Sheet>
//   )
// }






// 'use client'

// // Replace: components/candidate/ApplicationDrawer.tsx

// import { useEffect, useState } from 'react'
// import { apiFetch } from '@/lib/api'
// import { Application } from '@/lib/types'
// import {
//   Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
// } from '@/components/ui/sheet'
// import { StatusBadge } from '@/components/hr/StatusBadge'
// import { Skeleton } from '@/components/ui/skeleton'
// import {
//   Calendar, CheckCircle2, XCircle, HelpCircle,
//   TrendingUp, FileText, User, Clock, ExternalLink,
// } from 'lucide-react'

// interface ApplicationDrawerProps {
//   application: Application
//   isOpen: boolean
//   onClose: () => void
// }

// const sectionStyle = {
//   background: 'oklch(0.19 0.016 258)',
//   border: '1px solid oklch(0.26 0.018 258)',
// }

// export default function ApplicationDrawer({ application, isOpen, onClose }: ApplicationDrawerProps) {
//   const [fullApp, setFullApp] = useState<Application>(application)
//   const [isLoading, setIsLoading] = useState(false)

//   useEffect(() => {
//     if (isOpen) fetchApplicationDetail()
//   }, [isOpen, application.id])

//   const fetchApplicationDetail = async () => {
//     setIsLoading(true)
//     try {
//       const data = await apiFetch<Application>(`/api/v1/application/${application.id}`)
//       setFullApp(data)
//     } catch (error) {
//       console.error('Failed to fetch application details:', error)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const score = fullApp.screening_report?.score ?? 0
//   const scoreColor =
//     score >= 80 ? 'oklch(0.68 0.18 155)' :
//     score >= 60 ? 'oklch(0.78 0.16 85)'  :
//                   'oklch(0.58 0.22 27)'

//   return (
//     <Sheet open={isOpen} onOpenChange={onClose}>
//       <SheetContent
//         className="w-full sm:max-w-lg overflow-y-auto p-0"
//         style={{ background: 'oklch(0.15 0.013 260)', border: 'none' }}
//       >
//         {/* ── Sticky Header ── */}
//         <div
//           className="sticky top-0 z-10 px-6 py-4 border-b"
//           style={{
//             background: 'oklch(0.15 0.013 260 / 0.95)',
//             borderColor: 'oklch(0.24 0.016 258)',
//             backdropFilter: 'blur(12px)',
//           }}
//         >
//           <SheetTitle className="text-base font-semibold text-foreground">
//             Application Details
//           </SheetTitle>
//           <SheetDescription className="text-xs text-muted-foreground mt-0.5">
//             Submitted {new Date(fullApp.created_at).toLocaleDateString('en-US', {
//               day: 'numeric', month: 'short', year: 'numeric'
//             })}
//           </SheetDescription>
//         </div>

//         <div className="px-6 py-5 space-y-4">

//           {/* ── Status ── */}
//           <div className="rounded-xl p-4" style={sectionStyle}>
//             <div className="flex items-center justify-between">
//               <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
//                 Current Status
//               </p>
//               <StatusBadge status={fullApp.status} />
//             </div>
//           </div>

//           {/* ── Interview Booking (Cal.com) ── */}
//           {fullApp.status === 'interview_scheduled' && fullApp.interview_uri && (
//             <div
//               className="rounded-xl p-4 space-y-3"
//               style={{
//                 background: 'oklch(0.18 0.025 264)',
//                 border: '1px solid oklch(0.30 0.04 264)',
//               }}
//             >
//               <div className="flex items-center gap-2">
//                 <div
//                   className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
//                   style={{ background: 'oklch(0.25 0.04 264)' }}
//                 >
//                   <Calendar className="w-3.5 h-3.5 text-primary" />
//                 </div>
//                 <div>
//                   <p className="text-sm font-semibold text-foreground">
//                     You've been shortlisted!
//                   </p>
//                   <p className="text-xs text-muted-foreground mt-0.5">
//                     Pick a time that works for you
//                   </p>
//                 </div>
//               </div>

//               <p className="text-xs text-muted-foreground leading-relaxed">
//                 Choose an available slot from the interviewer's calendar.
//                 You'll receive a Google Meet link and calendar invite instantly.
//               </p>

//               <a
//                 href={fullApp.interview_uri}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-all duration-150"
//                 style={{
//                   background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//                   boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
//                 }}
//               >
//                 <Calendar className="w-4 h-4" />
//                 Book your interview slot
//                 <ExternalLink className="w-3.5 h-3.5 opacity-70" />
//               </a>
//             </div>
//           )}

          

//           {/* ── Offer sent ── */}
//           {(fullApp.status === 'offer_sent' || fullApp.status === 'hired') && (
//             <div
//               className="rounded-xl p-4 space-y-2"
//               style={{
//                 background: 'oklch(0.17 0.025 155)',
//                 border: '1px solid oklch(0.30 0.06 155)',
//               }}
//             >
//               <div className="flex items-center gap-2">
//                 <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
//                 <p className="text-sm font-semibold text-foreground">
//                   {fullApp.status === 'hired' ? 'Congratulations — you\'re hired!' : 'Offer letter sent'}
//                 </p>
//               </div>
//               <p className="text-xs text-muted-foreground leading-relaxed">
//                 {fullApp.status === 'hired'
//                   ? 'Your offer has been signed and compliance has been cleared. Welcome aboard!'
//                   : 'Check your email for the DocuSign offer letter. Please sign it at your earliest convenience.'}
//               </p>
//               {fullApp.offer_envelope_id && (
//                 <p className="text-[10px] text-muted-foreground/50 font-mono mt-1">
//                   Envelope: {fullApp.offer_envelope_id}
//                 </p>
//               )}
//             </div>
//           )}

//           {/* ── Screening Report ── */}
//           {isLoading ? (
//             <div className="space-y-3">
//               <Skeleton className="h-24 w-full rounded-xl" />
//               <Skeleton className="h-32 w-full rounded-xl" />
//             </div>
//           ) : fullApp.screening_report ? (
//             <div className="rounded-xl overflow-hidden" style={sectionStyle}>
//               {/* Score header */}
//               <div
//                 className="px-4 py-5 flex items-center gap-5"
//                 style={{
//                   background: 'linear-gradient(135deg, oklch(0.16 0.02 264), oklch(0.18 0.015 260))',
//                   borderBottom: '1px solid oklch(0.26 0.018 258)',
//                 }}
//               >
//                 {/* Circular score */}
//                 <div className="relative w-16 h-16 flex-shrink-0">
//                   <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
//                     <circle cx="32" cy="32" r="26" fill="none"
//                       stroke="oklch(0.26 0.018 258)" strokeWidth="5" />
//                     <circle cx="32" cy="32" r="26" fill="none"
//                       stroke={scoreColor}
//                       strokeWidth="5"
//                       strokeDasharray={`${(score / 100) * 163.4} 163.4`}
//                       strokeLinecap="round"
//                       style={{ filter: `drop-shadow(0 0 6px ${scoreColor})` }}
//                     />
//                   </svg>
//                   <span
//                     className="absolute inset-0 flex items-center justify-center text-lg font-bold"
//                     style={{ color: scoreColor }}
//                   >
//                     {score}
//                   </span>
//                 </div>

//                 <div>
//                   <p className="text-xs text-muted-foreground font-medium">AI Screening Score</p>
//                   <p className="text-sm font-semibold mt-0.5" style={{ color: scoreColor }}>
//                     {score >= 70 ? '✓ Passed screening' : '✗ Below threshold'}
//                   </p>
//                   {fullApp.screening_report.summary && (
//                     <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
//                       {fullApp.screening_report.summary}
//                     </p>
//                   )}
//                 </div>
//               </div>

//               {/* Details */}
//               <div className="p-4 space-y-4">
//                 {fullApp.screening_report.key_strengths?.length > 0 && (
//                   <div>
//                     <div className="flex items-center gap-1.5 mb-2">
//                       <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
//                       <p className="text-xs font-semibold text-foreground">Key Strengths</p>
//                     </div>
//                     <ul className="space-y-1.5">
//                       {fullApp.screening_report.key_strengths.map((s, i) => (
//                         <li key={i} className="flex gap-2 text-xs text-muted-foreground">
//                           <span className="text-emerald-400 mt-0.5 flex-shrink-0">•</span>
//                           {s}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 {fullApp.screening_report.potential_gaps?.length > 0 && (
//                   <div>
//                     <div className="flex items-center gap-1.5 mb-2">
//                       <XCircle className="w-3.5 h-3.5 text-red-400" />
//                       <p className="text-xs font-semibold text-foreground">Areas to Discuss</p>
//                     </div>
//                     <ul className="space-y-1.5">
//                       {fullApp.screening_report.potential_gaps.map((g, i) => (
//                         <li key={i} className="flex gap-2 text-xs text-muted-foreground">
//                           <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>
//                           {g}
//                         </li>
//                       ))}
//                     </ul>
//                   </div>
//                 )}

//                 {fullApp.screening_report.suggested_interview_questions?.length > 0 && (
//                   <div>
//                     <div className="flex items-center gap-1.5 mb-2">
//                       <HelpCircle className="w-3.5 h-3.5 text-primary" />
//                       <p className="text-xs font-semibold text-foreground">What to Prepare For</p>
//                     </div>
//                     <ol className="space-y-2">
//                       {fullApp.screening_report.suggested_interview_questions.map((q, i) => (
//                         <li key={i} className="flex gap-2.5 text-xs text-muted-foreground">
//                           <span
//                             className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
//                             style={{ background: 'oklch(0.25 0.025 264)', color: 'oklch(0.72 0.14 264)' }}
//                           >
//                             {i + 1}
//                           </span>
//                           <span className="leading-relaxed">{q}</span>
//                         </li>
//                       ))}
//                     </ol>
//                   </div>
//                 )}
//               </div>
//             </div>
//           ) : (
//             <div
//               className="rounded-xl p-6 flex flex-col items-center gap-2 text-center"
//               style={sectionStyle}
//             >
//               <div
//                 className="w-10 h-10 rounded-full flex items-center justify-center"
//                 style={{ background: 'oklch(0.22 0.018 258)' }}
//               >
//                 <TrendingUp className="w-5 h-5 text-muted-foreground" />
//               </div>
//               <p className="text-sm font-medium text-foreground">No screening report yet</p>
//               <p className="text-xs text-muted-foreground">
//                 {fullApp.status === 'processing'
//                   ? 'AI screening is in progress — check back in a moment'
//                   : 'Your application is under review'}
//               </p>
//             </div>
//           )}

//           {/* ── Submitted Info ── */}
//           <div className="rounded-xl p-4 space-y-3" style={sectionStyle}>
//             <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
//               Submission
//             </p>
//             <div className="flex items-center gap-2 text-xs text-muted-foreground">
//               <Clock className="w-3.5 h-3.5 flex-shrink-0" />
//               <span>Applied {new Date(fullApp.created_at).toLocaleString()}</span>
//             </div>
//           </div>

//           {/* ── Job Description (collapsible) ── */}
//           {fullApp.job_description && (
//             <CollapsibleSection
//               icon={<FileText className="w-3.5 h-3.5" />}
//               title="Job Description"
//               content={fullApp.job_description}
//             />
//           )}

//           {/* ── Resume (collapsible) ── */}
//           {fullApp.resume_text && (
//             <CollapsibleSection
//               icon={<User className="w-3.5 h-3.5" />}
//               title="Your Resume"
//               content={fullApp.resume_text}
//             />
//           )}
//         </div>
//       </SheetContent>
//     </Sheet>
//   )
// }

// // ── Collapsible text section ──────────────────────────────────────────────
// function CollapsibleSection({
//   icon, title, content,
// }: { icon: React.ReactNode; title: string; content: string }) {
//   const [open, setOpen] = useState(false)

//   return (
//     <div className="rounded-xl overflow-hidden" style={{
//       background: 'oklch(0.19 0.016 258)',
//       border: '1px solid oklch(0.26 0.018 258)',
//     }}>
//       <button
//         onClick={() => setOpen(v => !v)}
//         className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-white/3"
//       >
//         <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
//           {icon}
//           {title}
//         </div>
//         <span
//           className="text-xs text-muted-foreground transition-transform duration-200"
//           style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
//         >
//           ▾
//         </span>
//       </button>
//       {open && (
//         <div
//           className="px-4 pb-4 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap overflow-y-auto"
//           style={{
//             maxHeight: '200px',
//             borderTop: '1px solid oklch(0.24 0.016 258)',
//             paddingTop: '12px',
//           }}
//         >
//           {content}
//         </div>
//       )}
//     </div>
//   )
// }







'use client'

// Replace: components/candidate/ApplicationDrawer.tsx

import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { Application } from '@/lib/types'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet'
import { StatusBadge } from '@/components/hr/StatusBadge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Calendar, CheckCircle2, XCircle, HelpCircle,
  TrendingUp, FileText, User, Clock, ExternalLink,
  Shield, Mail, PartyPopper,
} from 'lucide-react'

interface ApplicationDrawerProps {
  application: Application
  isOpen: boolean
  onClose: () => void
}

const sectionStyle = {
  background: 'oklch(0.19 0.016 258)',
  border: '1px solid oklch(0.26 0.018 258)',
}

export default function ApplicationDrawer({ application, isOpen, onClose }: ApplicationDrawerProps) {
  const [fullApp, setFullApp] = useState<Application>(application)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen) fetchApplicationDetail()
  }, [isOpen, application.id])

  const fetchApplicationDetail = async () => {
    setIsLoading(true)
    try {
      const data = await apiFetch<Application>(`/api/v1/application/${application.id}`)
      setFullApp(data)
    } catch (error) {
      console.error('Failed to fetch application details:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const score = fullApp.screening_report?.score ?? 0
  const scoreColor =
    score >= 80 ? 'oklch(0.68 0.18 155)' :
    score >= 60 ? 'oklch(0.78 0.16 85)'  :
                  'oklch(0.58 0.22 27)'

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent
        className="w-full sm:max-w-lg overflow-y-auto p-0"
        style={{ background: 'oklch(0.15 0.013 260)', border: 'none' }}
      >
        {/* ── Sticky Header ── */}
        <div
          className="sticky top-0 z-10 px-6 py-4 border-b"
          style={{
            background: 'oklch(0.15 0.013 260 / 0.95)',
            borderColor: 'oklch(0.24 0.016 258)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <SheetTitle className="text-base font-semibold text-foreground">
            Application Details
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground mt-0.5">
            Submitted {new Date(fullApp.created_at).toLocaleDateString('en-US', {
              day: 'numeric', month: 'short', year: 'numeric'
            })}
          </SheetDescription>
        </div>

        <div className="px-6 py-5 space-y-4">

          {/* ── Status ── */}
          <div className="rounded-xl p-4" style={sectionStyle}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Current Status
              </p>
              <StatusBadge status={fullApp.status} />
            </div>
          </div>

          {/* ══════════════════════════════════════════
              PIPELINE STATE CARDS
              One card per meaningful status shown to candidate
          ══════════════════════════════════════════ */}

          {/* 1. INTERVIEW PENDING — booking link ready, candidate hasn't booked yet */}
          {fullApp.status === 'interview_pending' && fullApp.interview_uri && (
            <div
              className="rounded-xl p-4 space-y-3"
              style={{
                background: 'oklch(0.18 0.025 264)',
                border: '1px solid oklch(0.30 0.04 264)',
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: 'oklch(0.25 0.04 264)' }}
                >
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    You've been shortlisted!
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Pick a time that works for you
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Choose an available slot from the interviewer's calendar.
                You'll receive a Google Meet link and calendar invite the moment you book.
              </p>
              <a
                href={fullApp.interview_uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-all duration-150"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
                  boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
                }}
              >
                <Calendar className="w-4 h-4" />
                Book your interview slot
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
            </div>
          )}

          {/* 2. INTERVIEW SCHEDULED — Cal.com webhook confirmed the booking */}
          {fullApp.status === 'interview_scheduled' && (
            <div
              className="rounded-xl p-4 space-y-2"
              style={{
                background: 'oklch(0.17 0.025 155)',
                border: '1px solid oklch(0.30 0.06 155)',
              }}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <p className="text-sm font-semibold text-foreground">
                  Interview confirmed
                </p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your slot is booked. Check your email for the Google Meet link
                and calendar invite. We look forward to speaking with you.
              </p>
              {fullApp.interview_uri && (
                <a
                  href={fullApp.interview_uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 transition-colors mt-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open meeting link
                </a>
              )}
            </div>
          )}

          {/* 3. OFFER SENT — DocuSign email dispatched, awaiting candidate signature */}
          {fullApp.status === 'offer_sent' && (
            <div
              className="rounded-xl p-4 space-y-2"
              style={{
                background: 'oklch(0.18 0.022 48)',
                border: '1px solid oklch(0.32 0.06 48)',
              }}
            >
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <p className="text-sm font-semibold text-foreground">
                  Offer letter sent
                </p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Check your email for the DocuSign offer letter and sign it at your
                earliest convenience. Your status here will update automatically
                once your signature is received.
              </p>
              {fullApp.offer_envelope_id && (
                <p className="text-[10px] text-muted-foreground/50 font-mono mt-1">
                  DocuSign envelope: {fullApp.offer_envelope_id}
                </p>
              )}
            </div>
          )}

          {/* 4. PENDING COMPLIANCE — DocuSign webhook confirmed signature, HR doing final checks */}
          {fullApp.status === 'pending_compliance' && (
            <div
              className="rounded-xl p-4 space-y-2"
              style={{
                background: 'oklch(0.18 0.022 48)',
                border: '1px solid oklch(0.32 0.06 48)',
              }}
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <p className="text-sm font-semibold text-foreground">
                  Offer signed — final review in progress
                </p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your offer letter has been signed successfully. Our HR team is completing
                the final compliance checks before confirming your hire.
                You'll be notified shortly — no action needed from you.
              </p>
              {fullApp.offer_envelope_id && (
                <p className="text-[10px] text-muted-foreground/50 font-mono mt-1">
                  DocuSign envelope: {fullApp.offer_envelope_id}
                </p>
              )}
            </div>
          )}

          {/* 5. HIRED — pipeline complete */}
          {fullApp.status === 'hired' && (
            <div
              className="rounded-xl p-4 space-y-2"
              style={{
                background: 'oklch(0.17 0.030 155)',
                border: '1px solid oklch(0.35 0.08 155)',
              }}
            >
              <div className="flex items-center gap-2">
                <PartyPopper className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <p className="text-sm font-semibold text-foreground">
                  Congratulations — you're hired!
                </p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your offer has been signed and all compliance checks have been cleared.
                Welcome to the team! HR will be in touch with your onboarding details.
              </p>
            </div>
          )}

          {/* ── Screening Report ── */}
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          ) : fullApp.screening_report ? (
            <div className="rounded-xl overflow-hidden" style={sectionStyle}>
              {/* Score header */}
              <div
                className="px-4 py-5 flex items-center gap-5"
                style={{
                  background: 'linear-gradient(135deg, oklch(0.16 0.02 264), oklch(0.18 0.015 260))',
                  borderBottom: '1px solid oklch(0.26 0.018 258)',
                }}
              >
                <div className="relative w-16 h-16 flex-shrink-0">
                  <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                    <circle cx="32" cy="32" r="26" fill="none"
                      stroke="oklch(0.26 0.018 258)" strokeWidth="5" />
                    <circle cx="32" cy="32" r="26" fill="none"
                      stroke={scoreColor}
                      strokeWidth="5"
                      strokeDasharray={`${(score / 100) * 163.4} 163.4`}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(0 0 6px ${scoreColor})` }}
                    />
                  </svg>
                  <span
                    className="absolute inset-0 flex items-center justify-center text-lg font-bold"
                    style={{ color: scoreColor }}
                  >
                    {score}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground font-medium">AI Screening Score</p>
                  <p className="text-sm font-semibold mt-0.5" style={{ color: scoreColor }}>
                    {score >= 70 ? '✓ Passed screening' : '✗ Below threshold'}
                  </p>
                  {fullApp.screening_report.summary && (
                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
                      {fullApp.screening_report.summary}
                    </p>
                  )}
                </div>
              </div>

              {/* Details */}
              <div className="p-4 space-y-4">
                {fullApp.screening_report.key_strengths?.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <p className="text-xs font-semibold text-foreground">Key Strengths</p>
                    </div>
                    <ul className="space-y-1.5">
                      {fullApp.screening_report.key_strengths.map((s, i) => (
                        <li key={i} className="flex gap-2 text-xs text-muted-foreground">
                          <span className="text-emerald-400 mt-0.5 flex-shrink-0">•</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {fullApp.screening_report.potential_gaps?.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                      <p className="text-xs font-semibold text-foreground">Areas to Discuss</p>
                    </div>
                    <ul className="space-y-1.5">
                      {fullApp.screening_report.potential_gaps.map((g, i) => (
                        <li key={i} className="flex gap-2 text-xs text-muted-foreground">
                          <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {fullApp.screening_report.suggested_interview_questions?.length > 0 && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <HelpCircle className="w-3.5 h-3.5 text-primary" />
                      <p className="text-xs font-semibold text-foreground">What to Prepare For</p>
                    </div>
                    <ol className="space-y-2">
                      {fullApp.screening_report.suggested_interview_questions.map((q, i) => (
                        <li key={i} className="flex gap-2.5 text-xs text-muted-foreground">
                          <span
                            className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                            style={{ background: 'oklch(0.25 0.025 264)', color: 'oklch(0.72 0.14 264)' }}
                          >
                            {i + 1}
                          </span>
                          <span className="leading-relaxed">{q}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              className="rounded-xl p-6 flex flex-col items-center gap-2 text-center"
              style={sectionStyle}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: 'oklch(0.22 0.018 258)' }}
              >
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No screening report yet</p>
              <p className="text-xs text-muted-foreground">
                {fullApp.status === 'processing'
                  ? 'AI screening is in progress — check back in a moment'
                  : 'Your application is under review'}
              </p>
            </div>
          )}

          {/* ── Submitted Info ── */}
          <div className="rounded-xl p-4 space-y-3" style={sectionStyle}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Submission
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Applied {new Date(fullApp.created_at).toLocaleString()}</span>
            </div>
          </div>

          {/* ── Job Description (collapsible) ── */}
          {fullApp.job_description && (
            <CollapsibleSection
              icon={<FileText className="w-3.5 h-3.5" />}
              title="Job Description"
              content={fullApp.job_description}
            />
          )}

          {/* ── Resume (collapsible) ── */}
          {fullApp.resume_text && (
            <CollapsibleSection
              icon={<User className="w-3.5 h-3.5" />}
              title="Your Resume"
              content={fullApp.resume_text}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── Collapsible text section ──────────────────────────────────────────────
function CollapsibleSection({
  icon, title, content,
}: { icon: React.ReactNode; title: string; content: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-xl overflow-hidden" style={{
      background: 'oklch(0.19 0.016 258)',
      border: '1px solid oklch(0.26 0.018 258)',
    }}>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors hover:bg-white/3"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {icon}
          {title}
        </div>
        <span
          className="text-xs text-muted-foreground transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          ▾
        </span>
      </button>
      {open && (
        <div
          className="px-4 pb-4 text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap overflow-y-auto"
          style={{
            maxHeight: '200px',
            borderTop: '1px solid oklch(0.24 0.016 258)',
            paddingTop: '12px',
          }}
        >
          {content}
        </div>
      )}
    </div>
  )
}