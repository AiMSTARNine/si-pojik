import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  UserCircle2,
} from 'lucide-react'

const tabs = [
  {
    label: 'Beranda',
    to: '/dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Absensi',
    to: '/dashboard/absensi',
    icon: CalendarCheck,
  },
  {
    label: 'Surat',
    to: '/dashboard/surat',
    icon: FileText,
  },
  {
    label: 'Akun',
    to: '/dashboard/pengaturan',
    icon: UserCircle2,
  },
]

export default function BottomNav() {
  return (
    <nav
      aria-label="Navigasi Utama Mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-safe"
    >
      <div className="grid grid-cols-4 h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className="flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex items-center justify-center w-12 h-7 rounded-full transition-all duration-200 ${
                      isActive
                        ? 'bg-primary-900 text-white shadow-sm'
                        : 'text-gray-400'
                    }`}
                  >
                    <Icon
                      className="w-[18px] h-[18px]"
                      strokeWidth={isActive ? 2.3 : 1.9}
                    />
                  </span>
                  <span
                    className={`text-[11px] leading-tight transition-colors ${
                      isActive
                        ? 'font-bold text-primary-900'
                        : 'font-medium text-gray-500'
                    }`}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
