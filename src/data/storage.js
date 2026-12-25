// Penyimpanan data sementara (localStorage) agar alur Mahasiswa ↔ Admin terhubung

const ABSENSI_KEY = 'si-pojik-absensi-records'
const SURAT_KEY = 'si-pojik-surat-records'
const PREFS_KEY = 'si-pojik-preferences'

const SEED_ABSENSI = [
  {
    id: 'abs-1',
    nama: 'Budi Santoso',
    nim: '2021001235',
    tanggal: '2026-11-14',
    jamMasuk: '08:20',
    jamPulang: '16:05',
    status: 'Terlambat',
    keterangan: 'Hujan deras',
    jarakMasuk: 18.4,
    lat: -6.19986,
    lng: 106.81658,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-2',
    nama: 'Citra Dewi',
    nim: '2021001236',
    tanggal: '2026-11-14',
    jamMasuk: '07:48',
    jamPulang: null,
    status: 'Hadir',
    keterangan: '-',
    jarakMasuk: 9.2,
    lat: -6.20006,
    lng: 106.81672,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-3',
    nama: 'Dian Permata',
    nim: '2021001237',
    tanggal: '2026-11-14',
    jamMasuk: '08:00',
    jamPulang: '15:50',
    status: 'Hadir',
    keterangan: 'Bimbingan dosen',
    jarakMasuk: 24.7,
    lat: -6.1998,
    lng: 106.81677,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-4',
    nama: 'Eko Prasetyo',
    nim: '2021001238',
    tanggal: '2026-11-14',
    jamMasuk: '08:35',
    jamPulang: null,
    status: 'Terlambat',
    keterangan: 'Ban bocor',
    jarakMasuk: 33.1,
    lat: -6.20025,
    lng: 106.81649,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-5',
    nama: 'Ahmad Faris',
    nim: '2021001234',
    tanggal: '2026-11-13',
    jamMasuk: '07:58',
    jamPulang: '16:02',
    status: 'Hadir',
    keterangan: 'Piket laboratorium',
    jarakMasuk: 11.5,
    lat: -6.19991,
    lng: 106.81671,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-6',
    nama: 'Budi Santoso',
    nim: '2021001235',
    tanggal: '2026-11-13',
    jamMasuk: '07:50',
    jamPulang: '16:00',
    status: 'Hadir',
    keterangan: '-',
    jarakMasuk: 14.0,
    lat: -6.19988,
    lng: 106.81662,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-7',
    nama: 'Citra Dewi',
    nim: '2021001236',
    tanggal: '2026-11-13',
    jamMasuk: '08:10',
    jamPulang: '16:15',
    status: 'Hadir',
    keterangan: '-',
    jarakMasuk: 22.3,
    lat: -6.20018,
    lng: 106.81657,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-8',
    nama: 'Ahmad Faris',
    nim: '2021001234',
    tanggal: '2026-11-12',
    jamMasuk: '08:22',
    jamPulang: '16:10',
    status: 'Terlambat',
    keterangan: 'Macet di jalan',
    jarakMasuk: 28.6,
    lat: -6.19978,
    lng: 106.8168,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-9',
    nama: 'Ahmad Faris',
    nim: '2021001234',
    tanggal: '2026-11-11',
    jamMasuk: '07:45',
    jamPulang: '16:00',
    status: 'Hadir',
    keterangan: '-',
    jarakMasuk: 7.9,
    lat: -6.20005,
    lng: 106.8167,
    lokasiSource: 'gps',
  },
  {
    id: 'abs-10',
    nama: 'Ahmad Faris',
    nim: '2021001234',
    tanggal: '2026-11-10',
    jamMasuk: '07:50',
    jamPulang: '15:55',
    status: 'Hadir',
    keterangan: 'Bimbingan skripsi',
    jarakMasuk: 15.2,
    lat: -6.19987,
    lng: 106.81661,
    lokasiSource: 'gps',
  },
]

export const JENIS_SURAT_OPTIONS = [
  'Surat Keterangan Aktif Kuliah',
  'Surat Izin Tidak Hadir',
  'Surat Pengantar Penelitian / KP',
  'Surat Rekomendasi Beasiswa',
  'Surat Keterangan Lulus (SKL)',
]

const SEED_SURAT = [
  {
    id: 'srt-101',
    nomorSurat: '042/SPJ/AKD/XI/2026',
    pemohon: 'Ahmad Faris',
    nim: '2021001234',
    jurusan: 'Teknik Informatika',
    jenis: 'Surat Keterangan Aktif Kuliah',
    perihal: 'Pengajuan tunjangan BPJS orang tua',
    tanggalAjuan: '2026-11-10',
    tanggalMulai: '',
    tanggalSelesai: '',
    keterangan: 'Mohon dicantumkan semester berjalan (Semester 7).',
    lampiran: 'ktm_ahmad_faris.pdf',
    status: 'Selesai',
    catatanPetugas: 'Surat telah ditandatangani dan siap diunduh/diambil di loket.',
    updatedAt: '2026-11-12',
  },
  {
    id: 'srt-102',
    nomorSurat: '045/SPJ/AKD/XI/2026',
    pemohon: 'Ahmad Faris',
    nim: '2021001234',
    jurusan: 'Teknik Informatika',
    jenis: 'Surat Pengantar Penelitian / KP',
    perihal: 'Izin observasi sistem informasi di Dinas Kominfo',
    tanggalAjuan: '2026-11-13',
    tanggalMulai: '2026-12-01',
    tanggalSelesai: '2027-01-31',
    keterangan: 'Ditujukan kepada Kepala Bidang Aplikasi Informatika.',
    lampiran: 'proposal_kp_ringkas.pdf',
    status: 'Diproses',
    catatanPetugas: 'Sedang menunggu paraf Ketua Program Studi.',
    updatedAt: '2026-11-14',
  },
  {
    id: 'srt-103',
    nomorSurat: '-',
    pemohon: 'Ahmad Faris',
    nim: '2021001234',
    jurusan: 'Teknik Informatika',
    jenis: 'Surat Izin Tidak Hadir',
    perihal: 'Menghadiri seminar nasional teknologi di Bandung',
    tanggalAjuan: '2026-11-14',
    tanggalMulai: '2026-11-20',
    tanggalSelesai: '2026-11-21',
    keterangan: 'Melampirkan bukti undangan resmi peserta.',
    lampiran: 'undangan_seminar.jpg',
    status: 'Menunggu',
    catatanPetugas: '',
    updatedAt: '2026-11-14',
  },
  {
    id: 'srt-104',
    nomorSurat: '039/SPJ/AKD/XI/2026',
    pemohon: 'Citra Dewi',
    nim: '2021001236',
    jurusan: 'Teknik Informatika',
    jenis: 'Surat Rekomendasi Beasiswa',
    perihal: 'Persyaratan Beasiswa Unggulan Semester Genap',
    tanggalAjuan: '2026-11-08',
    tanggalMulai: '',
    tanggalSelesai: '',
    keterangan: 'IPK terakhir 3.84.',
    lampiran: 'khs_citra.pdf',
    status: 'Selesai',
    catatanPetugas: 'Dokumen telah disahkan oleh Wakil Dekan.',
    updatedAt: '2026-11-10',
  },
  {
    id: 'srt-105',
    nomorSurat: '-',
    pemohon: 'Budi Santoso',
    nim: '2021001235',
    jurusan: 'Sistem Informasi',
    jenis: 'Surat Keterangan Lulus (SKL)',
    perihal: 'Pendaftaran kerja di PT Nusantara Digital',
    tanggalAjuan: '2026-11-11',
    tanggalMulai: '',
    tanggalSelesai: '',
    keterangan: 'Sudah sidang pada 4 November 2026.',
    lampiran: 'berita_acara_sidang.pdf',
    status: 'Ditolak',
    catatanPetugas: 'Lampiran berita acara sidang belum bertanda tangan penguji.',
    updatedAt: '2026-11-12',
  },
  {
    id: 'srt-106',
    nomorSurat: '-',
    pemohon: 'Dian Permata',
    nim: '2021001237',
    jurusan: 'Teknik Informatika',
    jenis: 'Surat Keterangan Aktif Kuliah',
    perihal: 'Pembukaan rekening bank mahasiswa',
    tanggalAjuan: '2026-11-14',
    tanggalMulai: '',
    tanggalSelesai: '',
    keterangan: '-',
    lampiran: 'ktm_dian.pdf',
    status: 'Menunggu',
    catatanPetugas: '',
    updatedAt: '2026-11-14',
  },
]

const DEFAULT_PREFS = {
  emailSurat: true,
  pengingatAbsensi: true,
  pengumumanKampus: true,
  twoFactor: false,
}

export function loadAbsensiRecords() {
  try {
    const raw = localStorage.getItem(ABSENSI_KEY)
    if (!raw) return SEED_ABSENSI
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : SEED_ABSENSI
  } catch {
    return SEED_ABSENSI
  }
}

export function saveAbsensiRecords(records) {
  try {
    localStorage.setItem(ABSENSI_KEY, JSON.stringify(records))
  } catch {
    // Abaikan jika localStorage penuh
  }
}

export function loadSuratRecords() {
  try {
    const raw = localStorage.getItem(SURAT_KEY)
    if (!raw) return SEED_SURAT
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : SEED_SURAT
  } catch {
    return SEED_SURAT
  }
}

export function saveSuratRecords(records) {
  try {
    localStorage.setItem(SURAT_KEY, JSON.stringify(records))
  } catch {
    // Abaikan
  }
}

export function generateNomorSurat(existingRecords) {
  const now = new Date()
  const romanMonths = [
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
    'XII',
  ]
  const seq = String(existingRecords.length + 46).padStart(3, '0')
  return `${seq}/SPJ/AKD/${romanMonths[now.getMonth()]}/${now.getFullYear()}`
}

export function loadPreferences(role = 'mahasiswa') {
  try {
    const raw = localStorage.getItem(`${PREFS_KEY}-${role}`)
    if (!raw) return DEFAULT_PREFS
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_PREFS
  }
}

export function savePreferences(role, prefs) {
  try {
    localStorage.setItem(`${PREFS_KEY}-${role}`, JSON.stringify(prefs))
  } catch {
    // Abaikan
  }
}
