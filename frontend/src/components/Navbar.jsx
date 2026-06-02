import React, { useContext } from 'react'
import { Bell, User, ChevronDown } from 'lucide-react'
import { AuthContext } from '../context/AuthContext'

export const Navbar = ({ breadcrumb = [] }) => {
  const { user } = useContext(AuthContext)
  const [dropdownOpen, setDropdownOpen] = React.useState(false)

  return (
    <div className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 ml-64 sticky top-0 z-40">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">EduManage Pro</h1>
        {breadcrumb.length > 0 && (
          <p className="text-sm text-gray-600">{breadcrumb.join(' / ')}</p>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button className="relative hover:bg-gray-100 p-2 rounded-full">
          <Bell size={20} className="text-gray-600" />
          <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">5</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-full"
          >
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <ChevronDown size={18} className="text-gray-600" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
              <div className="px-4 py-2 border-b">
                <p className="font-semibold text-sm">{user?.username}</p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <button className="w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600">
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
