import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GraduationCap, ShieldCheck } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLogin = (role) => {
    login(role)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 flex items-center justify-center p-4 pt-safe pb-safe relative overflow-hidden">
      {/* Decorative background shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-700/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-xl mb-4">
            <GraduationCap className="w-10 h-10 text-primary-800" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Si Pojik
          </h1>
          <p className="text-primary-200 mt-2 text-sm">
            Sistem Portal Akademik &mdash; Pelayanan Online Terintegrasi
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-lg font-semibold text-gray-800 text-center mb-6">
            Pilih Akses Simulasi
          </h2>

          <div className="space-y-4">
            {/* Login Mahasiswa */}
            <button
              onClick={() => handleLogin('mahasiswa')}
              className="w-full group flex items-center gap-4 p-4 rounded-xl border-2 border-gray-200 hover:border-primary-500 hover:bg-primary-50 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-primary-100 text-primary-700 rounded-xl flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-colors">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-800 group-hover:text-primary-800">
                  Mahasiswa / Pengguna
                </div>
                <div className="text-sm text-gray-500">
                  Akses sebagai Faris Aimstar &mdash; 202469040051
                </div>
              </div>
            </button>

            {/* Login Admin */}
            <button
              onClick={() => handleLogin('admin')}
              className="w-full group flex items-center gap-4 p-4 rounded-xl border-2 border-gray-200 hover:border-primary-500 hover:bg-primary-50 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-colors">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-gray-800 group-hover:text-primary-800">
                  Admin / Petugas
                </div>
                <div className="text-sm text-gray-500">
                  Akses sebagai Bu Siti Rahayu &mdash; Staf Akademik
                </div>
              </div>
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">
              Versi Demo &mdash; Data yang ditampilkan adalah data simulasi
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-primary-300/60 text-xs mt-6">
          &copy; 2026 Si Pojik &bull; Portal Akademik Kampus
        </p>
      </div>
    </div>
  )
}
