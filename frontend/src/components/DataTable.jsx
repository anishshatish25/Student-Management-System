import React from 'react'
import { EnterpriseTable } from './ui/EnterpriseTable'

export const DataTable = ({ columns, data, onEdit, onDelete, loading = false }) => {
  // Map actions column dynamically to match new EnterpriseTable layout
  const tableColumns = [...columns]

  if (onEdit || onDelete) {
    tableColumns.push({
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {onEdit && (
            <button onClick={() => onEdit(row)} className="text-primary hover:text-primary-700">
              Edit
            </button>
          )}
          {onDelete && (
            <button onClick={() => onDelete(row)} className="text-red-650 hover:text-red-800">
              Delete
            </button>
          )}
        </div>
      )
    })
  }

  return (
    <EnterpriseTable
      columns={tableColumns}
      data={data}
      loading={loading}
      totalItems={data.length}
      page={1}
      limit={10}
    />
  )
}