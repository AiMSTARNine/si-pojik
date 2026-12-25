import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Menu, LogOut, Bell, GraduationCap } from 'lucide-react'

const ROUTE_TITLES = {
  '/dashboard': 'Beranda',
  '/dashboard/absensi': 'Layanan Absensi',
  '/dashboard/surat': 'Surat Menyurat',
  '/dashboard/pengaturan': 'Pengaturan Akun',
}

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Dashboard'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 pt-safe bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs">
      <div className="h-14 lg:h-16 flex items-center justify-between px-3.5 md:px-6">
        {/* Left: menu / mobile app mark + page title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onMenuClick}
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2 -ml-1 rounded-xl text-gray-600 hover:bg-gray-100 active:scale-95 transition cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="lg:hidden w-8 h-8 rounded-lg bg-primary-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
            <GraduationCap className="w-4 h-4" />
          </div>

          <h2 className="text-base lg:text-lg font-bold text-gray-800 truncate">
            {pageTitle}
          </h2>
        </div>

        {/* Right: notifications + user menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <button
            aria-label="Notifikasi"
            className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 active:scale-95 transition cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-1 pl-2 sm:pl-3 border-l border-gray-200">
            <Link
              to="/dashboard/pengaturan"
              className="flex items-center gap-2 rounded-xl px-1 py-1 hover:bg-gray-50 active:scale-95 transition"
              title="Pengaturan Profil & Akun"
            >
              <div className="w-8 h-8 bg-primary-700 text-white rounded-full flex items-center justify-center text-xs font-bold uppercase overflow-hidden ring-2 ring-primary-100">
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
              <div className="hidden md:block text-right">
                <p className="text-sm font-semibold text-gray-700 leading-tight">
                  {user?.name}
                </p>
                <p className="text-[11px] text-gray-400 leading-tight capitalize">
                  {user?.role}
                </p>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              title="Logout"
              aria-label="Keluar"
              className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 active:scale-95 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
