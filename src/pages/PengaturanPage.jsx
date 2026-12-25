import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { loadPreferences, savePreferences } from '../data/storage'
import { getMapUrl } from '../utils/geo'
import WorkLocationSettings from '../components/WorkLocationSettings'
import {
  User,
  Shield,
  Bell,
  MapPin,
  Camera,
  Trash2,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Smartphone,
  Laptop,
} from 'lucide-react'

const TABS = [
  { id: 'profil', label: 'Profil Saya', icon: User },
  { id: 'keamanan', label: 'Keamanan Akun', icon: Shield },
  { id: 'notifikasi', label: 'Notifikasi', icon: Bell },
  { id: 'lokasi', label: 'Lokasi Absensi GPS', icon: MapPin },
]

export default function PengaturanPage() {
  const { user, updateProfile, workLocation } = useAuth()
  const isAdmin = user?.role === 'admin'
  const fileInputRef = useRef(null)

  const [activeTab, setActiveTab] = useState('profil')
  const [toast, setToast] = useState(null)

  // State Form Profil
  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    telepon: user?.telepon || '',
    alamat: user?.alamat || '',
    bio: user?.bio || '',
    avatar: user?.avatar || null,
  }))

  // State Keamanan
  const [pwForm, setPwForm] = useState({
    current: '',
    next: '',
    confirm: '',
  })
  const [showPw, setShowPw] = useState(false)

  // State Preferensi
  const [prefs, setPrefs] = useState(() => loadPreferences(user?.role))

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(id)
  }, [toast])

  // Upload Foto Profil (FileReader Data URL)
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setToast({
        type: 'warning',
        msg: 'Ukuran foto maksimal 2 MB.',
      })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setProfileForm((prev) => ({ ...prev, avatar: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    if (!profileForm.name.trim()) {
      setToast({ type: 'warning', msg: 'Nama lengkap tidak boleh kosong.' })
      return
    }
    updateProfile({
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      telepon: profileForm.telepon.trim(),
      alamat: profileForm.alamat.trim(),
      bio: profileForm.bio.trim(),
      avatar: profileForm.avatar,
    })
    setToast({
      type: 'success',
      msg: 'Profil Anda berhasil diperbarui.',
    })
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    if (!pwForm.current) {
      setToast({ type: 'warning', msg: 'Masukkan password saat ini.' })
      return
    }
    if (pwForm.next.length < 8) {
      setToast({
        type: 'warning',
        msg: 'Password baru minimal terdiri dari 8 karakter.',
      })
      return
    }
    if (pwForm.next !== pwForm.confirm) {
      setToast({
        type: 'warning',
        msg: 'Konfirmasi password baru tidak cocok.',
      })
      return
    }
    setPwForm({ current: '', next: '', confirm: '' })
    setToast({
      type: 'success',
      msg: 'Password berhasil diperbarui (simulasi demo).',
    })
  }

  const togglePref = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] }
    setPrefs(updated)
    savePreferences(user?.role, updated)
    setToast({
      type: 'success',
      msg: 'Preferensi berhasil disimpan.',
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Pengaturan Profil &amp; Akun
        </h1>
        <p className="text-gray-500 mt-1">
          Kelola data diri, keamanan akun, preferensi notifikasi, dan titik
          lokasi absensi.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium border shadow-sm ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Tabs + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tab Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-primary-50 text-primary-800 border border-primary-200/70'
                      : 'text-gray-600 hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Panel Content */}
        <div className="lg:col-span-3">
          {/* Tab: Profil */}
          {activeTab === 'profil' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-xl border border-gray-200 p-6 space-y-6"
            >
              <div>
                <h2 className="text-base font-semibold text-gray-800">
                  Informasi Profil
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Perubahan nama dan foto profil langsung diperbarui pada header
                  dan sidebar.
                </p>
              </div>

              {/* Avatar Picker */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-gray-100">
                <div className="w-20 h-20 rounded-2xl bg-primary-700 text-white flex items-center justify-center text-2xl font-bold uppercase overflow-hidden flex-shrink-0 shadow-sm">
                  {profileForm.avatar ? (
                    <img
                      src={profileForm.avatar}
                      alt={profileForm.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    profileForm.name?.charAt(0) || '?'
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-50 text-primary-800 border border-primary-200 text-xs font-semibold hover:bg-primary-100 transition cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Ganti Foto
                    </button>
                    {profileForm.avatar && (
                      <button
                        type="button"
                        onClick={() =>
                          setProfileForm((p) => ({ ...p, avatar: null }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400">
                    Format JPG, PNG, atau WebP. Maksimal 2 MB.
                  </p>
                </div>
              </div>

              {/* Readonly Akademik Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 rounded-xl p-4">
                <div>
                  <span className="text-xs text-gray-400 block">
                    {isAdmin ? 'NIP' : 'NIM'}
                  </span>
                  <span className="text-sm font-mono font-semibold text-gray-800">
                    {isAdmin ? user?.nip : user?.nim}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-400 block">
                    {isAdmin ? 'Jabatan / Unit' : 'Program Studi / Semester'}
                  </span>
                  <span className="text-sm font-medium text-gray-800">
                    {isAdmin
                      ? `${user?.jabatan} — ${user?.unit || 'Akademik'}`
                      : `${user?.jurusan} — ${user?.semester || '-'}`}
                  </span>
                </div>
              </div>

              {/* Editable Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-gray-600">
                    Nama Lengkap *
                  </span>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-gray-600">
                    Email Kampus
                  </span>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, email: e.target.value })
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-gray-600">
                    No. Telepon / WhatsApp
                  </span>
                  <input
                    type="text"
                    value={profileForm.telepon}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        telepon: e.target.value,
                      })
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-gray-600">
                    Alamat
                  </span>
                  <input
                    type="text"
                    value={profileForm.alamat}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, alamat: e.target.value })
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </label>

                <label className="block md:col-span-2">
                  <span className="text-xs font-medium text-gray-600">
                    Biodata Singkat
                  </span>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, bio: e.target.value })
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </label>
              </div>

              <div className="flex justify-end pt-3 border-t border-gray-100">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition shadow-sm cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Simpan Perubahan
                </button>
              </div>
            </form>
          )}

          {/* Tab: Keamanan */}
          {activeTab === 'keamanan' && (
            <div className="space-y-6">
              <form
                onSubmit={handleChangePassword}
                className="bg-white rounded-xl border border-gray-200 p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-gray-800">
                      Ubah Password
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Gunakan minimal 8 karakter kombinasi huruf dan angka.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-primary-700 cursor-pointer"
                  >
                    {showPw ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    {showPw ? 'Sembunyikan' : 'Tampilkan'}
                  </button>
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-gray-600">
                    Password Saat Ini
                  </span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={pwForm.current}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, current: e.target.value })
                    }
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-medium text-gray-600">
                      Password Baru
                    </span>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={pwForm.next}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, next: e.target.value })
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-gray-600">
                      Konfirmasi Password Baru
                    </span>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={pwForm.confirm}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, confirm: e.target.value })
                      }
                      className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                    />
                  </label>
                </div>

                <div className="flex justify-end pt-2 border-t border-gray-100">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition shadow-sm cursor-pointer"
                  >
                    Perbarui Password
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <ToggleRow
                  title="Verifikasi Dua Langkah (2FA)"
                  description="Tambahkan lapisan keamanan ekstra saat login ke portal Si Pojik (simulasi)."
                  checked={prefs.twoFactor}
                  onToggle={() => togglePref('twoFactor')}
                />

                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">
                    Sesi Aktif
                  </h3>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="flex items-center gap-3">
                        <Laptop className="w-5 h-5 text-primary-700" />
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            Perangkat Saat Ini (Browser Desktop)
                          </p>
                          <p className="text-xs text-gray-500">
                            Aktif sekarang &bull; Mode Demo Lokal
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                        Aktif
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100">
                      <div className="flex items-center gap-3">
                        <Smartphone className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Aplikasi Mobile Si Pojik
                          </p>
                          <p className="text-xs text-gray-400">
                            Terakhir aktif: 2 hari lalu (simulasi)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Notifikasi */}
          {activeTab === 'notifikasi' && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 divide-y divide-gray-100">
              <div className="pb-4">
                <h2 className="text-base font-semibold text-gray-800">
                  Preferensi Notifikasi
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Atur jenis pemberitahuan yang ingin Anda terima.
                </p>
              </div>
              <div className="py-4">
                <ToggleRow
                  title="Pembaruan Status Surat"
                  description="Terima notifikasi saat surat mulai diproses, selesai, atau memerlukan revisi."
                  checked={prefs.emailSurat}
                  onToggle={() => togglePref('emailSurat')}
                />
              </div>
              <div className="py-4">
                <ToggleRow
                  title="Pengingat Absensi Harian"
                  description="Pengingat sebelum batas jam masuk (08:15) dan waktu absen pulang."
                  checked={prefs.pengingatAbsensi}
                  onToggle={() => togglePref('pengingatAbsensi')}
                />
              </div>
              <div className="pt-4">
                <ToggleRow
                  title="Pengumuman Akademik Kampus"
                  description="Informasi jadwal penting, layanan loket, dan pemeliharaan sistem."
                  checked={prefs.pengumumanKampus}
                  onToggle={() => togglePref('pengumumanKampus')}
                />
              </div>
            </div>
          )}

          {/* Tab: Lokasi Absensi GPS */}
          {activeTab === 'lokasi' && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-gray-800">
                  Lokasi Kerja &amp; Radius Absensi GPS
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isAdmin
                    ? 'Atur koordinat pusat lokasi kerja dan jarak maksimal yang diizinkan untuk absensi.'
                    : 'Informasi titik koordinat dan batas radius maksimal yang ditetapkan admin.'}
                </p>
              </div>

              {isAdmin ? (
                <WorkLocationSettings
                  onSaved={() =>
                    setToast({
                      type: 'success',
                      msg: 'Pengaturan titik GPS absensi berhasil disimpan.',
                    })
                  }
                />
              ) : (
                <div className="bg-primary-50/70 border border-primary-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-primary-900">
                        {workLocation.name}
                      </p>
                      <p className="text-xs text-primary-800/80 mt-0.5">
                        {workLocation.address}
                      </p>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-primary-200 text-xs font-bold text-primary-800">
                      Maks. {workLocation.radiusMeters} m
                    </span>
                  </div>
                  <div className="text-xs text-gray-700 font-mono bg-white rounded-lg p-3 border border-primary-100">
                    Koordinat Pusat: {workLocation.lat.toFixed(6)},{' '}
                    {workLocation.lng.toFixed(6)}
                  </div>
                  <a
                    href={getMapUrl(workLocation.lat, workLocation.lng)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-800 hover:underline"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Buka Lokasi di OpenStreetMap
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <p className="text-[11px] text-gray-500">
                    * Hanya Admin/Petugas yang dapat mengubah titik koordinat
                    dan batas radius absensi.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ToggleRow({ title, description, checked, onToggle }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-gray-800">{title}</p>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-primary-700' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}
