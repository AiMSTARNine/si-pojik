import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loadAbsensiRecords, loadSuratRecords } from '../data/storage'
import StatCard from '../components/StatCard'
import {
  CalendarCheck,
  FileText,
  CheckCircle,
  Clock,
  MapPin,
  UserCircle2,
  ArrowRight,
} from 'lucide-react'

export default function BerandaPage() {
  const { user, workLocation } = useAuth()
  const isAdmin = user?.role === 'admin'

  const allAbsensi = loadAbsensiRecords()
  const allSurat = loadSuratRecords()

  const userSurat = isAdmin
    ? allSurat
    : allSurat.filter((s) => s.nim === user?.nim)
  const suratDiproses = userSurat.filter(
    (s) => s.status === 'Menunggu' || s.status === 'Diproses',
  ).length
  const suratSelesai = userSurat.filter((s) => s.status === 'Selesai').length

  const totalAbsensi = isAdmin
    ? allAbsensi.length
    : allAbsensi.filter((a) => a.nim === user?.nim).length

  const stats = isAdmin
    ? [
        {
          title: 'Total Kehadiran',
          value: String(totalAbsensi),
          subtitle: 'Record seluruh pengguna tersimpan',
          icon: CalendarCheck,
          color: 'emerald',
        },
        {
          title: 'Surat Diproses',
          value: String(suratDiproses),
          subtitle: 'Menunggu verifikasi & tanda tangan',
          icon: Clock,
          color: 'amber',
        },
        {
          title: 'Surat Selesai',
          value: String(suratSelesai),
          subtitle: 'Telah diterbitkan & siap diambil',
          icon: CheckCircle,
          color: 'blue',
        },
      ]
    : [
        {
          title: 'Total Kehadiran',
          value: String(totalAbsensi),
          subtitle: `Presensi GPS radius maks. ${workLocation.radiusMeters} m`,
          icon: CalendarCheck,
          color: 'emerald',
        },
        {
          title: 'Surat Diproses',
          value: String(suratDiproses),
          subtitle: 'Menunggu verifikasi petugas',
          icon: Clock,
          color: 'amber',
        },
        {
          title: 'Surat Selesai',
          value: String(suratSelesai),
          subtitle: 'Siap diunduh atau diambil di loket',
          icon: CheckCircle,
          color: 'blue',
        },
      ]

  const quickActions = [
    {
      title: isAdmin ? 'Rekap Absensi' : 'Absensi GPS',
      desc: isAdmin ? 'Pantau & export CSV' : `Radius maks. ${workLocation.radiusMeters} m`,
      to: '/dashboard/absensi',
      icon: isAdmin ? CalendarCheck : MapPin,
      tone: 'bg-primary-900 text-white',
      iconBg: 'bg-white/15 text-white',
    },
    {
      title: 'Surat Menyurat',
      desc: isAdmin ? 'Verifikasi pengajuan' : 'Ajukan surat baru',
      to: '/dashboard/surat',
      icon: FileText,
      tone: 'bg-white text-gray-800 border border-gray-200',
      iconBg: 'bg-primary-50 text-primary-700',
    },
    {
      title: 'Profil & Akun',
      desc: 'Foto, password & GPS',
      to: '/dashboard/pengaturan',
      icon: UserCircle2,
      tone: 'bg-white text-gray-800 border border-gray-200',
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Greeting Banner (native mobile card style) */}
      <div className="rounded-2xl bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 p-5 md:p-6 text-white shadow-md">
        <p className="text-primary-200 text-xs font-medium uppercase tracking-wider">
          Portal Akademik Si Pojik
        </p>
        <h1 className="text-xl md:text-2xl font-bold mt-1 leading-snug">
          Selamat Datang, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-primary-100/90 mt-1 text-sm">
          {isAdmin
            ? 'Berikut ringkasan aktivitas presensi & surat menyurat hari ini.'
            : 'Kelola presensi GPS dan pengajuan surat langsung dari perangkat Anda.'}
        </p>
      </div>

      {/* Quick Actions (thumb-friendly tiles) */}
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Aksi Cepat
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className={`rounded-2xl p-4 flex items-center justify-between gap-3 active:scale-[0.98] transition shadow-xs hover:shadow-md ${action.tone}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${action.iconBg}`}
                >
                  <action.icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{action.title}</p>
                  <p
                    className={`text-xs truncate ${
                      action.tone.includes('text-white')
                        ? 'text-primary-100'
                        : 'text-gray-500'
                    }`}
                  >
                    {action.desc}
                  </p>
                </div>
              </div>
              <ArrowRight
                className={`w-4 h-4 flex-shrink-0 ${
                  action.tone.includes('text-white')
                    ? 'text-primary-200'
                    : 'text-gray-400'
                }`}
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 md:p-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4">
          Aktivitas Terbaru
        </h3>
        <div className="space-y-2.5">
          {[
            {
              text: 'Surat Keterangan Aktif telah diverifikasi',
              time: '2 jam lalu',
              icon: FileText,
            },
            {
              text: 'Layanan absensi GPS aktif (radius maks. 40 m)',
              time: 'Hari ini',
              icon: MapPin,
            },
            {
              text: 'Surat Izin Tidak Hadir selesai diproses',
              time: 'Kemarin',
              icon: CheckCircle,
            },
          ].map((activity, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="mt-0.5 p-2 bg-primary-50 rounded-xl text-primary-700 flex-shrink-0">
                <activity.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-gray-700">{activity.text}</p>
                <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
