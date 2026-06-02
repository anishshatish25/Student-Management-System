import React from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useTheme } from '../../context/ThemeContext'

export const AttendanceChart = ({ data = [] }) => {
  const { darkMode } = useTheme()

  // Default fallback data if empty
  const chartData = data.length > 0 ? data : [
    { name: 'Jan', percentage: 78 },
    { name: 'Feb', percentage: 82 },
    { name: 'Mar', percentage: 85 },
    { name: 'Apr', percentage: 81 },
    { name: 'May', percentage: 89 },
    { name: 'Jun', percentage: 87 },
  ]

  const gridColor = darkMode ? '#334155' : '#f1f5f9'
  const textColor = darkMode ? '#94a3b8' : '#64748b'

  return (
    <div className="enterprise-card p-6 border-border dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <div className="text-left">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Attendance Performance Trend
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Average monthly student presence percentage
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }} 
            />
            <YAxis 
              domain={[60, 100]} 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }} 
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
              formatter={(value) => [`${value}%`, 'Attendance']}
            />
            <Area 
              type="monotone" 
              dataKey="percentage" 
              stroke="#2563eb" 
              strokeWidth={2.5} 
              fillOpacity={1} 
              fill="url(#colorAttendance)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
