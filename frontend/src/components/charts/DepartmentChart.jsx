import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useTheme } from '../../context/ThemeContext'

export const DepartmentChart = ({ data = [] }) => {
  const { darkMode } = useTheme()

  const chartData = data.length > 0 ? data : [
    { department: 'Computer Science', students: 184 },
    { department: 'Electrical', students: 120 },
    { department: 'Mechanical', students: 95 },
    { department: 'Civil', students: 78 },
    { department: 'Electronics', students: 142 },
  ]

  const gridColor = darkMode ? '#334155' : '#f1f5f9'
  const textColor = darkMode ? '#94a3b8' : '#64748b'

  return (
    <div className="enterprise-card p-6 border-border dark:border-slate-800">
      <div className="flex justify-between items-center mb-6">
        <div className="text-left">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Student Distribution by Department
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Total active headcount comparison across fields
          </p>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
            <XAxis 
              type="number" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }} 
            />
            <YAxis 
              dataKey="department" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: textColor, fontSize: 11, fontWeight: 500 }} 
              width={100}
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
              formatter={(value) => [value, 'Students']}
            />
            <Bar 
              dataKey="students" 
              fill="#2563eb" 
              radius={[0, 4, 4, 0]} 
              barSize={15}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
