import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  calculateDistanceMeters,
  formatDistance,
  formatLocalDateKey,
  offsetCoordinate,
  getMapUrl,
  requestCurrentPosition,
} from '../utils/geo'
import { loadAbsensiRecords, saveAbsensiRecords } from '../data/storage'
import {
  Clock,
  LogIn,
  LogOut,
  FileText,
  CheckCircle,
  AlertTriangle,
  Info,
  MapPin,
  Navigation,
  Loader2,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react'

const formatDate = (d) =>
  d.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

const formatTime = (d) =>
  d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

const BATAS_TERLAMBAT = '08:15'

export default function AbsensiMahasiswaPage() {
  const { user, workLocation } = useAuth()

  // Jam digital real-time
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Data absensi tersimpan di localStorage agar tersinkron dengan Admin
  const [allRecords, setAllRecords] = useState(loadAbsensiRecords)
  const [catatan, setCatatan] = useState('')
  const [toast, setToast] = useState(null)

  // State GPS
  const [location, setLocation] = useState(null) // { lat, lng, accuracy, timestamp, source }
  const [locLoading, setLocLoading] = useState(
    () => typeof navigator !== 'undefined' && !!navigator.geolocation,
  )
  const [locError, setLocError] = useState(null)
  const [showSimPanel, setShowSimPanel] = useState(false)

  // Filter riwayat milik user aktif
  const userKey = user?.nim || user?.nip || user?.name
  const riwayat = useMemo(
    () =>
      allRecords
        .filter((r) => r.nim === userKey)
        .sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    [allRecords, userKey],
  )

  const todayStr = formatLocalDateKey(now)
  const todayRecord = riwayat.find((r) => r.tanggal === todayStr)
  const sudahMasuk = !!todayRecord
  const sudahPulang = !!todayRecord?.jamPulang

  // Hitung jarak Haversine ke lokasi kerja
  const maxRadius = Number(workLocation.radiusMeters) || 40
  const distanceMeters = useMemo(() => {
    if (!location) return null
    return calculateDistanceMeters(
      location.lat,
      location.lng,
      workLocation.lat,
      workLocation.lng,
    )
  }, [location, workLocation.lat, workLocation.lng])

  const dalamRadius = distanceMeters !== null && distanceMeters <= maxRadius
  const progressPercent =
    distanceMeters === null
      ? 0
      : Math.min(100, Math.round((distanceMeters / maxRadius) * 100))

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(id)
  }, [toast])

  // Simpan perubahan absensi
  const persistRecords = useCallback((nextRecords) => {
    setAllRecords(nextRecords)
    saveAbsensiRecords(nextRecords)
  }, [])

  // Ambil lokasi GPS nyata dari browser
  const handleGetGps = useCallback(async () => {
    setLocLoading(true)
    setLocError(null)
    try {
      const pos = await requestCurrentPosition()
      setLocation(pos)
      const dist = calculateDistanceMeters(
        pos.lat,
        pos.lng,
        workLocation.lat,
        workLocation.lng,
      )
      if (dist <= maxRadius) {
        setToast({
          type: 'success',
          msg: `Lokasi GPS terverifikasi: ${formatDistance(dist)} dari lokasi kerja (dalam radius ${maxRadius} m).`,
        })
      } else {
        setToast({
          type: 'warning',
          msg: `Anda berada di luar area absensi (${formatDistance(dist)} dari lokasi kerja, maks. ${maxRadius} m).`,
        })
      }
    } catch (err) {
      setLocError(err.message)
      setToast({ type: 'error', msg: err.message })
    } finally {
      setLocLoading(false)
    }
  }, [workLocation.lat, workLocation.lng, maxRadius])

  // Ambil GPS otomatis saat halaman pertama kali dibuka
  useEffect(() => {
    let active = true
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      requestCurrentPosition({ timeout: 8000 })
        .then((pos) => {
          if (active) {
            setLocation(pos)
            setLocError(null)
          }
        })
        .catch((err) => {
          if (active) {
            setLocError(err.message)
          }
        })
        .finally(() => {
          if (active) setLocLoading(false)
        })
    }
    return () => {
      active = false
    }
  }, [])

  // Simulasi koordinat untuk pengujian demo (dalam / tepi / luar radius)
  const applySimulatedPosition = (northM, eastM, label) => {
    const coords = offsetCoordinate(
      workLocation.lat,
      workLocation.lng,
      northM,
      eastM,
    )
    const simPos = {
      ...coords,
      accuracy: 5,
      timestamp: Date.now(),
      source: 'simulasi',
    }
    setLocation(simPos)
    setLocError(null)
    const dist = calculateDistanceMeters(
      simPos.lat,
      simPos.lng,
      workLocation.lat,
      workLocation.lng,
    )
    setToast({
      type: dist <= maxRadius ? 'success' : 'warning',
      msg: `Simulasi GPS (${label}): jarak ${formatDistance(dist)} dari lokasi kerja.`,
    })
  }

  // Validasi GPS sebelum absen
  const ensureInsideRadius = useCallback(() => {
    if (!location) {
      setToast({
        type: 'error',
        msg: 'Lokasi GPS belum terdeteksi. Klik "Perbarui Lokasi GPS" terlebih dahulu.',
      })
      return false
    }
    if (distanceMeters > maxRadius) {
      setToast({
        type: 'error',
        msg: `Absensi ditolak! Jarak Anda ${formatDistance(distanceMeters)}, melebihi batas maksimal ${maxRadius} m.`,
      })
      return false
    }
    return true
  }, [location, distanceMeters, maxRadius])

  // Absen Masuk
  const handleAbsenMasuk = useCallback(() => {
    if (sudahMasuk) return
    if (!ensureInsideRadius()) return

    const jam = formatTime(new Date()).slice(0, 5)
    const status = jam > BATAS_TERLAMBAT ? 'Terlambat' : 'Hadir'
    const newRecord = {
      id: `abs-${Date.now()}`,
      nama: user?.name || 'Pengguna',
      nim: userKey,
      tanggal: todayStr,
      jamMasuk: jam,
      jamPulang: null,
      status,
      keterangan: catatan.trim() || '-',
      jarakMasuk: Number(distanceMeters.toFixed(1)),
      lat: Number(location.lat.toFixed(6)),
      lng: Number(location.lng.toFixed(6)),
      lokasiSource: location.source,
    }
    persistRecords([newRecord, ...allRecords])
    setCatatan('')
    setToast({
      type: status === 'Terlambat' ? 'warning' : 'success',
      msg: `Absen masuk tercatat pukul ${jam} — ${status} (jarak ${formatDistance(distanceMeters)}).`,
    })
  }, [
    sudahMasuk,
    ensureInsideRadius,
    user?.name,
    userKey,
    todayStr,
    catatan,
    distanceMeters,
    location,
    allRecords,
    persistRecords,
  ])

  // Absen Pulang
  const handleAbsenPulang = useCallback(() => {
    if (!sudahMasuk || sudahPulang) return
    if (!ensureInsideRadius()) return

    const jam = formatTime(new Date()).slice(0, 5)
    const updated = allRecords.map((r) =>
      r.nim === userKey && r.tanggal === todayStr
        ? {
            ...r,
            jamPulang: jam,
            jarakPulang: Number(distanceMeters.toFixed(1)),
          }
        : r,
    )
    persistRecords(updated)
    setToast({
      type: 'success',
      msg: `Absen pulang tercatat pukul ${jam} (jarak ${formatDistance(distanceMeters)}).`,
    })
  }, [
    sudahMasuk,
    sudahPulang,
    ensureInsideRadius,
    allRecords,
    userKey,
    todayStr,
    distanceMeters,
    persistRecords,
  ])

  const canCheckIn = !sudahMasuk && dalamRadius
  const canCheckOut = sudahMasuk && !sudahPulang && dalamRadius

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-sm border ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : toast.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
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

      {/* Jam Digital Card */}
      <div className="bg-gradient-to-br from-primary-800 to-primary-900 rounded-2xl p-6 md:p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-primary-200 text-sm mb-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Waktu Saat Ini
            </p>
            <p className="text-5xl md:text-6xl font-mono font-bold tracking-wider tabular-nums">
              {formatTime(now)}
            </p>
            <p className="text-primary-200 mt-2 text-sm">{formatDate(now)}</p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2">
            {!sudahMasuk && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                Belum Absen Hari Ini
              </span>
            )}
            {sudahMasuk && !sudahPulang && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-500/20 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                Sudah Masuk — {todayRecord.jamMasuk}
              </span>
            )}
            {sudahPulang && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-500/20 px-3 py-1.5 rounded-full">
                <CheckCircle className="w-3.5 h-3.5" />
                Selesai — {todayRecord.jamMasuk} s/d {todayRecord.jamPulang}
              </span>
            )}
            <p className="text-primary-300 text-xs">
              {user?.name} &mdash; {user?.nim || user?.nip}
            </p>
            <p className="text-primary-200/80 text-[11px] flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Batas radius GPS: Maks. {maxRadius} meter
            </p>
          </div>
        </div>
      </div>

      {/* Verifikasi Lokasi GPS Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-gray-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-700" />
              Verifikasi Lokasi GPS
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {workLocation.name} &bull; Radius maksimal{' '}
              <strong className="text-gray-700">{maxRadius} m</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGetGps}
              disabled={locLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-700 text-white text-xs font-semibold hover:bg-primary-800 transition cursor-pointer disabled:opacity-60"
            >
              {locLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Navigation className="w-3.5 h-3.5" />
              )}
              {locLoading ? 'Mencari GPS...' : 'Perbarui Lokasi GPS'}
            </button>

            <button
              type="button"
              onClick={() => setShowSimPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition cursor-pointer ${
                showSimPanel
                  ? 'border-primary-500 bg-primary-50 text-primary-800'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Simulasi Demo
            </button>
          </div>
        </div>

        {/* Status Geofencing */}
        {location ? (
          <div
            className={`rounded-xl border p-4 ${
              dalamRadius
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-red-50/70 border-red-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    dalamRadius
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {dalamRadius ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <ShieldAlert className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      dalamRadius ? 'text-emerald-800' : 'text-red-800'
                    }`}
                  >
                    {dalamRadius
                      ? 'Dalam Radius Lokasi Kerja — Absensi Diizinkan'
                      : 'Di Luar Radius Lokasi Kerja — Absensi Ditolak'}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Jarak Anda saat ini:{' '}
                    <strong
                      className={
                        dalamRadius ? 'text-emerald-700' : 'text-red-700'
                      }
                    >
                      {formatDistance(distanceMeters)}
                    </strong>{' '}
                    dari titik pusat (batas maks. {maxRadius} m)
                  </p>
                </div>
              </div>

              <span
                className={`self-start sm:self-center inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide ${
                  location.source === 'simulasi'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-white text-gray-700 border border-gray-200'
                }`}
              >
                {location.source === 'simulasi' ? 'Mode Simulasi' : 'GPS Asli'}
              </span>
            </div>

            {/* Distance Bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
                <span>0 m (Titik Pusat)</span>
                <span>Batas Maks. {maxRadius} m</span>
              </div>
              <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-gray-200/80">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    dalamRadius ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Detail Koordinat */}
            <div className="mt-3 pt-3 border-t border-gray-200/60 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-gray-600">
              <div>
                <span className="text-gray-400 block">Koordinat Anda</span>
                <span className="font-mono font-medium">
                  {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">Koordinat Kantor</span>
                <span className="font-mono font-medium">
                  {workLocation.lat.toFixed(6)}, {workLocation.lng.toFixed(6)}
                </span>
              </div>
              <div className="flex items-center justify-between sm:block">
                <div>
                  <span className="text-gray-400 block">Akurasi GPS</span>
                  <span className="font-medium">
                    ±{Math.round(location.accuracy || 0)} meter
                  </span>
                </div>
                <a
                  href={getMapUrl(location.lat, location.lng)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary-700 hover:underline mt-0.5"
                >
                  Cek di Peta
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
            {locError ? (
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-700 flex items-center justify-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  {locError}
                </p>
                <p className="text-xs text-gray-500">
                  Klik <strong>Perbarui Lokasi GPS</strong> setelah mengizinkan
                  lokasi browser, atau gunakan <strong>Simulasi Demo</strong>{' '}
                  untuk pengujian.
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                {locLoading
                  ? 'Mengambil koordinat GPS perangkat Anda...'
                  : 'Lokasi GPS belum terdeteksi. Klik "Perbarui Lokasi GPS" untuk mulai verifikasi.'}
              </p>
            )}
          </div>
        )}

        {/* Panel Simulasi Demo */}
        {showSimPanel && (
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4">
            <p className="text-xs font-semibold text-amber-900 mb-1">
              Simulasi Jarak GPS (Khusus Pengujian Demo)
            </p>
            <p className="text-xs text-amber-700 mb-3">
              Gunakan tombol di bawah jika Anda menguji dari komputer tanpa GPS
              atau berada jauh dari koordinat kampus ({workLocation.lat},{' '}
              {workLocation.lng}).
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applySimulatedPosition(10, 7, 'Dalam Area')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition cursor-pointer"
              >
                Dalam Area (~12 m)
              </button>
              <button
                type="button"
                onClick={() => applySimulatedPosition(30, 23, 'Tepi Radius')}
                className="px-3 py-1.5 rounded-lg bg-primary-700 text-white text-xs font-semibold hover:bg-primary-800 transition cursor-pointer"
              >
                Tepi Radius (~38 m)
              </button>
              <button
                type="button"
                onClick={() => applySimulatedPosition(60, 60, 'Di Luar Area')}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition cursor-pointer"
              >
                Di Luar Area (~85 m)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Formulir Absensi */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 md:p-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-700" />
          Formulir Absensi
        </h3>

        <label className="block mb-4">
          <span className="text-sm font-medium text-gray-600">
            Catatan / Keterangan Kegiatan
          </span>
          <textarea
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            rows={2}
            placeholder="Contoh: Piket laboratorium, bimbingan dosen, dsb."
            className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleAbsenMasuk}
            disabled={!canCheckIn}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              !canCheckIn
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-primary-700 text-white hover:bg-primary-800 active:scale-[0.97] shadow-sm cursor-pointer'
            }`}
          >
            <LogIn className="w-4 h-4" />
            {sudahMasuk ? 'Sudah Absen Masuk' : 'Absen Masuk'}
          </button>

          <button
            onClick={handleAbsenPulang}
            disabled={!canCheckOut}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              !canCheckOut
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.97] shadow-sm cursor-pointer'
            }`}
          >
            <LogOut className="w-4 h-4" />
            {sudahPulang ? 'Sudah Absen Pulang' : 'Absen Pulang'}
          </button>
        </div>

        <div className="mt-3 space-y-1">
          {!location && (
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              Ambil lokasi GPS terlebih dahulu untuk mengaktifkan tombol absen.
            </p>
          )}
          {location && !dalamRadius && (
            <p className="text-xs text-red-600 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Tombol absen dikunci karena jarak Anda ({formatDistance(distanceMeters)}) melebihi radius maksimal {maxRadius} m.
            </p>
          )}
          {sudahMasuk && (
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              Anda hanya dapat absen masuk satu kali per hari.
            </p>
          )}
        </div>
      </div>

      {/* Riwayat Absensi (Mobile Card List + Desktop Table) */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-800">
            Riwayat Absensi Saya
          </h3>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {riwayat.map((r) => (
            <div key={r.id || r.tanggal} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-gray-800">
                  {r.tanggal}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    r.status === 'Hadir'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {r.status === 'Hadir' ? (
                    <CheckCircle className="w-3 h-3" />
                  ) : (
                    <AlertTriangle className="w-3 h-3" />
                  )}
                  {r.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                <span>
                  Masuk: <strong className="text-gray-800">{r.jamMasuk}</strong>
                </span>
                <span>
                  Pulang:{' '}
                  <strong className="text-gray-800">
                    {r.jamPulang || '—'}
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <MapPin className="w-3 h-3" />
                  {formatDistance(r.jarakMasuk)}
                </span>
              </div>
              {r.keterangan && r.keterangan !== '-' && (
                <p className="text-xs text-gray-500">{r.keterangan}</p>
              )}
            </div>
          ))}
          {riwayat.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              Belum ada riwayat absensi.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Jam Masuk</th>
                <th className="px-5 py-3">Jam Pulang</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Jarak GPS</th>
                <th className="px-5 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {riwayat.map((r) => (
                <tr
                  key={r.id || r.tanggal}
                  className="hover:bg-gray-50/60 transition-colors"
                >
                  <td className="px-5 py-3 whitespace-nowrap font-medium text-gray-700">
                    {r.tanggal}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-gray-600">
                    {r.jamMasuk}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-gray-600">
                    {r.jamPulang || (
                      <span className="text-gray-300 italic">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        r.status === 'Hadir'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {r.status === 'Hadir' ? (
                        <CheckCircle className="w-3 h-3" />
                      ) : (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <MapPin className="w-3 h-3" />
                      {formatDistance(r.jarakMasuk)}
                      {r.lokasiSource === 'simulasi' && (
                        <span className="text-[10px] text-amber-700 ml-0.5">
                          (sim)
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{r.keterangan}</td>
                </tr>
              ))}
              {riwayat.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-gray-400"
                  >
                    Belum ada riwayat absensi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
