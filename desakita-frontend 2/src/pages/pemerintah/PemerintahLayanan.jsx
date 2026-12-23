import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChevronRight,
  FileCheck2,
  FileClock,
  FilePenLine,
  FileText,
  Search,
  Signature,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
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

export default function PemerintahLayanan() {
  const { db } = useData()
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')

  const requests = useMemo(
    () =>
      [...db.requests].sort(
        (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
      ),
    [db.requests],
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
      [item.id, item.applicantName, item.nik, item.letterType, item.status, item.purpose].some(
        (value) => String(value).toLowerCase().includes(term),
      )
    return matchStatus && matchQuery
  })

  const title = 'Layanan Publik'
  const description =
    'Verifikasi berkas pengajuan warga, lalu setujui dan tandatangani surat secara elektronik.'

  const actionLabel = (item) => {
    if (item.status === 'Menunggu Verifikasi') return 'Verifikasi'
    if (item.status === 'Terverifikasi') return 'Tinjau & TTD'
    return 'Lihat'
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <span className="eyebrow">Pelayanan administrasi</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="page-intro-note">
          <FileClock size={18} />
          <p>
            {counts['Menunggu Verifikasi']} menunggu verifikasi ·{' '}
            {counts.Terverifikasi} menunggu tanda tangan.
          </p>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <FileClock size={19} />
          </span>
          <span>Menunggu verifikasi</span>
          <strong>{counts['Menunggu Verifikasi']}</strong>
          <small>Perlu diperiksa</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <FileCheck2 size={19} />
          </span>
          <span>Menunggu tanda tangan</span>
          <strong>{counts.Terverifikasi}</strong>
          <small>Sudah diverifikasi, menunggu persetujuan</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Signature size={19} />
          </span>
          <span>Disetujui</span>
          <strong>{counts.Disetujui}</strong>
          <small>Surat siap diunduh warga</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-red">
            <FilePenLine size={19} />
          </span>
          <span>Perlu perbaikan / ditolak</span>
          <strong>{counts['Perlu Perbaikan'] + counts.Ditolak}</strong>
          <small>{counts['Perlu Perbaikan']} perbaikan · {counts.Ditolak} ditolak</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Antrean surat</span>
            <h2>Daftar pengajuan warga</h2>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nomor, nama, NIK..."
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
                  <th>Nomor</th>
                  <th>Pemohon</th>
                  <th>Jenis surat</th>
                  <th>Keperluan</th>
                  <th>Tanggal masuk</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/pemerintah/layanan/${item.id}`} className="table-id">
                        {item.id}
                      </Link>
                    </td>
                    <td>
                      <span className="table-strong">{item.applicantName}</span>
                      <small>NIK {item.nik}</small>
                    </td>
                    <td>
                      <span className="pill pill-soft">{item.letterType.toUpperCase()}</span>
                    </td>
                    <td className="table-wrap-cell">{item.purpose}</td>
                    <td>{dateLong(item.submittedAt)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          ['Menunggu Verifikasi', 'Terverifikasi'].includes(item.status)
                            ? 'btn-primary'
                            : 'btn-secondary'
                        }`}
                      >
                        {actionLabel(item)} <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <span className="summary-icon summary-icon-teal">
              <FileText size={22} />
            </span>
            <h3>Tidak ada pengajuan</h3>
            <p>Coba ubah filter status atau kata kunci pencarian.</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setFilter('Semua')
                setQuery('')
              }}
            >
              Reset filter <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
