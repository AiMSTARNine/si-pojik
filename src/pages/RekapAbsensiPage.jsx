import { useState, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { loadAbsensiRecords } from '../data/storage'
import { formatDistance } from '../utils/geo'
import WorkLocationSettings from '../components/WorkLocationSettings'
import {
  Download,
  Search,
  CalendarDays,
  Users,
  CheckCircle,
  AlertTriangle,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

export default function RekapAbsensiPage() {
  const { workLocation } = useAuth()
  const [records] = useState(loadAbsensiRecords)
  const [filterTanggal, setFilterTanggal] = useState('')
  const [search, setSearch] = useState('')
  const [showLocationConfig, setShowLocationConfig] = useState(false)

  const filtered = useMemo(() => {
    let data = [...records].sort((a, b) => {
      const cmp = b.tanggal.localeCompare(a.tanggal)
      return cmp !== 0 ? cmp : b.jamMasuk.localeCompare(a.jamMasuk)
    })
    if (filterTanggal) {
      data = data.filter((r) => r.tanggal === filterTanggal)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter(
        (r) =>
          r.nama.toLowerCase().includes(q) ||
          (r.nim || '').toLowerCase().includes(q),
      )
    }
    return data
  }, [records, filterTanggal, search])

  const summary = useMemo(() => {
    const total = filtered.length
    const hadir = filtered.filter((r) => r.status === 'Hadir').length
    const terlambat = filtered.filter((r) => r.status === 'Terlambat').length
    const belumPulang = filtered.filter((r) => !r.jamPulang).length
    return { total, hadir, terlambat, belumPulang }
  }, [filtered])

  const handleExport = () => {
    const headers = [
      'Nama',
      'NIM',
      'Tanggal',
      'Jam Masuk',
      'Jam Pulang',
      'Status',
      'Jarak (m)',
      'Koordinat',
      'Keterangan',
    ]
    const rows = filtered.map((r) => [
      r.nama,
      r.nim,
      r.tanggal,
      r.jamMasuk,
      r.jamPulang || '-',
      r.status,
      r.jarakMasuk ?? '-',
      r.lat != null && r.lng != null ? `${r.lat}, ${r.lng}` : '-',
      r.keterangan,
    ])
    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rekap-absensi${filterTanggal ? '-' + filterTanggal : ''}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rekap Absensi</h1>
          <p className="text-gray-500 mt-1">
            Pantau kehadiran seluruh mahasiswa dan validasi jarak GPS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowLocationConfig((v) => !v)}
          className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary-200 bg-primary-50 text-primary-800 text-xs font-semibold hover:bg-primary-100 transition cursor-pointer"
        >
          <MapPin className="w-4 h-4" />
          Titik GPS: Radius {workLocation.radiusMeters} m
          {showLocationConfig ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Collapsible GPS Config */}
      {showLocationConfig && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              Konfigurasi Titik Lokasi &amp; Radius Absensi
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Perubahan langsung berlaku untuk validasi absensi GPS seluruh
              pengguna.
            </p>
          </div>
          <WorkLocationSettings />
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MiniCard
          icon={Users}
          label="Total Record"
          value={summary.total}
          color="bg-primary-50 text-primary-700"
        />
        <MiniCard
          icon={CheckCircle}
          label="Hadir"
          value={summary.hadir}
          color="bg-emerald-50 text-emerald-700"
        />
        <MiniCard
          icon={AlertTriangle}
          label="Terlambat"
          value={summary.terlambat}
          color="bg-amber-50 text-amber-700"
        />
        <MiniCard
          icon={Clock}
          label="Belum Pulang"
          value={summary.belumPulang}
          color="bg-blue-50 text-blue-700"
        />
      </div>

      {/* Filters + Export */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-end gap-3">
        <label className="flex-1 min-w-0">
          <span className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
            <CalendarDays className="w-3.5 h-3.5" /> Filter Tanggal
          </span>
          <input
            type="date"
            value={filterTanggal}
            onChange={(e) => setFilterTanggal(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <label className="flex-1 min-w-0">
          <span className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
            <Search className="w-3.5 h-3.5" /> Cari Nama / NIM
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ketik nama atau NIM…"
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <div className="flex gap-2 self-end">
          {(filterTanggal || search) && (
            <button
              onClick={() => {
                setFilterTanggal('')
                setSearch('')
              }}
              className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
            >
              Reset
            </button>
          )}
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 active:scale-[0.97] transition shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Data Kehadiran (Mobile Card List + Desktop Table) */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {filtered.map((r, i) => {
            const isInside =
              r.jarakMasuk == null ||
              r.jarakMasuk <= workLocation.radiusMeters
            return (
              <div
                key={r.id || `${r.nim}-${r.tanggal}-${i}`}
                className="p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">
                      {r.nama}
                    </p>
                    <p className="text-[11px] text-gray-400 font-mono">
                      {r.nim} &bull; {r.tanggal}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${
                      r.status === 'Hadir'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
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
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      isInside ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    {formatDistance(r.jarakMasuk)}
                  </span>
                </div>
                {r.keterangan && r.keterangan !== '-' && (
                  <p className="text-xs text-gray-500">{r.keterangan}</p>
                )}
              </div>
            )
          })}
          {filtered.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              Tidak ada data untuk filter yang dipilih.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-5 py-3">Nama</th>
                <th className="px-5 py-3">NIM</th>
                <th className="px-5 py-3">Tanggal</th>
                <th className="px-5 py-3">Jam Masuk</th>
                <th className="px-5 py-3">Jam Pulang</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Jarak GPS</th>
                <th className="px-5 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((r, i) => {
                const isInside =
                  r.jarakMasuk == null ||
                  r.jarakMasuk <= workLocation.radiusMeters
                return (
                  <tr
                    key={r.id || `${r.nim}-${r.tanggal}-${i}`}
                    className="hover:bg-gray-50/60 transition-colors"
                  >
                    <td className="px-5 py-3 whitespace-nowrap font-medium text-gray-700">
                      {r.nama}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-gray-500 font-mono text-xs">
                      {r.nim}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-gray-600">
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
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          isInside
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        <MapPin className="w-3 h-3" />
                        {formatDistance(r.jarakMasuk)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{r.keterangan}</td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-gray-400"
                  >
                    Tidak ada data untuk filter yang dipilih.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400">
          Menampilkan {filtered.length} dari {records.length} record
        </div>
      </div>
    </div>
  )
}

function MiniCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
      <div className={`p-2.5 rounded-xl ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}
