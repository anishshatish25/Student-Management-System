import React, { useState } from 'react'
import { ArrowUpDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react'
import { TableSkeleton } from './Skeleton'
import { EmptyState } from './EmptyState'
import { Button } from './Button'
import { Input } from './Input'
import { Select } from './Select'
import { ExportButton } from './ExportButton'

export const EnterpriseTable = ({
  columns = [],
  data = [],
  loading = false,
  totalItems = 0,
  page = 1,
  limit = 10,
  onPageChange,
  onLimitChange,
  onSort,
  onSearch,
  onFilterChange,
  searchPlaceholder = 'Search records...',
  filterOptions = [], // array of { name, label, options: [{value, label}] }
  exportFileName = 'export_data',
  actionsHeader,
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilters, setActiveFilters] = useState({})
  const [sortField, setSortField] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (onSearch) onSearch(searchTerm)
  }

  const handleSearchClear = () => {
    setSearchTerm('')
    if (onSearch) onSearch('')
  }

  const handleSortClick = (key) => {
    const nextOrder = sortField === key && sortOrder === 'asc' ? 'desc' : 'asc'
    setSortField(key)
    setSortOrder(nextOrder)
    if (onSort) onSort(key, nextOrder)
  }

  const handleFilterChange = (filterName, value) => {
    const updated = { ...activeFilters, [filterName]: value }
    setActiveFilters(updated)
    if (onFilterChange) onFilterChange(updated)
  }

  const totalPages = Math.ceil(totalItems / limit) || 1

  return (
    <div className="space-y-4">
      {/* Table Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-slate-800/40 p-4 border border-border dark:border-slate-700/60 rounded-xl">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-sm w-full">
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchPlaceholder}
            icon={Search}
            className="h-9 py-1"
          />
          <Button type="submit" size="sm" className="h-9 px-3">
            Search
          </Button>
          {searchTerm && (
            <Button variant="ghost" size="sm" onClick={handleSearchClear} className="h-9 px-2 text-slate-400">
              Clear
            </Button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {filterOptions.map((filter) => (
            <div key={filter.name} className="w-40">
              <Select
                placeholder={filter.label}
                options={filter.options}
                value={activeFilters[filter.name] || ''}
                onChange={(e) => handleFilterChange(filter.name, e.target.value)}
                className="h-9 py-1 pr-8 text-xs font-medium"
              />
            </div>
          ))}

          {data.length > 0 && (
            <ExportButton 
              data={data} 
              columns={columns} 
              fileName={exportFileName} 
            />
          )}

          {actionsHeader}
        </div>
      </div>

      {/* Main Table Grid */}
      <div className="overflow-x-auto border border-border dark:border-slate-700/60 rounded-xl shadow-card bg-white dark:bg-slate-800">
        <table className="min-w-full divide-y divide-border dark:divide-slate-700/60">
          <thead className="bg-slate-50 dark:bg-slate-800/80">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-6 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ${
                    col.sortable ? 'cursor-pointer select-none hover:text-slate-800 dark:hover:text-slate-200' : ''
                  }`}
                  onClick={() => col.sortable && handleSortClick(col.key)}
                >
                  <div className="flex items-center gap-1.5 justify-start">
                    {col.label}
                    {col.sortable && <ArrowUpDown size={12} className="text-slate-400" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          
          <tbody className="divide-y divide-border dark:divide-slate-700/60 bg-white dark:bg-slate-800">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12">
                  <TableSkeleton cols={columns.length} rows={5} />
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12">
                  <EmptyState 
                    title="No matching records" 
                    description="Try tweaking your search term or filter parameters." 
                  />
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr 
                  key={row.id || idx} 
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10 transition-colors"
                >
                  {columns.map((col) => (
                    <td 
                      key={col.key} 
                      className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 dark:text-slate-350 text-left font-medium"
                    >
                      {typeof col.render === 'function' ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {data.length > 0 && !loading && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-4 py-3 bg-white dark:bg-slate-800/40 border border-border dark:border-slate-700/60 rounded-xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Show</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange && onLimitChange(Number(e.target.value))}
              className="bg-white dark:bg-slate-800 border border-border dark:border-slate-700 rounded px-1.5 py-1 text-xs outline-none focus:border-primary"
            >
              {[10, 25, 50, 100].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <span>entries. Showing {(page - 1) * limit + 1} to {Math.min(page * limit, totalItems)} of {totalItems} total</span>
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-center">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 1}
              onClick={() => onPageChange && onPageChange(page - 1)}
              className="h-8 px-2"
            >
              <ChevronLeft size={14} />
            </Button>
            
            {[...Array(totalPages)].map((_, i) => {
              const p = i + 1
              // Simple slide algorithm for large pages
              if (totalPages > 5 && Math.abs(page - p) > 1 && p !== 1 && p !== totalPages) {
                if (p === 2 || p === totalPages - 1) {
                  return <span key={p} className="px-1 text-slate-400">...</span>
                }
                return null
              }

              return (
                <Button
                  key={p}
                  variant={page === p ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => onPageChange && onPageChange(p)}
                  className={`h-8 w-8 p-0 text-xs ${page === p ? 'shadow-sm' : ''}`}
                >
                  {p}
                </Button>
              )
            })}

            <Button
              variant="secondary"
              size="sm"
              disabled={page === totalPages}
              onClick={() => onPageChange && onPageChange(page + 1)}
              className="h-8 px-2"
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
