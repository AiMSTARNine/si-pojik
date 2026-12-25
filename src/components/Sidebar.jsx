import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  Settings,
  GraduationCap,
  X,
} from 'lucide-react'

const navItems = [
  {
    label: 'Beranda',
    to: '/dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Layanan Absensi',
    to: '/dashboard/absensi',
    icon: CalendarCheck,
  },
  {
    label: 'Surat Menyurat',
    to: '/dashboard/surat',
    icon: FileText,
  },
  {
    label: 'Pengaturan',
    to: '/dashboard/pengaturan',
    icon: Settings,
  },
]

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth()

  return (
    <aside
      className={`
        fixed top-0 left-0 z-40 h-dvh w-64
        bg-primary-900 text-white
        flex flex-col pt-safe pb-safe
        transition-transform duration-300 ease-in-out
        ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}
        lg:translate-x-0 lg:shadow-none
      `}
    >
      {/* Logo area */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-primary-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-primary-800" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Si Pojik</h1>
            <p className="text-[10px] text-primary-300 leading-tight">
              Portal Akademik
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded hover:bg-primary-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User info */}
      <div className="px-5 py-4 border-b border-primary-800/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-700 rounded-full flex items-center justify-center text-sm font-bold uppercase overflow-hidden flex-shrink-0">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.charAt(0) || '?'
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-primary-300 truncate">
              {user?.role === 'mahasiswa'
                ? user.jurusan
                : user?.jabatan}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-primary-200 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer badge */}
      <div className="px-5 py-3 border-t border-primary-800/60">
        <span className="inline-block text-[10px] bg-primary-800 text-primary-300 px-2 py-0.5 rounded-full">
          v0.1.0 &mdash; Demo
        </span>
      </div>
    </aside>
  )
}
