// Konstanta & utilitas geolokasi untuk validasi absensi berbasis GPS

export const DEFAULT_WORK_LOCATION = {
  name: 'Gedung Akademik Utama — Si Pojik',
  address: 'Jl. Pendidikan Raya No. 1, Kampus Utama',
  lat: -6.2,
  lng: 106.816666,
  radiusMeters: 40,
}

const EARTH_RADIUS_METERS = 6371000

function toRadians(deg) {
  return (deg * Math.PI) / 180
}

/**
 * Menghitung jarak antara dua koordinat GPS dalam satuan meter
 * menggunakan rumus Haversine.
 */
export function calculateDistanceMeters(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return EARTH_RADIUS_METERS * c
}

/**
 * Format jarak agar mudah dibaca (meter atau kilometer).
 */
export function formatDistance(meters) {
  if (meters == null || Number.isNaN(meters)) return '—'
  if (meters < 1000) {
    return `${meters.toFixed(1).replace('.', ',')} m`
  }
  return `${(meters / 1000).toFixed(2).replace('.', ',')} km`
}

/**
 * Format tanggal lokal menjadi YYYY-MM-DD (menghindari pergeseran UTC).
 */
export function formatLocalDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Menggeser titik koordinat sejauh offset meter ke arah utara/timur
 * (digunakan untuk preset simulasi GPS pada mode demo).
 */
export function offsetCoordinate(lat, lng, northMeters, eastMeters) {
  const dLat = northMeters / EARTH_RADIUS_METERS
  const dLng =
    eastMeters / (EARTH_RADIUS_METERS * Math.cos(toRadians(lat)))
  return {
    lat: Number((lat + (dLat * 180) / Math.PI).toFixed(6)),
    lng: Number((lng + (dLng * 180) / Math.PI).toFixed(6)),
  }
}

/**
 * Membuat tautan OpenStreetMap dari koordinat GPS.
 */
export function getMapUrl(lat, lng) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=19/${lat}/${lng}`
}

/**
 * Meminta lokasi GPS perangkat saat ini menggunakan Geolocation API.
 */
export function requestCurrentPosition(options = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(
        new Error(
          'Browser atau perangkat ini tidak mendukung layanan GPS/Geolocation.',
        ),
      )
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
          source: 'gps',
        })
      },
      (err) => {
        let message = 'Gagal mendapatkan lokasi GPS.'
        if (err.code === err.PERMISSION_DENIED) {
          message =
            'Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser Anda.'
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          message =
            'Informasi lokasi tidak tersedia. Pastikan GPS perangkat Anda aktif.'
        } else if (err.code === err.TIMEOUT) {
          message =
            'Waktu permintaan GPS habis. Silakan coba lagi di area terbuka.'
        }
        reject(new Error(message))
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
        ...options,
      },
    )
  })
}
