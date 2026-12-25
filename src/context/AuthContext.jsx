import { createContext, useContext, useState, useEffect } from 'react'
import { DEFAULT_WORK_LOCATION } from '../utils/geo'

const AuthContext = createContext(null)

const STORAGE_PROFILES_KEY = 'si-pojik-profiles'
const STORAGE_WORK_LOCATION_KEY = 'si-pojik-work-location'
const STORAGE_SESSION_ROLE_KEY = 'si-pojik-active-role'

const DEFAULT_USERS = {
  mahasiswa: {
    name: 'Ahmad Faris',
    nim: '2021001234',
    role: 'mahasiswa',
    jurusan: 'Teknik Informatika',
    semester: 'Semester 7',
    email: 'ahmad.faris@kampus.ac.id',
    telepon: '0812-3456-7890',
    alamat: 'Jl. Melati No. 14, Jakarta Selatan',
    bio: 'Mahasiswa tingkat akhir Teknik Informatika.',
    avatar: null,
  },
  admin: {
    name: 'Bu Siti Rahayu',
    nip: '198501012010012001',
    role: 'admin',
    jabatan: 'Staf Akademik',
    unit: 'Bagian Layanan Akademik & Kemahasiswaan',
    email: 'siti.rahayu@kampus.ac.id',
    telepon: '0811-9876-5432',
    alamat: 'Jl. Kenanga No. 8, Jakarta Pusat',
    bio: 'Koordinator layanan surat menyurat dan presensi mahasiswa.',
    avatar: null,
  },
}

function loadProfiles() {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES_KEY)
    if (!raw) return DEFAULT_USERS
    const parsed = JSON.parse(raw)
    return {
      mahasiswa: { ...DEFAULT_USERS.mahasiswa, ...parsed.mahasiswa },
      admin: { ...DEFAULT_USERS.admin, ...parsed.admin },
    }
  } catch {
    return DEFAULT_USERS
  }
}

function loadWorkLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_WORK_LOCATION_KEY)
    if (!raw) return DEFAULT_WORK_LOCATION
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_WORK_LOCATION, ...parsed }
  } catch {
    return DEFAULT_WORK_LOCATION
  }
}

export function AuthProvider({ children }) {
  const [profiles, setProfiles] = useState(loadProfiles)
  const [workLocation, setWorkLocation] = useState(loadWorkLocation)
  const [activeRole, setActiveRole] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_SESSION_ROLE_KEY)
      return saved === 'mahasiswa' || saved === 'admin' ? saved : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles))
    } catch {
      // Abaikan jika localStorage penuh/tidak tersedia
    }
  }, [profiles])

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_WORK_LOCATION_KEY,
        JSON.stringify(workLocation),
      )
    } catch {
      // Abaikan jika localStorage penuh/tidak tersedia
    }
  }, [workLocation])

  const user = activeRole ? profiles[activeRole] : null

  const login = (role) => {
    if (!profiles[role]) return
    setActiveRole(role)
    try {
      sessionStorage.setItem(STORAGE_SESSION_ROLE_KEY, role)
    } catch {
      // Abaikan
    }
  }

  const logout = () => {
    setActiveRole(null)
    try {
      sessionStorage.removeItem(STORAGE_SESSION_ROLE_KEY)
    } catch {
      // Abaikan
    }
  }

  const updateProfile = (updates) => {
    if (!activeRole) return
    setProfiles((prev) => ({
      ...prev,
      [activeRole]: {
        ...prev[activeRole],
        ...updates,
        // Pastikan field kunci tetap terlindungi
        role: prev[activeRole].role,
        nim: prev[activeRole].nim,
        nip: prev[activeRole].nip,
      },
    }))
  }

  const updateWorkLocation = (nextLocation) => {
    setWorkLocation((prev) => ({
      ...prev,
      ...nextLocation,
      lat: Number(nextLocation.lat ?? prev.lat),
      lng: Number(nextLocation.lng ?? prev.lng),
      radiusMeters: Math.max(
        5,
        Number(nextLocation.radiusMeters ?? prev.radiusMeters) || 40,
      ),
    }))
  }

  const resetWorkLocation = () => {
    setWorkLocation(DEFAULT_WORK_LOCATION)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        updateProfile,
        workLocation,
        updateWorkLocation,
        resetWorkLocation,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
