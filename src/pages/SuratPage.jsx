import { useState, useMemo, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  JENIS_SURAT_OPTIONS,
  loadSuratRecords,
  saveSuratRecords,
  generateNomorSurat,
} from '../data/storage'
import { formatLocalDateKey } from '../utils/geo'
import {
  FileText,
  Plus,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Trash2,
  Printer,
  Download,
  Send,
  X,
  AlertTriangle,
  Paperclip,
  FileCheck2,
  Hourglass,
} from 'lucide-react'

const STATUS_META = {
  Menunggu: {
    badge: 'bg-slate-100 text-slate-700',
    icon: Hourglass,
  },
  Diproses: {
    badge: 'bg-amber-50 text-amber-700',
    icon: Clock,
  },
  Selesai: {
    badge: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle,
  },
  Ditolak: {
    badge: 'bg-red-50 text-red-700',
    icon: XCircle,
  },
}

const EMPTY_FORM = {
  jenis: JENIS_SURAT_OPTIONS[0],
  perihal: '',
  tanggalMulai: '',
  tanggalSelesai: '',
  keterangan: '',
  lampiran: '',
}

export default function SuratPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [records, setRecords] = useState(loadSuratRecords)
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [filterJenis, setFilterJenis] = useState('Semua')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState(null)

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [detailSurat, setDetailSurat] = useState(null)
  const [actionModal, setActionModal] = useState(null) // { type: 'proses' | 'selesai' | 'tolak', surat }
  const [catatanPetugas, setCatatanPetugas] = useState('')
  const [previewSurat, setPreviewSurat] = useState(null)

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(id)
  }, [toast])

  const persist = (next) => {
    setRecords(next)
    saveSuratRecords(next)
  }

  // Data sesuai role
  const scopedRecords = useMemo(() => {
    const base = isAdmin
      ? records
      : records.filter((r) => r.nim === user?.nim)
    return [...base].sort((a, b) =>
      b.tanggalAjuan.localeCompare(a.tanggalAjuan),
    )
  }, [records, isAdmin, user?.nim])

  // Filter & pencarian
  const filtered = useMemo(() => {
    return scopedRecords.filter((r) => {
      if (filterStatus !== 'Semua' && r.status !== filterStatus) return false
      if (filterJenis !== 'Semua' && r.jenis !== filterJenis) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          r.perihal.toLowerCase().includes(q) ||
          r.jenis.toLowerCase().includes(q) ||
          r.pemohon.toLowerCase().includes(q) ||
          (r.nim || '').toLowerCase().includes(q) ||
          (r.nomorSurat || '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [scopedRecords, filterStatus, filterJenis, search])

  const summary = useMemo(() => {
    return {
      total: scopedRecords.length,
      aktif: scopedRecords.filter(
        (r) => r.status === 'Menunggu' || r.status === 'Diproses',
      ).length,
      selesai: scopedRecords.filter((r) => r.status === 'Selesai').length,
      ditolak: scopedRecords.filter((r) => r.status === 'Ditolak').length,
    }
  }, [scopedRecords])

  // Mahasiswa: Ajukan Surat Baru
  const handleCreateSurat = (e) => {
    e.preventDefault()
    if (!form.perihal.trim()) return

    const today = formatLocalDateKey()
    const newItem = {
      id: `srt-${Date.now()}`,
      nomorSurat: '-',
      pemohon: user?.name || 'Mahasiswa',
      nim: user?.nim || '-',
      jurusan: user?.jurusan || '-',
      jenis: form.jenis,
      perihal: form.perihal.trim(),
      tanggalAjuan: today,
      tanggalMulai: form.tanggalMulai,
      tanggalSelesai: form.tanggalSelesai,
      keterangan: form.keterangan.trim() || '-',
      lampiran: form.lampiran || '-',
      status: 'Menunggu',
      catatanPetugas: '',
      updatedAt: today,
    }
    persist([newItem, ...records])
    setForm(EMPTY_FORM)
    setShowCreateModal(false)
    setToast({
      type: 'success',
      msg: `Pengajuan "${newItem.jenis}" berhasil dikirim dan menunggu verifikasi petugas.`,
    })
  }

  // Mahasiswa: Batalkan surat yang masih Menunggu
  const handleCancelSurat = (surat) => {
    persist(records.filter((r) => r.id !== surat.id))
    if (detailSurat?.id === surat.id) setDetailSurat(null)
    setToast({
      type: 'success',
      msg: `Pengajuan surat "${surat.perihal}" telah dibatalkan.`,
    })
  }

  // Admin: Proses / Setujui / Tolak
  const openActionModal = (type, surat) => {
    setActionModal({ type, surat })
    setCatatanPetugas(
      type === 'proses'
        ? 'Berkas lengkap, sedang dalam proses verifikasi dan paraf pimpinan.'
        : type === 'selesai'
          ? 'Surat telah ditandatangani dan siap diunduh atau diambil di loket akademik.'
          : '',
    )
  }

  const handleConfirmAction = (e) => {
    e.preventDefault()
    if (!actionModal) return
    const { type, surat } = actionModal
    const today = formatLocalDateKey()
    const nextStatus =
      type === 'proses'
        ? 'Diproses'
        : type === 'selesai'
          ? 'Selesai'
          : 'Ditolak'

    const needsNomor =
      (nextStatus === 'Diproses' || nextStatus === 'Selesai') &&
      (!surat.nomorSurat || surat.nomorSurat === '-')
    const nomorSurat = needsNomor
      ? generateNomorSurat(records)
      : surat.nomorSurat

    const updatedRecord = {
      ...surat,
      nomorSurat,
      status: nextStatus,
      catatanPetugas: catatanPetugas.trim() || '-',
      updatedAt: today,
    }

    const updatedList = records.map((r) =>
      r.id === surat.id ? updatedRecord : r,
    )
    persist(updatedList)
    if (detailSurat?.id === surat.id) setDetailSurat(updatedRecord)
    setActionModal(null)
    setCatatanPetugas('')
    setToast({
      type: nextStatus === 'Ditolak' ? 'warning' : 'success',
      msg: `Status surat ${surat.pemohon} berhasil diperbarui menjadi "${nextStatus}".`,
    })
  }

  // Admin: Export CSV
  const handleExportCsv = () => {
    const headers = [
      'No. Surat',
      'Pemohon',
      'NIM',
      'Jurusan',
      'Jenis Surat',
      'Perihal',
      'Tanggal Ajuan',
      'Status',
      'Catatan Petugas',
    ]
    const rows = filtered.map((r) => [
      r.nomorSurat,
      r.pemohon,
      r.nim,
      r.jurusan,
      r.jenis,
      r.perihal,
      r.tanggalAjuan,
      r.status,
      r.catatanPetugas || '-',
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
    a.download = `rekap-surat-${formatLocalDateKey()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Unduh Surat HTML sederhana untuk dicetak
  const handleDownloadLetter = (surat) => {
    const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><title>${surat.jenis} - ${surat.pemohon}</title>
<style>
  body { font-family: 'Times New Roman', serif; max-width: 700px; margin: 40px auto; padding: 0 24px; line-height: 1.6; color: #111; }
  .kop { text-align: center; border-bottom: 3px double #14532d; padding-bottom: 12px; margin-bottom: 24px; }
  .kop h1 { margin: 0; font-size: 20px; color: #14532d; }
  .kop p { margin: 2px 0; font-size: 12px; }
  .title { text-align: center; margin: 24px 0; }
  .title h2 { margin: 0; font-size: 16px; text-decoration: underline; text-transform: uppercase; }
  .title p { margin: 4px 0 0; font-size: 13px; }
  table { margin: 16px 0 16px 24px; border-collapse: collapse; }
  td { padding: 4px 8px; vertical-align: top; }
  .ttd { margin-top: 48px; text-align: right; }
</style></head>
<body>
  <div class="kop">
    <h1>PORTAL AKADEMIK SI POJIK</h1>
    <p>Jl. Pendidikan Raya No. 1, Kampus Utama &bull; Email: akademik@kampus.ac.id</p>
  </div>
  <div class="title">
    <h2>${surat.jenis}</h2>
    <p>Nomor: ${surat.nomorSurat}</p>
  </div>
  <p>Yang bertanda tangan di bawah ini, Bagian Layanan Akademik &amp; Kemahasiswaan menerangkan bahwa:</p>
  <table>
    <tr><td>Nama</td><td>:</td><td><strong>${surat.pemohon}</strong></td></tr>
    <tr><td>NIM</td><td>:</td><td>${surat.nim}</td></tr>
    <tr><td>Program Studi</td><td>:</td><td>${surat.jurusan}</td></tr>
    <tr><td>Perihal / Keperluan</td><td>:</td><td>${surat.perihal}</td></tr>
    ${surat.tanggalMulai ? `<tr><td>Periode</td><td>:</td><td>${surat.tanggalMulai}${surat.tanggalSelesai ? ' s/d ' + surat.tanggalSelesai : ''}</td></tr>` : ''}
  </table>
  <p>${surat.keterangan && surat.keterangan !== '-' ? surat.keterangan : 'Demikian surat ini diterbitkan untuk dipergunakan sebagaimana mestinya.'}</p>
  <div class="ttd">
    <p>Diterbitkan tanggal: ${surat.updatedAt}</p>
    <p><strong>Staf Akademik Si Pojik</strong></p>
    <br/><br/>
    <p><u>Bu Siti Rahayu</u><br/>NIP. 198501012010012001</p>
  </div>
</body></html>`
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${surat.jenis.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${surat.nim}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isAdmin ? 'Manajemen Surat Menyurat' : 'Surat Menyurat Saya'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isAdmin
              ? 'Verifikasi, proses, dan terbitkan surat akademik mahasiswa.'
              : 'Ajukan surat keterangan dan pantau status pemrosesan secara real-time.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {isAdmin ? (
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          ) : (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Ajukan Surat Baru
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={FileText}
          label="Total Surat"
          value={summary.total}
          color="bg-primary-50 text-primary-700"
        />
        <SummaryCard
          icon={Clock}
          label="Menunggu / Diproses"
          value={summary.aktif}
          color="bg-amber-50 text-amber-700"
        />
        <SummaryCard
          icon={FileCheck2}
          label="Selesai"
          value={summary.selesai}
          color="bg-emerald-50 text-emerald-700"
        />
        <SummaryCard
          icon={XCircle}
          label="Ditolak"
          value={summary.ditolak}
          color="bg-red-50 text-red-700"
        />
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col lg:flex-row lg:items-end gap-3">
        <label className="flex-1 min-w-0">
          <span className="text-xs font-medium text-gray-500 flex items-center gap-1 mb-1">
            <Search className="w-3.5 h-3.5" /> Cari Surat
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isAdmin
                ? 'Cari nama, NIM, nomor surat, atau perihal…'
                : 'Cari nomor surat, jenis, atau perihal…'
            }
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          />
        </label>

        <label className="sm:w-56">
          <span className="text-xs font-medium text-gray-500 block mb-1">
            Jenis Surat
          </span>
          <select
            value={filterJenis}
            onChange={(e) => setFilterJenis(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          >
            <option value="Semua">Semua Jenis</option>
            {JENIS_SURAT_OPTIONS.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:w-44">
          <span className="text-xs font-medium text-gray-500 block mb-1">
            Status
          </span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition"
          >
            <option value="Semua">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Diproses">Diproses</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </label>

        {(filterStatus !== 'Semua' || filterJenis !== 'Semua' || search) && (
          <button
            onClick={() => {
              setFilterStatus('Semua')
              setFilterJenis('Semua')
              setSearch('')
            }}
            className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer self-end"
          >
            Reset
          </button>
        )}
      </div>

      {/* Daftar Surat (Mobile Card List + Desktop Table) */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {filtered.map((r) => {
            const meta = STATUS_META[r.status] || STATUS_META.Menunggu
            const StatusIcon = meta.icon
            return (
              <div key={r.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-800 leading-snug">
                      {r.jenis}
                    </p>
                    <p className="text-[11px] font-mono text-gray-400 mt-0.5">
                      {r.nomorSurat} &bull; {r.tanggalAjuan}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${meta.badge}`}
                  >
                    <StatusIcon className="w-3 h-3" />
                    {r.status}
                  </span>
                </div>

                {isAdmin && (
                  <p className="text-xs font-medium text-gray-700">
                    {r.pemohon}{' '}
                    <span className="font-mono text-gray-400">({r.nim})</span>
                  </p>
                )}

                <p className="text-xs text-gray-600 leading-relaxed">
                  {r.perihal}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    onClick={() => setDetailSurat(r)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 active:scale-95 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Detail
                  </button>

                  {r.status === 'Selesai' && (
                    <button
                      onClick={() => setPreviewSurat(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Cetak
                    </button>
                  )}

                  {isAdmin && r.status === 'Menunggu' && (
                    <button
                      onClick={() => openActionModal('proses', r)}
                      className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
                    >
                      Proses
                    </button>
                  )}

                  {isAdmin &&
                    (r.status === 'Menunggu' || r.status === 'Diproses') && (
                      <>
                        <button
                          onClick={() => openActionModal('selesai', r)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
                        >
                          Selesai
                        </button>
                        <button
                          onClick={() => openActionModal('tolak', r)}
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold active:scale-95 transition cursor-pointer"
                        >
                          Tolak
                        </button>
                      </>
                    )}

                  {!isAdmin && r.status === 'Menunggu' && (
                    <button
                      onClick={() => handleCancelSurat(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-red-600 bg-red-50 text-xs font-medium active:scale-95 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Batal
                    </button>
                  )}
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <p className="px-5 py-12 text-center text-sm text-gray-400">
              Tidak ada data surat yang sesuai dengan filter.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-5 py-3">No. Surat</th>
                {isAdmin && <th className="px-5 py-3">Pemohon</th>}
                <th className="px-5 py-3">Jenis &amp; Perihal</th>
                <th className="px-5 py-3">Tanggal Ajuan</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((r) => {
                const meta = STATUS_META[r.status] || STATUS_META.Menunggu
                const StatusIcon = meta.icon
                return (
                  <tr
                    key={r.id}
                    className="hover:bg-gray-50/70 transition-colors"
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs text-gray-600">
                      {r.nomorSurat}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-gray-800">{r.pemohon}</p>
                        <p className="text-xs text-gray-400 font-mono">
                          {r.nim}
                        </p>
                      </td>
                    )}
                    <td className="px-5 py-3.5 max-w-xs">
                      <p className="font-medium text-gray-800">{r.jenis}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {r.perihal}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-gray-600">
                      {r.tanggalAjuan}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${meta.badge}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setDetailSurat(r)}
                          title="Lihat Detail"
                          className="p-1.5 rounded-lg text-gray-500 hover:text-primary-700 hover:bg-primary-50 transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {r.status === 'Selesai' && (
                          <button
                            onClick={() => setPreviewSurat(r)}
                            title="Preview / Cetak Surat"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        )}

                        {isAdmin && r.status === 'Menunggu' && (
                          <button
                            onClick={() => openActionModal('proses', r)}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100 transition cursor-pointer"
                          >
                            Proses
                          </button>
                        )}

                        {isAdmin &&
                          (r.status === 'Menunggu' ||
                            r.status === 'Diproses') && (
                            <>
                              <button
                                onClick={() => openActionModal('selesai', r)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition cursor-pointer"
                              >
                                Selesai
                              </button>
                              <button
                                onClick={() => openActionModal('tolak', r)}
                                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 transition cursor-pointer"
                              >
                                Tolak
                              </button>
                            </>
                          )}

                        {!isAdmin && r.status === 'Menunggu' && (
                          <button
                            onClick={() => handleCancelSurat(r)}
                            title="Batalkan Pengajuan"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="px-5 py-12 text-center text-gray-400"
                  >
                    Tidak ada data surat yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-400">
          Menampilkan {filtered.length} dari {scopedRecords.length} pengajuan
          surat
        </div>
      </div>

      {/* Modal: Ajukan Surat Baru (Mahasiswa) */}
      {showCreateModal && (
        <Modal
          title="Ajukan Surat Baru"
          onClose={() => setShowCreateModal(false)}
        >
          <form onSubmit={handleCreateSurat} className="space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-gray-600">
                Jenis Surat *
              </span>
              <select
                value={form.jenis}
                onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              >
                {JENIS_SURAT_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-gray-600">
                Perihal / Keperluan *
              </span>
              <input
                type="text"
                required
                value={form.perihal}
                onChange={(e) => setForm({ ...form, perihal: e.target.value })}
                placeholder="Contoh: Persyaratan beasiswa / izin mengikuti lomba"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-gray-600">
                  Tanggal Mulai (Opsional)
                </span>
                <input
                  type="date"
                  value={form.tanggalMulai}
                  onChange={(e) =>
                    setForm({ ...form, tanggalMulai: e.target.value })
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-gray-600">
                  Tanggal Selesai (Opsional)
                </span>
                <input
                  type="date"
                  value={form.tanggalSelesai}
                  onChange={(e) =>
                    setForm({ ...form, tanggalSelesai: e.target.value })
                  }
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-gray-600">
                Keterangan Tambahan
              </span>
              <textarea
                rows={3}
                value={form.keterangan}
                onChange={(e) =>
                  setForm({ ...form, keterangan: e.target.value })
                }
                placeholder="Tambahkan informasi tujuan instansi, nama dosen pembimbing, dll."
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-gray-600 flex items-center gap-1">
                <Paperclip className="w-3.5 h-3.5" />
                Lampiran Pendukung (Simulasi PDF/JPG)
              </span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  setForm({
                    ...form,
                    lampiran: e.target.files?.[0]?.name || '',
                  })
                }
                className="mt-1 block w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-800 file:font-semibold hover:file:bg-primary-100 cursor-pointer"
              />
              {form.lampiran && (
                <p className="text-[11px] text-emerald-700 mt-1">
                  File terpilih: {form.lampiran}
                </p>
              )}
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition shadow-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kirim Pengajuan
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal: Detail Surat */}
      {detailSurat && (
        <Modal
          title="Detail Pengajuan Surat"
          onClose={() => setDetailSurat(null)}
        >
          <div className="space-y-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-gray-400">Nomor Surat</p>
                <p className="font-mono font-semibold text-gray-800">
                  {detailSurat.nomorSurat}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  (STATUS_META[detailSurat.status] || STATUS_META.Menunggu)
                    .badge
                }`}
              >
                {detailSurat.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl p-4">
              <div>
                <p className="text-xs text-gray-400">Pemohon</p>
                <p className="font-medium text-gray-800">
                  {detailSurat.pemohon}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400">NIM / Prodi</p>
                <p className="text-gray-700">
                  {detailSurat.nim} &bull; {detailSurat.jurusan}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-400">Jenis Surat</p>
                <p className="font-medium text-gray-800">{detailSurat.jenis}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-400">Perihal</p>
                <p className="text-gray-700">{detailSurat.perihal}</p>
              </div>
              {(detailSurat.tanggalMulai || detailSurat.tanggalSelesai) && (
                <div className="col-span-2">
                  <p className="text-xs text-gray-400">Periode</p>
                  <p className="text-gray-700">
                    {detailSurat.tanggalMulai || '-'} s/d{' '}
                    {detailSurat.tanggalSelesai || '-'}
                  </p>
                </div>
              )}
              <div className="col-span-2">
                <p className="text-xs text-gray-400">Keterangan</p>
                <p className="text-gray-700">{detailSurat.keterangan}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Lampiran</p>
                <p className="text-gray-700">{detailSurat.lampiran || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Terakhir Diperbarui</p>
                <p className="text-gray-700">{detailSurat.updatedAt}</p>
              </div>
            </div>

            {detailSurat.catatanPetugas && (
              <div
                className={`rounded-xl p-3.5 border text-xs ${
                  detailSurat.status === 'Ditolak'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-primary-50 border-primary-200 text-primary-900'
                }`}
              >
                <p className="font-semibold mb-0.5">Catatan Petugas:</p>
                <p>{detailSurat.catatanPetugas}</p>
              </div>
            )}

            {/* Timeline Status */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Progres Pengajuan
              </p>
              <div className="flex items-center gap-2 text-xs">
                <TimelineStep label="Diajukan" done />
                <div className="flex-1 h-0.5 bg-gray-200">
                  <div
                    className={`h-full ${
                      detailSurat.status !== 'Menunggu'
                        ? 'bg-primary-600'
                        : 'bg-gray-200'
                    }`}
                  />
                </div>
                <TimelineStep
                  label="Diverifikasi"
                  done={
                    detailSurat.status === 'Diproses' ||
                    detailSurat.status === 'Selesai'
                  }
                  rejected={detailSurat.status === 'Ditolak'}
                />
                <div className="flex-1 h-0.5 bg-gray-200">
                  <div
                    className={`h-full ${
                      detailSurat.status === 'Selesai'
                        ? 'bg-emerald-600'
                        : detailSurat.status === 'Ditolak'
                          ? 'bg-red-500'
                          : 'bg-gray-200'
                    }`}
                  />
                </div>
                <TimelineStep
                  label={
                    detailSurat.status === 'Ditolak' ? 'Ditolak' : 'Selesai'
                  }
                  done={detailSurat.status === 'Selesai'}
                  rejected={detailSurat.status === 'Ditolak'}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              {detailSurat.status === 'Selesai' && (
                <button
                  onClick={() => {
                    setPreviewSurat(detailSurat)
                    setDetailSurat(null)
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-700 text-white text-xs font-semibold hover:bg-primary-800 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Preview / Cetak Surat
                </button>
              )}
              <button
                onClick={() => setDetailSurat(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Konfirmasi Aksi Admin */}
      {actionModal && (
        <Modal
          title={
            actionModal.type === 'proses'
              ? 'Proses Pengajuan Surat'
              : actionModal.type === 'selesai'
                ? 'Selesaikan & Terbitkan Surat'
                : 'Tolak Pengajuan Surat'
          }
          onClose={() => setActionModal(null)}
        >
          <form onSubmit={handleConfirmAction} className="space-y-4">
            <p className="text-sm text-gray-600">
              Surat <strong>{actionModal.surat.jenis}</strong> milik{' '}
              <strong>{actionModal.surat.pemohon}</strong> ({actionModal.surat.nim}).
            </p>
            <label className="block">
              <span className="text-xs font-medium text-gray-600">
                {actionModal.type === 'tolak'
                  ? 'Alasan Penolakan *'
                  : 'Catatan Petugas'}
              </span>
              <textarea
                rows={3}
                required={actionModal.type === 'tolak'}
                value={catatanPetugas}
                onChange={(e) => setCatatanPetugas(e.target.value)}
                placeholder={
                  actionModal.type === 'tolak'
                    ? 'Jelaskan kekurangan dokumen atau alasan penolakan…'
                    : 'Catatan tambahan untuk mahasiswa…'
                }
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition cursor-pointer ${
                  actionModal.type === 'tolak'
                    ? 'bg-red-600 hover:bg-red-700'
                    : actionModal.type === 'selesai'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                Konfirmasi
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal: Preview Surat Resmi */}
      {previewSurat && (
        <Modal
          title="Pratinjau Dokumen Surat"
          onClose={() => setPreviewSurat(null)}
          wide
        >
          <div className="space-y-4">
            <div className="border border-gray-300 rounded-xl p-6 md:p-8 bg-white font-serif text-gray-800 space-y-4">
              <div className="text-center border-b-2 border-primary-800 pb-3">
                <h4 className="text-lg font-bold text-primary-900 tracking-wide">
                  PORTAL AKADEMIK SI POJIK
                </h4>
                <p className="text-xs font-sans text-gray-500">
                  Jl. Pendidikan Raya No. 1, Kampus Utama &bull;
                  akademik@kampus.ac.id
                </p>
              </div>
              <div className="text-center py-2">
                <h5 className="font-bold uppercase underline text-base">
                  {previewSurat.jenis}
                </h5>
                <p className="text-xs font-mono text-gray-600 mt-1">
                  Nomor: {previewSurat.nomorSurat}
                </p>
              </div>
              <p className="text-sm leading-relaxed">
                Yang bertanda tangan di bawah ini, Bagian Layanan Akademik &amp;
                Kemahasiswaan menerangkan bahwa:
              </p>
              <div className="pl-4 text-sm space-y-1">
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-gray-600">Nama Lengkap</span>
                  <span className="col-span-2 font-semibold">
                    : {previewSurat.pemohon}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-gray-600">NIM</span>
                  <span className="col-span-2">: {previewSurat.nim}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-gray-600">Program Studi</span>
                  <span className="col-span-2">: {previewSurat.jurusan}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-gray-600">Keperluan</span>
                  <span className="col-span-2">: {previewSurat.perihal}</span>
                </div>
              </div>
              <p className="text-sm leading-relaxed">
                {previewSurat.keterangan && previewSurat.keterangan !== '-'
                  ? previewSurat.keterangan
                  : 'Demikian surat ini diterbitkan untuk dapat dipergunakan sebagaimana mestinya.'}
              </p>
              <div className="pt-6 text-right text-sm">
                <p className="text-gray-600">
                  Diterbitkan: {previewSurat.updatedAt}
                </p>
                <p className="font-semibold mt-1">Staf Akademik Si Pojik</p>
                <div className="h-12" />
                <p className="font-bold underline">Bu Siti Rahayu</p>
                <p className="text-xs text-gray-500">
                  NIP. 198501012010012001
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => handleDownloadLetter(previewSurat)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-700 text-white text-sm font-semibold hover:bg-primary-800 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Unduh Surat (HTML/Cetak)
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Cetak
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function SummaryCard({ icon: Icon, label, value, color }) {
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

function TimelineStep({ label, done, rejected }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
          rejected
            ? 'bg-red-100 text-red-700'
            : done
              ? 'bg-primary-700 text-white'
              : 'bg-gray-200 text-gray-400'
        }`}
      >
        {rejected ? '!' : done ? '✓' : '•'}
      </span>
      <span
        className={`text-[11px] font-medium ${
          rejected
            ? 'text-red-700'
            : done
              ? 'text-gray-800'
              : 'text-gray-400'
        }`}
      >
        {label}
      </span>
    </div>
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[1px] sm:p-4"
      onClick={onClose}
    >
      <div
        className={`animate-sheet-enter bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl w-full ${
          wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'
        } max-h-[90dvh] flex flex-col overflow-hidden pb-safe`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-gray-300" />
        </div>
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 active:scale-95 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
