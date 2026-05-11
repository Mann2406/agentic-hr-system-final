// 'use client'

// import { Badge } from '@/components/ui/badge'

// interface StatusBadgeProps {
//   status: string
// }

// export function StatusBadge({ status }: StatusBadgeProps) {
//   const getStatusColor = (status: string) => {
//     switch (status.toLowerCase()) {
//       case 'processing':
//         return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
//       case 'screened':
//         return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
//       case 'rejected':
//         return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
//       case 'interview_scheduled':
//         return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
//       case 'offer_sent':
//         return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
//       case 'hired':
//         return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
//       case 'withdrawn':
//         return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
//       case 'scheduling_failed':
//       case 'offer_failed':
//         return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
//       default:
//         return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
//     }
//   }

//   const formatStatus = (status: string) => {
//     return status
//       .split('_')
//       .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
//       .join(' ')
//   }

//   return (
//     <Badge className={`${getStatusColor(status)}`}>
//       {formatStatus(status)}
//     </Badge>
//   )
// }



'use client'

// Replace: components/hr/StatusBadge.tsx

interface StatusBadgeProps {
  status: string
}

const statusConfig: Record<string, { label: string; className: string; dot: string }> = {
  processing:          { label: 'Processing',          className: 'status-processing',  dot: 'bg-amber-400' },
  screened:            { label: 'Screened',            className: 'status-screened',    dot: 'bg-indigo-400' },
  rejected:            { label: 'Rejected',            className: 'status-rejected',    dot: 'bg-red-400' },
  interview_pending:   { label: 'Schedule Interview',  className: 'status-screened',    dot: 'bg-indigo-400'},
  interview_scheduled: { label: 'Interview Scheduled', className: 'status-interview',   dot: 'bg-purple-400' },
  offer_sent:          { label: 'Offer Sent',          className: 'status-offer',       dot: 'bg-orange-400' },
  hired:               { label: 'Hired',               className: 'status-hired',       dot: 'bg-emerald-400' },
  withdrawn:           { label: 'Withdrawn',           className: 'status-withdrawn',   dot: 'bg-slate-400' },
  scheduling_failed:   { label: 'Scheduling Failed',   className: 'status-failed',      dot: 'bg-red-400' },
  offer_failed:        { label: 'Offer Failed',        className: 'status-failed',      dot: 'bg-red-400' },
  screening_failed:    { label: 'Screening Failed',    className: 'status-failed',      dot: 'bg-red-400' },
  pending_compliance:  { label: 'Pending Compliance',  className: 'status-offer',       dot: 'bg-orange-400' },
  offer_signed:        { label: 'Offer Signed',        className: 'status-hired',       dot: 'bg-emerald-400' },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status.toLowerCase()] ?? {
    label: status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    className: 'status-withdrawn',
    dot: 'bg-slate-400',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} opacity-80`} />
      {config.label}
    </span>
  )
}