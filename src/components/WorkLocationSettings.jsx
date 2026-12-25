import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  DEFAULT_WORK_LOCATION,
  requestCurrentPosition,
  getMapUrl,
} from '../utils/geo'
import {
  MapPin,
  Crosshair,
  RotateCcw,
  Save,
  Loader2,
  ExternalLink,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

export default function WorkLocationSettings({ onSaved }) {
  const { workLocation, updateWorkLocation, resetWorkLocation } = useAuth()
  const [form, setForm] = useState({
    name: workLocation.name,
    address: workLocation.address,
    lat: String(workLocation.lat),
    lng: String(workLocation.lng),
    radiusMeters: String(workLocation.radiusMeters),
  })
  const [locating, setLocating] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const handleUseMyGps = async () => {
    setLocating(true)
    setFeedback(null)
    try {
      const pos = await requestCurrentPosition()
      setForm((prev) => ({
        ...prev,
        lat: pos.lat.toFixed(6),
        lng: pos.lng.toFixed(6),
      }))
      setFeedback({
        type: 'success',
        text: `Koordinat GPS berhasil diambil (akurasi ±${Math.round(pos.accuracy)} m). Klik Simpan untuk menerapkan.`,
      })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message })
    } finally {
      setLocating(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const lat = Number(form.lat)
    const lng = Number(form.lng)
    const radiusMeters = Number(form.radiusMeters)

    if (
      Number.isNaN(lat) ||
      lat < -90 ||
      lat > 90 ||
      Number.isNaN(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      setFeedback({
        type: 'error',
        text: 'Latitude (-90 s/d 90) atau Longitude (-180 s/d 180) tidak valid.',
      })
      return
    }
    if (Number.isNaN(radiusMeters) || radiusMeters < 5 || radiusMeters > 5000) {
      setFeedback({
        type: 'error',
        text: 'Radius harus berada antara 5 m hingga 5000 m.',
      })
      return
    }

    updateWorkLocation({
      name: form.name.trim() || 'Lokasi Kerja',
      address: form.address.trim() || '-',
      lat,
      lng,
      radiusMeters,
    })
    setFeedback({
      type: 'success',
      text: `Titik absensi berhasil disimpan (radius maks. ${radiusMeters} m).`,
    })
    onSaved?.()
  }

  const handleReset = () => {
    resetWorkLocation()
    setForm({
      name: DEFAULT_WORK_LOCATION.name,
      address: DEFAULT_WORK_LOCATION.address,
      lat: String(DEFAULT_WORK_LOCATION.lat),
      lng: String(DEFAULT_WORK_LOCATION.lng),
      radiusMeters: String(DEFAULT_WORK_LOCATION.radiusMeters),
    })
    setFeedback({
      type: 'success',
      text: 'Lokasi kerja dikembalikan ke pengaturan default (radius 40 m).',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {feedback && (
        <div
          className={`flex items-start gap-2.5 p-3 rounded-lg text-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-medium text-gray-600">
            Nama Lokasi Kerja / Kampus
          </span>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-gray-600">Alamat</span>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-gray-600">Latitude</span>
          <input
            type="number"
            step="0.000001"
            value={form.lat}
            onChange={(e) => setForm({ ...form, lat: e.target.value })}
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <label className="block">
          <span className="text-xs font-medium text-gray-600">Longitude</span>
          <input
            type="number"
            step="0.000001"
            value={form.lng}
            onChange={(e) => setForm({ ...form, lng: e.target.value })}
            required
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <label className="block md:col-span-2">
          <span className="text-xs font-medium text-gray-600">
            Radius Maksimal Absensi (meter)
          </span>
          <div className="mt-1 flex items-center gap-3">
            <input
              type="number"
              min="5"
              max="5000"
              value={form.radiusMeters}
              onChange={(e) =>
                setForm({ ...form, radiusMeters: e.target.value })
              }
              required
              className="w-36 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
            />
            <span className="text-xs text-gray-500">
              Agen/mahasiswa hanya bisa absen masuk &amp; pulang jika berada di
              dalam radius ini (rekomendasi: <strong>40 m</strong>).
            </span>
          </div>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseMyGps}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-primary-300 bg-primary-50 text-primary-800 text-xs font-semibold hover:bg-primary-100 transition cursor-pointer disabled:opacity-60"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Crosshair className="w-3.5 h-3.5" />
            )}
            Gunakan GPS Saya
          </button>

          <a
            href={getMapUrl(workLocation.lat, workLocation.lng)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 text-gray-600 text-xs font-medium hover:bg-gray-50 transition"
          >
            <MapPin className="w-3.5 h-3.5" />
            Lihat di Peta
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset 40 m
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-700 text-white text-xs font-semibold hover:bg-primary-800 transition shadow-sm cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Simpan Titik Lokasi
          </button>
        </div>
      </div>
    </form>
  )
}
