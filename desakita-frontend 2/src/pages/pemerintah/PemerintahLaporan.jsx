import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  MessageSquareWarning,
  Search,
  Send,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { dateLong } from '../../lib/format'

const filters = ['Semua', 'Terkirim', 'Diteruskan', 'Diproses', 'Selesai']

export default function PemerintahLaporan() {
  const { db } = useData()
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')

  const reports = useMemo(
    () =>
      [...db.reports].sort(
        (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
      ),
    [db.reports],
  )
  const counts = useMemo(() => {
    const map = { Semua: reports.length }
    filters.slice(1).forEach((status) => {
      map[status] = reports.filter((item) => item.status === status).length
    })
    return map
  }, [reports])

  const filtered = reports.filter((item) => {
    const matchStatus = filter === 'Semua' || item.status === filter
    const term = query.trim().toLowerCase()
    const matchQuery =
      !term ||
      [item.id, item.title, item.category, item.applicantName, item.location, item.status].some(
        (value) => String(value).toLowerCase().includes(term),
      )
    return matchStatus && matchQuery
  })

  const urgent = reports.filter(
    (item) => item.priority === 'Tinggi' && item.status !== 'Selesai',
  ).length

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Disposisikan laporan yang masuk ke bidang pengampu, lalu kirimkan
            tanggapan resmi kepada pelapor. Tanggapan wajib paling lambat tujuh
            hari kerja sejak disposisi.
          </p>
        </div>
        <div className="page-intro-note">
          <AlertTriangle size={18} />
          <p>{urgent} laporan prioritas tinggi masih terbuka dan perlu perhatian.</p>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <MessageSquareWarning size={19} />
          </span>
          <span>Total laporan</span>
          <strong>{reports.length}</strong>
          <small>Sejak periode berjalan</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <Send size={19} />
          </span>
          <span>Belum didisposisikan</span>
          <strong>{counts.Terkirim}</strong>
          <small>Menunggu Pemerintah Desa</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <MessageSquareWarning size={19} />
          </span>
          <span>Sedang ditangani</span>
          <strong>{counts.Diteruskan + counts.Diproses}</strong>
          <small>{counts.Diteruskan} diteruskan · {counts.Diproses} diproses</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <CheckCircle2 size={19} />
          </span>
          <span>Selesai</span>
          <strong>{counts.Selesai}</strong>
          <small>Sudah ada tanggapan resmi</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Daftar aspirasi</span>
            <h2>Aspirasi warga terbaru</h2>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul, pelapor, lokasi..."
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
                  <th>Laporan</th>
                  <th>Kategori</th>
                  <th>Pelapor</th>
                  <th>Tanggal</th>
                  <th>Prioritas</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/pemerintah/laporan/${item.id}`} className="table-id">
                        {item.id}
                      </Link>
                    </td>
                    <td className="table-wrap-cell">
                      <Link
                        to={`/pemerintah/laporan/${item.id}`}
                        className="table-strong"
                      >
                        {item.title}
                      </Link>
                      <small>{item.location}</small>
                    </td>
                    <td>{item.category}</td>
                    <td>
                      {item.applicantName}
                      {item.anonymous && <small>Anonim di publik</small>}
                    </td>
                    <td>{dateLong(item.submittedAt)}</td>
                    <td>
                      <span className={`priority-pill priority-${item.priority.toLowerCase()}`}>
                        {item.priority}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          item.status !== 'Selesai'
                            ? 'btn-primary'
                            : 'btn-secondary'
                        }`}
                      >
                        {item.status !== 'Selesai'
                          ? item.status === 'Terkirim'
                            ? 'Disposisikan'
                            : 'Tanggapi'
                          : 'Lihat'}
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Tidak ada laporan</h3>
            <p>Coba ubah filter status atau kata kunci pencarian.</p>
          </div>
        )}
      </section>
    </div>
  )
}
