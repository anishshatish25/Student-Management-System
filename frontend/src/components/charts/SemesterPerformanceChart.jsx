import React from 'react'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { useTheme } from '../../context/ThemeContext'

export const SemesterPerformanceChart = ({ data = [] }) => {
  const { darkMode } = useTheme()

  const chartData = data.length > 0 ? data : [
    { subject: 'Mathematics', GPA: 8.2, fullMark: 10 },
    { subject: 'Programming', GPA: 9.1, fullMark: 10 },
    { subject: 'Electronics', GPA: 7.4, fullMark: 10 },
    { subject: 'Physics', GPA: 8.0, fullMark: 10 },
    { subject: 'Mechanics', GPA: 6.8, fullMark: 10 },
    { subject: 'English', GPA: 8.5, fullMark: 10 },
  ]

  const gridColor = darkMode ? '#334155' : '#e2e8f0'
  const textColor = darkMode ? '#94a3b8' : '#64748b'

  return (
    <div className="enterprise-card p-6 border-border dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <div className="text-left">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Average Subject Performance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            GPA analytics across elective segments
          </p>
        </div>
      </div>

      <div className="h-72 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
            <PolarGrid stroke={gridColor} />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: textColor, fontSize: 10, fontWeight: 500 }} 
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 10]} 
              tick={{ fill: textColor, fontSize: 9 }}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? '#1e293b' : '#ffffff',
                borderColor: darkMode ? '#334155' : '#e5e7eb',
                borderRadius: '8px',
                color: darkMode ? '#f1f5f9' : '#0f172a',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
              }}
              formatter={(value) => [value, 'Average GPA']}
            />
            <Radar 
              name="Student Avg" 
              dataKey="GPA" 
              stroke="#2563eb" 
              fill="#2563eb" 
              fillOpacity={0.15} 
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
