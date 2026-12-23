import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChevronRight,
  FileCheck2,
  FileClock,
  FilePenLine,
  FileText,
  Plus,
  Search,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { dateLong } from '../../lib/format'

const filters = [
  'Semua',
  'Menunggu Verifikasi',
  'Perlu Perbaikan',
  'Terverifikasi',
  'Disetujui',
  'Ditolak',
]

export default function PengajuanList() {
  const { user } = useAuth()
  const { db } = useData()
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')

  const requests = useMemo(
    () =>
      db.requests
        .filter((item) => item.applicantId === user.id)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    [db.requests, user.id],
  )

  const counts = useMemo(() => {
    const map = { Semua: requests.length }
    filters.slice(1).forEach((status) => {
      map[status] = requests.filter((item) => item.status === status).length
    })
    return map
  }, [requests])

  const filtered = requests.filter((item) => {
    const matchStatus = filter === 'Semua' || item.status === filter
    const term = query.trim().toLowerCase()
    const matchQuery =
      !term ||
      [item.id, item.letterType, item.purpose, item.status].some((value) =>
        String(value).toLowerCase().includes(term),
      )
    return matchStatus && matchQuery
  })

  const active = requests.filter((item) =>
    ['Menunggu Verifikasi', 'Perlu Perbaikan', 'Terverifikasi'].includes(item.status),
  ).length
  const approved = requests.filter((item) => item.status === 'Disetujui').length
  const revision = requests.filter((item) => item.status === 'Perlu Perbaikan').length

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Status berubah setelah petugas desa memeriksa atau menandatangani
            berkas.
          </p>
        </div>
        <Link to="/warga/layanan" className="btn btn-primary">
          <Plus size={16} /> Pengajuan baru
        </Link>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <FileText size={19} />
          </span>
          <span>Total pengajuan</span>
          <strong>{requests.length}</strong>
          <small>Semua jenis surat</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <FileClock size={19} />
          </span>
          <span>Sedang berjalan</span>
          <strong>{active}</strong>
          <small>Menunggu tindak lanjut petugas</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <FilePenLine size={19} />
          </span>
          <span>Perlu perbaikan</span>
          <strong>{revision}</strong>
          <small>Berkas perlu diunggah ulang</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <FileCheck2 size={19} />
          </span>
          <span>Surat selesai</span>
          <strong>{approved}</strong>
          <small>Siap diunduh</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Riwayat</span>
            <h2>Daftar pengajuan</h2>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nomor atau keperluan..."
            />
          </label>
        </div>
        <div className="filter-tabs">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? 'active' : ''}
              onClick={() => setFilter(item)}
            >
              {item} <span>{counts[item]}</span>
            </button>
          ))}
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table table-hover">
              <thead>
                <tr>
                  <th>Nomor pengajuan</th>
                  <th>Jenis surat</th>
                  <th>Keperluan</th>
                  <th>Tanggal kirim</th>
                  <th>Status</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/warga/pengajuan/${item.id}`} className="table-id">
                        {item.id}
                      </Link>
                    </td>
                    <td>
                      <span className="table-strong">
                        {item.letterType.toUpperCase()}
                      </span>
                      <small>{item.files.length} berkas</small>
                    </td>
                    <td className="table-wrap-cell">{item.purpose}</td>
                    <td>{dateLong(item.submittedAt)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="table-action">
                      <Link
                        to={`/warga/pengajuan/${item.id}`}
                        className="icon-link"
                        aria-label={`Lacak ${item.id}`}
                      >
                        <ChevronRight size={18} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Tidak ada pengajuan</h3>
            <p>
              {query || filter !== 'Semua'
                ? 'Coba ubah filter atau kata kunci pencarian.'
                : 'Anda belum pernah mengajukan surat melalui portal.'}
            </p>
            {!query && filter === 'Semua' && (
              <Link to="/warga/layanan" className="btn btn-primary btn-sm">
                Ajukan surat pertama <ArrowRight size={15} />
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
