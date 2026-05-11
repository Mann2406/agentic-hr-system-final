// 'use client'

// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { HiringVelocityPoint } from '@/lib/types'

// interface HiringVelocityChartProps {
//   data: HiringVelocityPoint[]
// }

// export default function HiringVelocityChart({ data }: HiringVelocityChartProps) {
//   return (
//     <Card>
//       <CardHeader>
//         <CardTitle>Hiring Velocity</CardTitle>
//         <CardDescription>Applications processed per day</CardDescription>
//       </CardHeader>
//       <CardContent>
//         <ResponsiveContainer width="100%" height={300}>
//           <BarChart data={data}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="day" />
//             <YAxis />
//             <Tooltip />
//             <Legend />
//             <Bar dataKey="count" fill="hsl(var(--primary))" name="Applications" />
//           </BarChart>
//         </ResponsiveContainer>
//       </CardContent>
//     </Card>
//   )
// }







'use client'

// Replace: components/hr/HiringVelocityChart.tsx
// FIX: was using hsl(var(--primary)) which doesn't work with oklch CSS variables

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { HiringVelocityPoint } from '@/lib/types'

interface HiringVelocityChartProps {
  data: HiringVelocityPoint[]
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-lg text-sm"
        style={{
          background: 'oklch(0.22 0.018 258)',
          border: '1px solid oklch(0.30 0.020 258)',
          color: 'oklch(0.92 0.008 250)',
          boxShadow: '0 8px 24px -8px oklch(0.08 0.01 260 / 0.8)',
        }}
      >
        <p className="font-semibold">{label}</p>
        <p style={{ color: 'oklch(0.72 0.16 264)' }}>
          {payload[0].value} applications
        </p>
      </div>
    )
  }
  return null
}

export default function HiringVelocityChart({ data }: HiringVelocityChartProps) {
  const maxVal = Math.max(...data.map(d => d.count), 1)

  return (
    <div
      className="rounded-xl p-5 glow-card"
      style={{
        background: 'linear-gradient(145deg, oklch(0.19 0.018 258) 0%, oklch(0.16 0.013 262) 100%)',
        border: '1px solid oklch(0.26 0.018 258)',
      }}
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-foreground">Hiring Velocity</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Applications received per day</p>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} barSize={28} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="oklch(0.24 0.016 258)"
            vertical={false}
          />
          <XAxis
            dataKey="day"
            tick={{ fill: 'oklch(0.55 0.01 255)', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: 'oklch(0.55 0.01 255)', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'oklch(0.62 0.19 264 / 0.06)', radius: 6 }} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={
                  entry.count === maxVal
                    ? 'oklch(0.62 0.19 264)'   // highlight peak day
                    : 'oklch(0.38 0.10 264)'   // ← FIXED: was using hsl() which broke on oklch variables
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}