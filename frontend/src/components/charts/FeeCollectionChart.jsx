import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useTheme } from '../../context/ThemeContext'

export const FeeCollectionChart = ({ data = [] }) => {
  const { darkMode } = useTheme()

  const chartData = data.length > 0 ? data : [
    { name: 'Jan', collected: 24000, targeted: 25000 },
    { name: 'Feb', collected: 13980, targeted: 18000 },
    { name: 'Mar', collected: 98000, targeted: 95000 },
    { name: 'Apr', collected: 39080, targeted: 40000 },
    { name: 'May', collected: 48000, targeted: 50000 },
    { name: 'Jun', collected: 38000, targeted: 38000 },
  ]

  const gridColor = darkMode ? '#334155' : '#f1f5f9'
  const textColor = darkMode ? '#94a3b8' : '#64748b'

  return (
    <div className="enterprise-card p-6 border-border dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <div className="text-left">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Fee Collection Trends
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monthly target collections compared with actual amounts
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }} 
              formatter={(tick) => `₹${tick / 1000}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                borderColor: darkMode ? '#334155' : '#e5e7eb',
                borderRadius: '8px',
                color: darkMode ? '#f1f5f9' : '#0f172a',
                fontSize: '12px',
                fontWeight: 'bold',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
              formatter={(value) => [`₹${value.toLocaleString()}`, '']}
            />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', fontWeight: 600, color: textColor }}
            />
            <Line 
              type="monotone" 
              dataKey="collected" 
              name="Actual Collected"
              stroke="#10b981" 
              strokeWidth={3} 
              activeDot={{ r: 6 }} 
              dot={false}
            />
            <Line 
              type="monotone" 
              dataKey="targeted" 
              name="Target Allocation"
              stroke="#2563eb" 
              strokeWidth={2.5} 
              strokeDasharray="4 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
export default FeeCollectionChart
