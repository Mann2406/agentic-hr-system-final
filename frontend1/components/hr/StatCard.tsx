// 'use client'

// import { Card, CardContent } from '@/components/ui/card'

// interface StatCardProps {
//   title: string
//   value: number | string
//   description?: string
// }

// export default function StatCard({ title, value, description }: StatCardProps) {
//   return (
//     <Card>
//       <CardContent className="pt-6">
//         <div className="space-y-2">
//           <p className="text-sm font-medium text-muted-foreground">{title}</p>
//           <p className="text-2xl font-bold">{value}</p>
//           {description && <p className="text-xs text-muted-foreground">{description}</p>}
//         </div>
//       </CardContent>
//     </Card>
//   )
// }






// ─── StatCard.tsx ────────────────────────────────────────────────────────────
// Replace: components/hr/StatCard.tsx

'use client'

interface StatCardProps {
  title: string
  value: number | string
  description?: string
  accent?: string // optional color override for the top bar
}

export default function StatCard({ title, value, description, accent }: StatCardProps) {
  return (
    <div
      className="relative rounded-xl p-5 overflow-hidden interactive glow-card"
      style={{
        background: 'linear-gradient(145deg, oklch(0.19 0.018 258) 0%, oklch(0.16 0.013 262) 100%)',
        border: '1px solid oklch(0.26 0.018 258)',
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
        style={{
          background: accent ?? 'linear-gradient(90deg, oklch(0.55 0.22 264), oklch(0.65 0.18 300))',
        }}
      />

      {/* Subtle glow in corner */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, oklch(0.62 0.19 264 / 0.08), transparent 70%)',
          transform: 'translate(30%, -30%)',
        }}
      />

      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">{title}</p>
      <p className="text-3xl font-bold text-foreground tabular-nums">{value}</p>
      {description && <p className="text-xs text-muted-foreground mt-1.5">{description}</p>}
    </div>
  )
}