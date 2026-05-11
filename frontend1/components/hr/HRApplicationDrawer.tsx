// 'use client'

// import { useEffect, useState } from 'react'
// import { apiFetch } from '@/lib/api'
// import { Application, AuditLog } from '@/lib/types'
// import {
//   Sheet,
//   SheetContent,
//   SheetDescription,
//   SheetHeader,
//   SheetTitle,
// } from '@/components/ui/sheet'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { StatusBadge } from './StatusBadge'
// import { Skeleton } from '@/components/ui/skeleton'
// import { toast } from 'sonner'
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select'
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from '@/components/ui/alert-dialog'

// interface HRApplicationDrawerProps {
//   application: Application
//   isOpen: boolean
//   onClose: () => void
//   onStatusChange: () => void
// }

// const VALID_STATUSES = [
//   'processing',
//   'screened',
//   'rejected',
//   'interview_scheduled',
//   'offer_sent',
//   'hired',
//   'withdrawn',
// ]

// export default function HRApplicationDrawer({
//   application,
//   isOpen,
//   onClose,
//   onStatusChange,
// }: HRApplicationDrawerProps) {
//   const [fullApp, setFullApp] = useState<Application>(application)
//   const [auditLog, setAuditLog] = useState<AuditLog[]>([])
//   const [isLoading, setIsLoading] = useState(false)
//   const [selectedStatus, setSelectedStatus] = useState(application.status)
//   const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
//   const [showOfferDialog, setShowOfferDialog] = useState(false)
//   const [isSendingOffer, setIsSendingOffer] = useState(false)

//   useEffect(() => {
//     if (isOpen) {
//       fetchApplicationDetail()
//       fetchAuditLog()
//     }
//   }, [isOpen, application.id])

//   const fetchApplicationDetail = async () => {
//     setIsLoading(true)
//     try {
//       const data = await apiFetch<Application>(`/api/v1/application/${application.id}`)
//       setFullApp(data)
//       setSelectedStatus(data.status)
//     } catch (error) {
//       console.error('Failed to fetch application details:', error)
//     } finally {
//       setIsLoading(false)
//     }
//   }

//   const fetchAuditLog = async () => {
//     try {
//       const data = await apiFetch<AuditLog[]>(`/api/v1/application/${application.id}/audit`)
//       setAuditLog(data)
//     } catch (error) {
//       console.error('Failed to fetch audit log:', error)
//     }
//   }

//   const handleStatusUpdate = async () => {
//     setIsUpdatingStatus(true)
//     try {
//       await apiFetch(`/api/v1/application/${application.id}`, {
//         method: 'PATCH',
//         body: JSON.stringify({ status: selectedStatus }),
//       })
//       toast.success('Application status updated')
//       setFullApp({ ...fullApp, status: selectedStatus })
//       fetchAuditLog()
//       onStatusChange()
//     } catch (error) {
//       const message = error instanceof Error ? error.message : 'Failed to update status'
//       toast.error(message)
//       setSelectedStatus(fullApp.status)
//     } finally {
//       setIsUpdatingStatus(false)
//     }
//   }

//   const handleSendOffer = async () => {
//     setIsSendingOffer(true)
//     try {
//       await apiFetch(`/api/v1/application/${application.id}/send-offer`, {
//         method: 'POST',
//       })
//       toast.success('Offer sent successfully')
//       setShowOfferDialog(false)
//       fetchApplicationDetail()
//       fetchAuditLog()
//       onStatusChange()
//     } catch (error) {
//       const message = error instanceof Error ? error.message : 'Failed to send offer'
//       toast.error(message)
//     } finally {
//       setIsSendingOffer(false)
//     }
//   }

//   return (
//     <>
//       <Sheet open={isOpen} onOpenChange={onClose}>
//         <SheetContent className="w-full md:w-1/2 overflow-y-auto">
//           <SheetHeader>
//             <SheetTitle>Application Details</SheetTitle>
//             <SheetDescription>
//               {fullApp.candidate_info?.name && fullApp.candidate_info?.email ? (
//                 <>
//                   {fullApp.candidate_info.name} ({fullApp.candidate_info.email})
//                 </>
//               ) : (
//                 `Job ID: ${fullApp.job_id}`
//               )}
//             </SheetDescription>
//           </SheetHeader>

//           <div className="mt-6 space-y-4">
//             {/* Candidate Info */}
//             {fullApp.candidate_info && (
//               <Card>
//                 <CardHeader>
//                   <CardTitle className="text-base">Candidate Information</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-2">
//                   <div>
//                     <p className="text-sm font-semibold text-muted-foreground">Name</p>
//                     <p>{fullApp.candidate_info.name}</p>
//                   </div>
//                   <div>
//                     <p className="text-sm font-semibold text-muted-foreground">Email</p>
//                     <p>{fullApp.candidate_info.email}</p>
//                   </div>
//                 </CardContent>
//               </Card>
//             )}

//             {/* Status Management */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-base">Status</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-3">
//                 <div className="flex items-center gap-2">
//                   <StatusBadge status={fullApp.status} />
//                 </div>
//                 <div className="space-y-2">
//                   <label className="text-sm font-medium">Update Status</label>
//                   <div className="flex gap-2">
//                     <Select value={selectedStatus} onValueChange={setSelectedStatus} disabled={isUpdatingStatus}>
//                       <SelectTrigger className="flex-1">
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent>
//                         {VALID_STATUSES.map((status) => (
//                           <SelectItem key={status} value={status}>
//                             {status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
//                           </SelectItem>
//                         ))}
//                       </SelectContent>
//                     </Select>
//                     <Button
//                       onClick={handleStatusUpdate}
//                       disabled={isUpdatingStatus || selectedStatus === fullApp.status}
//                     >
//                       Update
//                     </Button>
//                   </div>
//                 </div>
//                 {fullApp.status === 'interview_scheduled' && (
//                   <Button
//                     className="w-full"
//                     onClick={() => setShowOfferDialog(true)}
//                   >
//                     Send Offer
//                   </Button>
//                 )}
//               </CardContent>
//             </Card>

//             {/* Screening Report */}
//             {isLoading ? (
//               <Card>
//                 <CardHeader>
//                   <Skeleton className="h-6 w-1/2" />
//                 </CardHeader>
//                 <CardContent>
//                   <Skeleton className="h-40 w-full" />
//                 </CardContent>
//               </Card>
//             ) : fullApp.screening_report ? (
//               <Card>
//                 <CardHeader>
//                   <CardTitle className="text-base">Screening Report</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div className="text-center p-6 bg-muted rounded-lg">
//                     <p className="text-sm text-muted-foreground">Score</p>
//                     <p className="text-4xl font-bold">{fullApp.screening_report.score}</p>
//                   </div>

//                   {fullApp.screening_report.summary && (
//                     <div>
//                       <p className="text-sm font-semibold mb-2">Summary</p>
//                       <p className="text-sm text-muted-foreground">
//                         {fullApp.screening_report.summary}
//                       </p>
//                     </div>
//                   )}

//                   {fullApp.screening_report.key_strengths.length > 0 && (
//                     <div>
//                       <p className="text-sm font-semibold mb-2">Key Strengths</p>
//                       <ul className="space-y-1">
//                         {fullApp.screening_report.key_strengths.map((strength, i) => (
//                           <li key={i} className="text-sm text-muted-foreground">
//                             • {strength}
//                           </li>
//                         ))}
//                       </ul>
//                     </div>
//                   )}

//                   {fullApp.screening_report.potential_gaps.length > 0 && (
//                     <div>
//                       <p className="text-sm font-semibold mb-2">Potential Gaps</p>
//                       <ul className="space-y-1">
//                         {fullApp.screening_report.potential_gaps.map((gap, i) => (
//                           <li key={i} className="text-sm text-muted-foreground">
//                             • {gap}
//                           </li>
//                         ))}
//                       </ul>
//                     </div>
//                   )}

//                   {fullApp.screening_report.suggested_interview_questions.length > 0 && (
//                     <div>
//                       <p className="text-sm font-semibold mb-2">Suggested Interview Questions</p>
//                       <ol className="space-y-1">
//                         {fullApp.screening_report.suggested_interview_questions.map(
//                           (question, i) => (
//                             <li key={i} className="text-sm text-muted-foreground">
//                               {i + 1}. {question}
//                             </li>
//                           )
//                         )}
//                       </ol>
//                     </div>
//                   )}
//                 </CardContent>
//               </Card>
//             ) : null}

//             {/* Audit Trail */}
//             {auditLog.length > 0 && (
//               <Card>
//                 <CardHeader>
//                   <CardTitle className="text-base">Audit Trail</CardTitle>
//                 </CardHeader>
//                 <CardContent>
//                   <div className="space-y-3">
//                     {auditLog.map((log) => (
//                       <div key={log.id} className="text-sm border-l-2 border-muted pl-3">
//                         <p className="font-semibold">{log.action}</p>
//                         <p className="text-xs text-muted-foreground">{log.details}</p>
//                         <p className="text-xs text-muted-foreground">
//                           {new Date(log.timestamp).toLocaleString()}
//                         </p>
//                       </div>
//                     ))}
//                   </div>
//                 </CardContent>
//               </Card>
//             )}
//           </div>
//         </SheetContent>
//       </Sheet>

//       <AlertDialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Send Offer</AlertDialogTitle>
//             <AlertDialogDescription>
//               Are you sure you want to send an offer to this candidate?
//               {fullApp.candidate_info && ` (${fullApp.candidate_info.name})`}
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <div className="flex gap-3 justify-end">
//             <AlertDialogCancel disabled={isSendingOffer}>Cancel</AlertDialogCancel>
//             <AlertDialogAction onClick={handleSendOffer} disabled={isSendingOffer}>
//               {isSendingOffer ? 'Sending...' : 'Send Offer'}
//             </AlertDialogAction>
//           </div>
//         </AlertDialogContent>
//       </AlertDialog>
//     </>
//   )
// }







// 'use client'

// // Replace: components/hr/HRApplicationDrawer.tsx

// import { useEffect, useState } from 'react'
// import { apiFetch } from '@/lib/api'
// import { Application, AuditLog } from '@/lib/types'
// import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
// import { Button } from '@/components/ui/button'
// import { StatusBadge } from './StatusBadge'
// import { Skeleton } from '@/components/ui/skeleton'
// import { toast } from 'sonner'
// import {
//   Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
// } from '@/components/ui/select'
// import {
//   AlertDialog, AlertDialogAction, AlertDialogCancel,
//   AlertDialogContent, AlertDialogDescription,
//   AlertDialogHeader, AlertDialogTitle,
// } from '@/components/ui/alert-dialog'
// import {
//   User, Mail, TrendingUp, CheckCircle2, XCircle,
//   HelpCircle, Clock, RefreshCw, Send, Loader2,
// } from 'lucide-react'

// interface HRApplicationDrawerProps {
//   application: Application
//   isOpen: boolean
//   onClose: () => void
//   onStatusChange: () => void
// }

// const VALID_STATUSES = [
//   'processing', 'screened', 'rejected',
//   'interview_scheduled', 'scheduling_failed',
//   'offer_sent', 'offer_failed', 'hired', 'withdrawn', 'screening_failed',
// ]

// const sectionStyle = {
//   background: 'oklch(0.19 0.016 258)',
//   border: '1px solid oklch(0.26 0.018 258)',
// }

// export default function HRApplicationDrawer({
//   application, isOpen, onClose, onStatusChange,
// }: HRApplicationDrawerProps) {
//   const [fullApp, setFullApp] = useState<Application>(application)
//   const [auditLog, setAuditLog] = useState<AuditLog[]>([])
//   const [isLoading, setIsLoading] = useState(false)
//   const [selectedStatus, setSelectedStatus] = useState(application.status)
//   const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
//   const [showOfferDialog, setShowOfferDialog] = useState(false)
//   const [isSendingOffer, setIsSendingOffer] = useState(false)
//   const [isRescreening, setIsRescreening] = useState(false)

//   useEffect(() => {
//     if (isOpen) {
//       fetchApplicationDetail()
//       fetchAuditLog()
//     }
//   }, [isOpen, application.id])

//   const fetchApplicationDetail = async () => {
//     setIsLoading(true)
//     try {
//       const data = await apiFetch<Application>(`/api/v1/application/${application.id}`)
//       setFullApp(data)
//       setSelectedStatus(data.status)
//     } catch { /* silent */ }
//     finally { setIsLoading(false) }
//   }

//   const fetchAuditLog = async () => {
//     try {
//       const data = await apiFetch<AuditLog[]>(`/api/v1/application/${application.id}/audit`)
//       setAuditLog(data)
//     } catch { /* silent */ }
//   }

//   const handleStatusUpdate = async () => {
//     setIsUpdatingStatus(true)
//     try {
//       await apiFetch(`/api/v1/application/${application.id}`, {
//         method: 'PATCH',
//         body: JSON.stringify({ status: selectedStatus }),
//       })
//       toast.success('Status updated')
//       setFullApp(prev => ({ ...prev, status: selectedStatus }))
//       fetchAuditLog()
//       onStatusChange()
//     } catch (error) {
//       toast.error(error instanceof Error ? error.message : 'Failed to update status')
//       setSelectedStatus(fullApp.status)
//     } finally { setIsUpdatingStatus(false) }
//   }

//   const handleSendOffer = async () => {
//     setIsSendingOffer(true)
//     try {
//       await apiFetch(`/api/v1/application/${application.id}/send-offer`, { method: 'POST' })
//       toast.success('Offer triggered successfully')
//       setShowOfferDialog(false)
//       fetchApplicationDetail()
//       fetchAuditLog()
//       onStatusChange()
//     } catch (error) {
//       toast.error(error instanceof Error ? error.message : 'Failed to send offer')
//     } finally { setIsSendingOffer(false) }
//   }

//   const handleRescreen = async () => {
//     setIsRescreening(true)
//     try {
//       await apiFetch(`/api/v1/application/${application.id}/rescreen`, { method: 'POST' })
//       toast.success('Screening started — check back in a moment')
//       setFullApp(prev => ({ ...prev, status: 'processing' }))
//       setSelectedStatus('processing')
//       fetchAuditLog()
//       onStatusChange()
//     } catch (error) {
//       toast.error(error instanceof Error ? error.message : 'Failed to trigger screening')
//     } finally { setIsRescreening(false) }
//   }

//   const score = fullApp.screening_report?.score ?? 0
//   const scoreColor =
//     score >= 80 ? 'oklch(0.68 0.18 155)' :
//     score >= 60 ? 'oklch(0.78 0.16 85)'  :
//                   'oklch(0.58 0.22 27)'

//   return (
//     <>
//       <Sheet open={isOpen} onOpenChange={onClose}>
//         <SheetContent
//           className="w-full sm:max-w-xl overflow-y-auto p-0"
//           style={{ background: 'oklch(0.15 0.013 260)', border: 'none' }}
//         >
//           {/* Header */}
//           <div
//             className="sticky top-0 z-10 px-6 py-4 border-b"
//             style={{ background: 'oklch(0.15 0.013 260 / 0.95)', borderColor: 'oklch(0.24 0.016 258)', backdropFilter: 'blur(12px)' }}
//           >
//             <SheetTitle className="text-base font-semibold text-foreground">Application Review</SheetTitle>
//             <SheetDescription className="text-xs text-muted-foreground mt-0.5">
//               {fullApp.candidate_info?.name
//                 ? `${fullApp.candidate_info.name} · ${fullApp.candidate_info.email}`
//                 : `Application ${fullApp.id.slice(0, 8)}...`}
//             </SheetDescription>
//           </div>

//           <div className="px-6 py-5 space-y-4">

//             {/* ── Candidate Info ── */}
//             {fullApp.candidate_info && (
//               <div className="rounded-xl p-4 space-y-3" style={sectionStyle}>
//                 <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Candidate</p>
//                 <div className="flex items-center gap-2.5">
//                   <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
//                     <User className="w-4 h-4 text-white" />
//                   </div>
//                   <div>
//                     <p className="text-sm font-semibold text-foreground">{fullApp.candidate_info.name}</p>
//                     <div className="flex items-center gap-1 mt-0.5">
//                       <Mail className="w-3 h-3 text-muted-foreground" />
//                       <p className="text-xs text-muted-foreground">{fullApp.candidate_info.email}</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ── Status Control ── */}
//             <div className="rounded-xl p-4 space-y-3" style={sectionStyle}>
//               <div className="flex items-center justify-between">
//                 <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</p>
//                 <StatusBadge status={fullApp.status} />
//               </div>

//               <div className="flex gap-2">
//                 <Select value={selectedStatus} onValueChange={setSelectedStatus} disabled={isUpdatingStatus}>
//                   <SelectTrigger className="flex-1 text-sm h-9">
//                     <SelectValue />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {VALID_STATUSES.map(s => (
//                       <SelectItem key={s} value={s} className="text-sm">
//                         {s.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//                 <Button
//                   size="sm"
//                   onClick={handleStatusUpdate}
//                   disabled={isUpdatingStatus || selectedStatus === fullApp.status}
//                   className="h-9 px-4 text-sm"
//                 >
//                   {isUpdatingStatus && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
//                   Update
//                 </Button>
//               </div>

//               {/* Action buttons */}
//               <div className="flex gap-2 pt-1">
//                 {fullApp.status === 'interview_scheduled' && (
//                   <Button
//                     className="flex-1 gap-2 text-sm"
//                     onClick={() => setShowOfferDialog(true)}
//                     style={{
//                       background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//                       boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
//                     }}
//                   >
//                     <Send className="w-4 h-4" />
//                     Send Offer Letter
//                   </Button>
//                 )}
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   className="gap-2 text-xs"
//                   onClick={handleRescreen}
//                   disabled={isRescreening}
//                 >
//                   {isRescreening
//                     ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
//                     : <RefreshCw className="w-3.5 h-3.5" />}
//                   Re-screen
//                 </Button>
//               </div>
//             </div>

//             {/* ── Screening Report ── */}
//             {isLoading ? (
//               <div className="space-y-3">
//                 <Skeleton className="h-24 w-full rounded-xl" />
//                 <Skeleton className="h-32 w-full rounded-xl" />
//               </div>
//             ) : fullApp.screening_report ? (
//               <div className="rounded-xl overflow-hidden" style={sectionStyle}>
//                 {/* Score header */}
//                 <div
//                   className="px-4 py-5 flex items-center gap-5"
//                   style={{
//                     background: 'linear-gradient(135deg, oklch(0.16 0.02 264), oklch(0.18 0.015 260))',
//                     borderBottom: '1px solid oklch(0.26 0.018 258)',
//                   }}
//                 >
//                   {/* Circular score */}
//                   <div className="relative w-16 h-16 flex-shrink-0">
//                     <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
//                       <circle cx="32" cy="32" r="26" fill="none" stroke="oklch(0.26 0.018 258)" strokeWidth="5" />
//                       <circle
//                         cx="32" cy="32" r="26" fill="none"
//                         stroke={scoreColor}
//                         strokeWidth="5"
//                         strokeDasharray={`${(score / 100) * 163.4} 163.4`}
//                         strokeLinecap="round"
//                         style={{ filter: `drop-shadow(0 0 6px ${scoreColor})` }}
//                       />
//                     </svg>
//                     <span
//                       className="absolute inset-0 flex items-center justify-center text-lg font-bold"
//                       style={{ color: scoreColor }}
//                     >
//                       {score}
//                     </span>
//                   </div>
//                   <div>
//                     <p className="text-xs text-muted-foreground font-medium">AI Screening Score</p>
//                     <p className="text-sm font-semibold mt-0.5" style={{ color: scoreColor }}>
//                       {score >= 70 ? '✓ Passed threshold' : '✗ Below threshold (70)'}
//                     </p>
//                     {fullApp.screening_report.summary && (
//                       <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
//                         {fullApp.screening_report.summary}
//                       </p>
//                     )}
//                   </div>
//                 </div>

//                 {/* Details */}
//                 <div className="p-4 space-y-4">
//                   {/* Strengths */}
//                   {fullApp.screening_report.key_strengths?.length > 0 && (
//                     <div>
//                       <div className="flex items-center gap-1.5 mb-2">
//                         <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
//                         <p className="text-xs font-semibold text-foreground">Key Strengths</p>
//                       </div>
//                       <ul className="space-y-1.5">
//                         {fullApp.screening_report.key_strengths.map((s, i) => (
//                           <li key={i} className="flex gap-2 text-xs text-muted-foreground">
//                             <span className="text-emerald-400 mt-0.5 flex-shrink-0">•</span>
//                             {s}
//                           </li>
//                         ))}
//                       </ul>
//                     </div>
//                   )}

//                   {/* Gaps */}
//                   {fullApp.screening_report.potential_gaps?.length > 0 && (
//                     <div>
//                       <div className="flex items-center gap-1.5 mb-2">
//                         <XCircle className="w-3.5 h-3.5 text-red-400" />
//                         <p className="text-xs font-semibold text-foreground">Potential Gaps</p>
//                       </div>
//                       <ul className="space-y-1.5">
//                         {fullApp.screening_report.potential_gaps.map((g, i) => (
//                           <li key={i} className="flex gap-2 text-xs text-muted-foreground">
//                             <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>
//                             {g}
//                           </li>
//                         ))}
//                       </ul>
//                     </div>
//                   )}

//                   {/* Interview Questions */}
//                   {fullApp.screening_report.suggested_interview_questions?.length > 0 && (
//                     <div>
//                       <div className="flex items-center gap-1.5 mb-2">
//                         <HelpCircle className="w-3.5 h-3.5 text-primary" />
//                         <p className="text-xs font-semibold text-foreground">Suggested Questions</p>
//                       </div>
//                       <ol className="space-y-2">
//                         {fullApp.screening_report.suggested_interview_questions.map((q, i) => (
//                           <li key={i} className="flex gap-2.5 text-xs text-muted-foreground">
//                             <span
//                               className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
//                               style={{ background: 'oklch(0.25 0.025 264)', color: 'oklch(0.72 0.14 264)' }}
//                             >
//                               {i + 1}
//                             </span>
//                             <span className="leading-relaxed">{q}</span>
//                           </li>
//                         ))}
//                       </ol>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             ) : (
//               <div
//                 className="rounded-xl p-6 flex flex-col items-center gap-3 text-center"
//                 style={sectionStyle}
//               >
//                 <div
//                   className="w-10 h-10 rounded-full flex items-center justify-center"
//                   style={{ background: 'oklch(0.22 0.018 258)' }}
//                 >
//                   <TrendingUp className="w-5 h-5 text-muted-foreground" />
//                 </div>
//                 <div>
//                   <p className="text-sm font-medium text-foreground">No screening report yet</p>
//                   <p className="text-xs text-muted-foreground mt-1">
//                     {fullApp.status === 'processing'
//                       ? 'AI screening is in progress...'
//                       : 'Run screening to generate an AI analysis'}
//                   </p>
//                 </div>
//                 <Button
//                   size="sm"
//                   variant="outline"
//                   className="gap-2 text-xs mt-1"
//                   onClick={handleRescreen}
//                   disabled={isRescreening}
//                 >
//                   {isRescreening
//                     ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
//                     : <RefreshCw className="w-3.5 h-3.5" />}
//                   Run AI Screening
//                 </Button>
//               </div>
//             )}

//             {/* ── Audit Trail ── */}
//             {auditLog.length > 0 && (
//               <div className="rounded-xl p-4" style={sectionStyle}>
//                 <div className="flex items-center gap-1.5 mb-4">
//                   <Clock className="w-3.5 h-3.5 text-muted-foreground" />
//                   <p className="text-xs font-semibold text-foreground">Audit Trail</p>
//                 </div>
//                 <div className="space-y-0">
//                   {auditLog.map((log, i) => (
//                     <div key={log.id} className="relative flex gap-3 pb-4 last:pb-0">
//                       {/* Timeline line */}
//                       {i < auditLog.length - 1 && (
//                         <div
//                           className="absolute left-[7px] top-5 bottom-0 w-px"
//                           style={{ background: 'oklch(0.26 0.018 258)' }}
//                         />
//                       )}
//                       {/* Dot */}
//                       <div
//                         className="w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 mt-0.5"
//                         style={{
//                           borderColor: 'oklch(0.62 0.19 264)',
//                           background: 'oklch(0.15 0.013 260)',
//                         }}
//                       />
//                       <div className="flex-1 min-w-0">
//                         <p className="text-xs font-semibold text-foreground font-mono">{log.action}</p>
//                         <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{log.details}</p>
//                         <p className="text-[10px] text-muted-foreground/60 mt-1">
//                           {new Date(log.timestamp).toLocaleString()}
//                         </p>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </div>
//         </SheetContent>
//       </Sheet>

//       {/* Send Offer confirmation */}
//       <AlertDialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
//         <AlertDialogContent style={{ background: 'oklch(0.17 0.014 258)', border: '1px solid oklch(0.28 0.018 258)' }}>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Send Offer Letter</AlertDialogTitle>
//             <AlertDialogDescription>
//               This will trigger the DocuSign offer pipeline for{' '}
//               <span className="text-foreground font-medium">
//                 {fullApp.candidate_info?.name ?? 'this candidate'}
//               </span>
//               . This action cannot be undone.
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <div className="flex gap-3 justify-end mt-2">
//             <AlertDialogCancel disabled={isSendingOffer}>Cancel</AlertDialogCancel>
//             <AlertDialogAction
//               onClick={handleSendOffer}
//               disabled={isSendingOffer}
//               className="gap-2"
//               style={{
//                 background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
//               }}
//             >
//               {isSendingOffer && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
//               {isSendingOffer ? 'Sending...' : 'Send Offer'}
//             </AlertDialogAction>
//           </div>
//         </AlertDialogContent>
//       </AlertDialog>
//     </>
//   )
// }










'use client'

// Replace: components/hr/HRApplicationDrawer.tsx

import { useEffect, useState } from 'react'
import { apiFetch } from '@/lib/api'
import { Application, AuditLog } from '@/lib/types'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { StatusBadge } from './StatusBadge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  User, Mail, TrendingUp, CheckCircle2, XCircle,
  HelpCircle, Clock, RefreshCw, Send, Loader2,
  Shield, AlertTriangle,
} from 'lucide-react'

interface HRApplicationDrawerProps {
  application: Application
  isOpen: boolean
  onClose: () => void
  onStatusChange: () => void
}

interface ComplianceStatus {
  consent_on_file:   boolean
  resume_submitted:  boolean
  screening_passed:  boolean
  offer_letter_sent: boolean
  screening_score:   number
}

const VALID_STATUSES = [
  'processing', 'screened', 'rejected',
  'interview_pending', 'interview_scheduled', 'scheduling_failed',
  'offer_sent', 'offer_failed', 'pending_compliance',
  'hired', 'withdrawn', 'screening_failed',
]

const sectionStyle = {
  background: 'oklch(0.19 0.016 258)',
  border: '1px solid oklch(0.26 0.018 258)',
}

export default function HRApplicationDrawer({
  application, isOpen, onClose, onStatusChange,
}: HRApplicationDrawerProps) {
  const [fullApp, setFullApp]               = useState<Application>(application)
  const [auditLog, setAuditLog]             = useState<AuditLog[]>([])
  const [isLoading, setIsLoading]           = useState(false)
  const [selectedStatus, setSelectedStatus] = useState(application.status)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [showOfferDialog, setShowOfferDialog]   = useState(false)
  const [isSendingOffer, setIsSendingOffer]     = useState(false)
  const [isRescreening, setIsRescreening]       = useState(false)

  // Compliance state
  const [complianceStatus, setComplianceStatus]   = useState<ComplianceStatus | null>(null)
  const [hrChecks, setHrChecks] = useState({
    identity_verified: false,
    hr_final_approval: false,
  })
  const [isSubmittingCompliance, setIsSubmittingCompliance] = useState(false)

  useEffect(() => {
    if (isOpen) {
      fetchApplicationDetail()
      fetchAuditLog()
    }
  }, [isOpen, application.id])

  // Fetch compliance status whenever app reaches pending_compliance
  useEffect(() => {
    if (fullApp.status === 'pending_compliance') {
      fetchComplianceStatus()
    }
  }, [fullApp.status])

  const fetchApplicationDetail = async () => {
    setIsLoading(true)
    try {
      const data = await apiFetch<Application>(`/api/v1/application/${application.id}`)
      setFullApp(data)
      setSelectedStatus(data.status)
    } catch { /* silent */ }
    finally { setIsLoading(false) }
  }

  const fetchAuditLog = async () => {
    try {
      const data = await apiFetch<AuditLog[]>(`/api/v1/application/${application.id}/audit`)
      setAuditLog(data)
    } catch { /* silent */ }
  }

  const fetchComplianceStatus = async () => {
    try {
      const data = await apiFetch<ComplianceStatus>(
        `/api/v1/application/${application.id}/compliance-status`
      )
      setComplianceStatus(data)
    } catch { /* silent */ }
  }

  const handleStatusUpdate = async () => {
    setIsUpdatingStatus(true)
    try {
      await apiFetch(`/api/v1/application/${application.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: selectedStatus }),
      })
      toast.success('Status updated')
      setFullApp(prev => ({ ...prev, status: selectedStatus }))
      fetchAuditLog()
      onStatusChange()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update status')
      setSelectedStatus(fullApp.status)
    } finally { setIsUpdatingStatus(false) }
  }

  const handleSendOffer = async () => {
    setIsSendingOffer(true)
    try {
      await apiFetch(`/api/v1/application/${application.id}/send-offer`, { method: 'POST' })
      toast.success('Offer triggered successfully')
      setShowOfferDialog(false)
      fetchApplicationDetail()
      fetchAuditLog()
      onStatusChange()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send offer')
    } finally { setIsSendingOffer(false) }
  }

  const handleRescreen = async () => {
    setIsRescreening(true)
    try {
      await apiFetch(`/api/v1/application/${application.id}/rescreen`, { method: 'POST' })
      toast.success('Screening started — check back in a moment')
      setFullApp(prev => ({ ...prev, status: 'processing' }))
      setSelectedStatus('processing')
      fetchAuditLog()
      onStatusChange()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to trigger screening')
    } finally { setIsRescreening(false) }
  }

  const handleComplianceSubmit = async () => {
    setIsSubmittingCompliance(true)
    try {
      await apiFetch(`/api/v1/application/${application.id}/compliance-check`, {
        method: 'POST',
        body: JSON.stringify({ checks: hrChecks }),
      })
      toast.success('Compliance confirmed — candidate marked as hired')
      fetchApplicationDetail()
      fetchAuditLog()
      onStatusChange()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Compliance check failed')
    } finally { setIsSubmittingCompliance(false) }
  }

  const score = fullApp.screening_report?.score ?? 0
  const scoreColor =
    score >= 80 ? 'oklch(0.68 0.18 155)' :
    score >= 60 ? 'oklch(0.78 0.16 85)'  :
                  'oklch(0.58 0.22 27)'

  // All HR checks must be confirmed + all auto checks must have passed
  const autoChecksPassed = complianceStatus
    ? Object.values({
        consent_on_file:   complianceStatus.consent_on_file,
        resume_submitted:  complianceStatus.resume_submitted,
        screening_passed:  complianceStatus.screening_passed,
        offer_letter_sent: complianceStatus.offer_letter_sent,
      }).every(Boolean)
    : false

  const allHrChecked = Object.values(hrChecks).every(Boolean)
  const canHire = autoChecksPassed && allHrChecked

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent
          className="w-full sm:max-w-xl overflow-y-auto p-0"
          style={{ background: 'oklch(0.15 0.013 260)', border: 'none' }}
        >
          {/* Header */}
          <div
            className="sticky top-0 z-10 px-6 py-4 border-b"
            style={{ background: 'oklch(0.15 0.013 260 / 0.95)', borderColor: 'oklch(0.24 0.016 258)', backdropFilter: 'blur(12px)' }}
          >
            <SheetTitle className="text-base font-semibold text-foreground">Application Review</SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground mt-0.5">
              {fullApp.candidate_info?.name
                ? `${fullApp.candidate_info.name} · ${fullApp.candidate_info.email}`
                : `Application ${fullApp.id.slice(0, 8)}...`}
            </SheetDescription>
          </div>

          <div className="px-6 py-5 space-y-4">

            {/* ── Candidate Info ── */}
            {fullApp.candidate_info && (
              <div className="rounded-xl p-4 space-y-3" style={sectionStyle}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Candidate</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{fullApp.candidate_info.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Mail className="w-3 h-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">{fullApp.candidate_info.email}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Status Control ── */}
            <div className="rounded-xl p-4 space-y-3" style={sectionStyle}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</p>
                <StatusBadge status={fullApp.status} />
              </div>

              <div className="flex gap-2">
                <Select value={selectedStatus} onValueChange={setSelectedStatus} disabled={isUpdatingStatus}>
                  <SelectTrigger className="flex-1 text-sm h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VALID_STATUSES.map(s => (
                      <SelectItem key={s} value={s} className="text-sm">
                        {s.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  onClick={handleStatusUpdate}
                  disabled={isUpdatingStatus || selectedStatus === fullApp.status}
                  className="h-9 px-4 text-sm"
                >
                  {isUpdatingStatus && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  Update
                </Button>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-1">
                {fullApp.status === 'interview_scheduled' && (
                  <Button
                    className="flex-1 gap-2 text-sm"
                    onClick={() => setShowOfferDialog(true)}
                    style={{
                      background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))',
                      boxShadow: '0 4px 16px -4px oklch(0.62 0.19 264 / 0.4)',
                    }}
                  >
                    <Send className="w-4 h-4" />
                    Send Offer Letter
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-xs"
                  onClick={handleRescreen}
                  disabled={isRescreening}
                >
                  {isRescreening
                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    : <RefreshCw className="w-3.5 h-3.5" />}
                  Re-screen
                </Button>
              </div>
            </div>

            {/* ── COMPLIANCE CHECKLIST — shown only when pending_compliance ── */}
            {fullApp.status === 'pending_compliance' && (
              <div
                className="rounded-xl overflow-hidden"
                style={{
                  background: 'oklch(0.18 0.022 48)',
                  border: '1px solid oklch(0.32 0.06 48)',
                }}
              >
                {/* Header */}
                <div
                  className="px-4 py-3 flex items-center gap-2 border-b"
                  style={{ borderColor: 'oklch(0.28 0.04 48)' }}
                >
                  <Shield className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <p className="text-sm font-semibold text-foreground">Compliance Sign-off Required</p>
                </div>

                <div className="p-4 space-y-4">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Complete all checks below to mark this candidate as hired.
                    System checks are verified automatically — only manual confirmations require your input.
                  </p>

                  {/* Automated checks */}
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                      System Verified
                    </p>
                    <div className="space-y-2">
                      {complianceStatus ? (
                        <>
                          <AutoCheck
                            label="Candidate consent on file"
                            passed={complianceStatus.consent_on_file}
                            detail={complianceStatus.consent_on_file ? 'Given at application time' : 'Not recorded — candidate must re-apply'}
                          />
                          <AutoCheck
                            label="Resume submitted"
                            passed={complianceStatus.resume_submitted}
                            detail={complianceStatus.resume_submitted ? 'Resume text on file' : 'No resume found'}
                          />
                          <AutoCheck
                            label={`AI screening passed (score: ${complianceStatus.screening_score}/100)`}
                            passed={complianceStatus.screening_passed}
                            detail={complianceStatus.screening_passed ? 'Scored ≥ 70 threshold' : `Score ${complianceStatus.screening_score} is below 70 threshold`}
                          />
                          <AutoCheck
                            label="Offer letter sent via DocuSign"
                            passed={complianceStatus.offer_letter_sent}
                            detail={complianceStatus.offer_letter_sent ? 'Envelope on record' : 'No offer envelope found'}
                          />
                        </>
                      ) : (
                        <div className="space-y-2">
                          {[1,2,3,4].map(i => <Skeleton key={i} className="h-8 rounded-lg" />)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Show warning if any auto check failed */}
                  {complianceStatus && !autoChecksPassed && (
                    <div
                      className="flex items-start gap-2 p-3 rounded-lg text-xs"
                      style={{
                        background: 'oklch(0.18 0.025 27)',
                        border: '1px solid oklch(0.35 0.08 27)',
                        color: 'oklch(0.80 0.14 27)',
                      }}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>
                        One or more automated checks failed. Resolve the issues above
                        before completing compliance. You may re-screen or manually override
                        the status if needed.
                      </span>
                    </div>
                  )}

                  {/* HR manual confirmations */}
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                      HR Manual Confirmation
                    </p>
                    <div className="space-y-2.5">
                      {(
                        [
                          { key: 'identity_verified',  label: 'Identity document verified (ID / Passport)' },
                          { key: 'hr_final_approval',  label: 'HR Manager gives final hire approval'        },
                        ] as const
                      ).map(({ key, label }) => (
                        <label
                          key={key}
                          className="flex items-start gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            checked={hrChecks[key]}
                            onChange={e => setHrChecks(prev => ({ ...prev, [key]: e.target.checked }))}
                            className="mt-0.5 w-4 h-4 flex-shrink-0 cursor-pointer"
                            style={{ accentColor: 'oklch(0.72 0.17 48)' }}
                          />
                          <span
                            className="text-xs leading-relaxed transition-colors"
                            style={{ color: hrChecks[key] ? 'oklch(0.88 0.008 250)' : 'oklch(0.55 0.01 255)' }}
                          >
                            {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Submit */}
                  <Button
                    className="w-full gap-2 text-sm font-semibold"
                    disabled={!canHire || isSubmittingCompliance}
                    onClick={handleComplianceSubmit}
                    style={{
                      background: canHire
                        ? 'linear-gradient(135deg, oklch(0.55 0.18 48), oklch(0.62 0.16 60))'
                        : undefined,
                      opacity: canHire ? 1 : 0.5,
                      boxShadow: canHire ? '0 4px 16px -4px oklch(0.62 0.16 60 / 0.4)' : 'none',
                    }}
                  >
                    {isSubmittingCompliance
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> Confirming...</>
                      : <><Shield className="w-4 h-4" /> Confirm Compliance & Mark Hired</>
                    }
                  </Button>
                </div>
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
                      <circle cx="32" cy="32" r="26" fill="none" stroke="oklch(0.26 0.018 258)" strokeWidth="5" />
                      <circle
                        cx="32" cy="32" r="26" fill="none"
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
                      {score >= 70 ? '✓ Passed threshold' : '✗ Below threshold (70)'}
                    </p>
                    {fullApp.screening_report.summary && (
                      <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
                        {fullApp.screening_report.summary}
                      </p>
                    )}
                  </div>
                </div>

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
                            <span className="text-emerald-400 mt-0.5 flex-shrink-0">•</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {fullApp.screening_report.potential_gaps?.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                        <p className="text-xs font-semibold text-foreground">Potential Gaps</p>
                      </div>
                      <ul className="space-y-1.5">
                        {fullApp.screening_report.potential_gaps.map((g, i) => (
                          <li key={i} className="flex gap-2 text-xs text-muted-foreground">
                            <span className="text-red-400 mt-0.5 flex-shrink-0">•</span>{g}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {fullApp.screening_report.suggested_interview_questions?.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <HelpCircle className="w-3.5 h-3.5 text-primary" />
                        <p className="text-xs font-semibold text-foreground">Suggested Questions</p>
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
              <div className="rounded-xl p-6 flex flex-col items-center gap-3 text-center" style={sectionStyle}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: 'oklch(0.22 0.018 258)' }}>
                  <TrendingUp className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">No screening report yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {fullApp.status === 'processing'
                      ? 'AI screening is in progress...'
                      : 'Run screening to generate an AI analysis'}
                  </p>
                </div>
                <Button size="sm" variant="outline" className="gap-2 text-xs mt-1"
                  onClick={handleRescreen} disabled={isRescreening}>
                  {isRescreening ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  Run AI Screening
                </Button>
              </div>
            )}

            {/* ── Audit Trail ── */}
            {auditLog.length > 0 && (
              <div className="rounded-xl p-4" style={sectionStyle}>
                <div className="flex items-center gap-1.5 mb-4">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                  <p className="text-xs font-semibold text-foreground">Audit Trail</p>
                </div>
                <div className="space-y-0">
                  {auditLog.map((log, i) => (
                    <div key={log.id} className="relative flex gap-3 pb-4 last:pb-0">
                      {i < auditLog.length - 1 && (
                        <div className="absolute left-[7px] top-5 bottom-0 w-px"
                          style={{ background: 'oklch(0.26 0.018 258)' }} />
                      )}
                      <div className="w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 mt-0.5"
                        style={{ borderColor: 'oklch(0.62 0.19 264)', background: 'oklch(0.15 0.013 260)' }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground font-mono">{log.action}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{log.details}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Send Offer confirmation */}
      <AlertDialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
        <AlertDialogContent style={{ background: 'oklch(0.17 0.014 258)', border: '1px solid oklch(0.28 0.018 258)' }}>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Offer Letter</AlertDialogTitle>
            <AlertDialogDescription>
              This will trigger the DocuSign offer pipeline for{' '}
              <span className="text-foreground font-medium">
                {fullApp.candidate_info?.name ?? 'this candidate'}
              </span>. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end mt-2">
            <AlertDialogCancel disabled={isSendingOffer}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSendOffer}
              disabled={isSendingOffer}
              className="gap-2"
              style={{ background: 'linear-gradient(135deg, oklch(0.55 0.22 264), oklch(0.62 0.19 290))' }}
            >
              {isSendingOffer && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isSendingOffer ? 'Sending...' : 'Send Offer'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

// ── AutoCheck row component ───────────────────────────────────────────────
function AutoCheck({
  label, passed, detail,
}: { label: string; passed: boolean; detail: string }) {
  return (
    <div
      className="flex items-start gap-3 px-3 py-2.5 rounded-lg"
      style={{
        background: passed ? 'oklch(0.68 0.18 155 / 0.08)' : 'oklch(0.58 0.22 27 / 0.08)',
        border: `1px solid ${passed ? 'oklch(0.68 0.18 155 / 0.25)' : 'oklch(0.58 0.22 27 / 0.25)'}`,
      }}
    >
      {passed
        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
        : <XCircle      className="w-3.5 h-3.5 text-red-400    flex-shrink-0 mt-0.5" />
      }
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium" style={{ color: passed ? 'oklch(0.82 0.15 155)' : 'oklch(0.75 0.16 27)' }}>
          {label}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">{detail}</p>
      </div>
    </div>
  )
}