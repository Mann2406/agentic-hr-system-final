// 'use client'

// import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { AgentEfficiencyPoint } from '@/lib/types'

// interface AgentEfficiencyChartProps {
//   data: AgentEfficiencyPoint[]
// }

// export default function AgentEfficiencyChart({ data }: AgentEfficiencyChartProps) {
//   return (
//     <Card>
//       <CardHeader>
//         <CardTitle>Agent Efficiency</CardTitle>
//         <CardDescription>Average processing time by stage</CardDescription>
//       </CardHeader>
//       <CardContent>
//         <ResponsiveContainer width="100%" height={300}>
//           <BarChart data={data} layout="vertical">
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis type="number" />
//             <YAxis type="category" dataKey="stage" width={100} />
//             <Tooltip />
//             <Legend />
//             <Bar dataKey="avg_minutes" fill="hsl(var(--chart-2))" name="Avg Minutes" />
//           </BarChart>
//         </ResponsiveContainer>
//       </CardContent>
//     </Card>
//   )
// }







'use client'

// Replace: components/hr/AgentEfficiencyChart.tsx

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts'
import { AgentEfficiencyPoint } from '@/lib/types'

interface AgentEfficiencyChartProps {
  data: AgentEfficiencyPoint[]
}

// Each stage gets a distinct accent color
const stageColors: Record<string, string> = {
  Screening:   'oklch(0.62 0.19 264)',   // indigo
  Scheduling:  'oklch(0.65 0.18 300)',   // purple
  Offer:       'oklch(0.72 0.17 48)',    // orange
  Compliance:  'oklch(0.68 0.18 155)',   // emerald
}

const fallbackColor = 'oklch(0.50 0.10 264)'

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
        <p style={{ color: stageColors[label] ?? fallbackColor }}>
          {payload[0].value} min avg
        </p>
      </div>
    )
  }
  return null
}

// Custom Y-axis tick with colored dot
const CustomYTick = ({ x, y, payload }: any) => {
  const color = stageColors[payload.value] ?? fallbackColor
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cx="-8" cy="0" r="3" fill={color} opacity={0.9} />
      <text
        x="-16"
        y={0}
        dy={4}
        textAnchor="end"
        fill="oklch(0.55 0.01 255)"
        fontSize={11}
        fontFamily="DM Sans, sans-serif"
      >
        {payload.value}
      </text>
    </g>
  )
}

export default function AgentEfficiencyChart({ data }: AgentEfficiencyChartProps) {
  return (
    <div
      className="rounded-xl p-5 glow-card"
      style={{
        background: 'linear-gradient(145deg, oklch(0.19 0.018 258) 0%, oklch(0.16 0.013 262) 100%)',
        border: '1px solid oklch(0.26 0.018 258)',
      }}
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-foreground">Agent Efficiency</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Average processing time per pipeline stage</p>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart
          data={data}
          layout="vertical"
          barSize={20}
          margin={{ top: 4, right: 16, left: 80, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="oklch(0.24 0.016 258)"
            horizontal={false}
          />
          <XAxis
            type="number"
            tick={{ fill: 'oklch(0.55 0.01 255)', fontSize: 11, fontFamily: 'DM Sans' }}
            axisLine={false}
            tickLine={false}
            unit=" min"
          />
          <YAxis
            type="category"
            dataKey="stage"
            width={80}
            tick={<CustomYTick />}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: 'oklch(0.62 0.19 264 / 0.06)', radius: 4 }}
          />
          <Bar dataKey="avg_minutes" radius={[0, 4, 4, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={stageColors[entry.stage] ?? fallbackColor}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}