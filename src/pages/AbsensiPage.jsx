import { useAuth } from '../context/AuthContext'
import AbsensiMahasiswaPage from './AbsensiMahasiswaPage'
import RekapAbsensiPage from './RekapAbsensiPage'

export default function AbsensiPage() {
  const { user } = useAuth()

  if (user?.role === 'admin') {
    return <RekapAbsensiPage />
  }

  return <AbsensiMahasiswaPage />
}
