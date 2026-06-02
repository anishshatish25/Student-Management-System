import React, { useState } from 'react'
import { Download, FileSpreadsheet, FileText } from 'lucide-react'
import { Button } from './Button'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

export const ExportButton = ({ 
  data = [], 
  columns = [], 
  fileName = 'export_data',
  sheetName = 'Sheet1'
}) => {
  const [open, setOpen] = useState(false)

  const handleExportExcel = () => {
    const exportColumns = columns.filter(col => col.key !== 'actions')
    const exportData = data.map((row) => {
      const formattedRow = {}
      exportColumns.forEach((col) => {
        formattedRow[col.label] = row[col.key] !== undefined && row[col.key] !== null ? String(row[col.key]) : ''
      })
      return formattedRow
    })

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
    XLSX.writeFile(workbook, `${fileName}.xlsx`)
    setOpen(false)
  }

  const handleExportPDF = () => {
    const doc = new jsPDF()
    const exportColumns = columns.filter(col => col.key !== 'actions')
    const headers = exportColumns.map(c => c.label)
    
    const body = data.map((row) => 
      exportColumns.map(col => 
        row[col.key] !== undefined && row[col.key] !== null ? String(row[col.key]) : ''
      )
    )

    doc.setFontSize(14)
    doc.text(fileName.toUpperCase().replace(/_/g, ' '), 14, 15)
    
    autoTable(doc, {
      startY: 20,
      head: [headers],
      body: body,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }, // primary theme color
      styles: { fontSize: 9 }
    })

    doc.save(`${fileName}.pdf`)
    setOpen(false)
  }

  return (
    <div className="relative inline-block text-left">
      <Button 
        variant="secondary" 
        size="sm" 
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5"
      >
        <Download size={14} />
        Export
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 border border-border dark:border-slate-700 rounded-lg shadow-dropdown py-1 z-50 animate-fade-in">
            <button
              onClick={handleExportExcel}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left font-medium"
            >
              <FileSpreadsheet size={14} className="text-emerald-600" />
              Export Excel
            </button>
            <button
              onClick={handleExportPDF}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left font-medium"
            >
              <FileText size={14} className="text-red-500" />
              Export PDF
            </button>
          </div>
        </>
      )}
    </div>
  )
}
