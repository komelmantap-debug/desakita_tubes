import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  Store,
  XCircle,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { dateLong, initials } from '../../lib/format'

const filters = ['Semua', 'Menunggu Verifikasi', 'Terverifikasi', 'Ditolak']

export default function PemerintahUmkm() {
  const { db } = useData()
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')

  const businesses = useMemo(
    () =>
      [...db.businesses].sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
      ),
    [db.businesses],
  )
  const counts = useMemo(() => {
    const map = { Semua: businesses.length }
    filters.slice(1).forEach((status) => {
      map[status] = businesses.filter((item) => item.status === status).length
    })
    return map
  }, [businesses])

  const pending = businesses.filter((item) => item.status === 'Menunggu Verifikasi')
  const filtered = businesses.filter((item) => {
    const matchStatus = filter === 'Semua' || item.status === filter
    const term = query.trim().toLowerCase()
    const matchQuery =
      !term ||
      [item.name, item.ownerName, item.category, item.address].some((value) =>
        value.toLowerCase().includes(term),
      )
    return matchStatus && matchQuery
  })

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Tinjau pengajuan usaha baru sebelum tampil di katalog publik. Hanya
            UMKM berstatus Terverifikasi yang dapat dilihat warga.
          </p>
        </div>
        <div className="page-intro-note">
          <Store size={18} />
          <p>{counts.Terverifikasi} usaha aktif di katalog · {pending.length} menunggu verifikasi.</p>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <Store size={19} />
          </span>
          <span>UMKM terdaftar</span>
          <strong>{businesses.length}</strong>
          <small>Semua status</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <Clock size={19} />
          </span>
          <span>Menunggu verifikasi</span>
          <strong>{counts['Menunggu Verifikasi']}</strong>
          <small>Perlu ditinjau Pemerintah Desa</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <BadgeCheck size={19} />
          </span>
          <span>Terverifikasi</span>
          <strong>{counts.Terverifikasi}</strong>
          <small>Tampil di katalog publik</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-red">
            <XCircle size={19} />
          </span>
          <span>Ditolak</span>
          <strong>{counts.Ditolak}</strong>
          <small>Perlu perbaikan data</small>
        </div>
      </div>

      {pending.length > 0 && (
        <section className="panel panel-pending">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Perlu ditinjau</span>
              <h2>Verifikasi UMKM baru</h2>
            </div>
            <span className="pill pill-amber">{pending.length} pengajuan</span>
          </div>
          <div className="pending-grid">
            {pending.map((item) => (
              <div className="pending-card" key={item.id}>
                <img src={item.image} alt="" loading="lazy" />
                <div className="pending-card-body">
                  <span className="pill pill-light">{item.category}</span>
                  <h3>{item.name}</h3>
                  <p>{item.tagline}</p>
                  <div className="pending-card-meta">
                    <span>
                      <Store size={14} /> {item.ownerName}
                    </span>
                    <span>
                      <MapPin size={14} /> {item.address.split(',')[0]}
                    </span>
                  </div>
                  <div className="pending-card-foot">
                    <small>Diajukan {dateLong(item.updatedAt)}</small>
                    <span className="text-link">
                      Tinjau <ChevronRight size={15} />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Direktori</span>
            <h2>Semua UMKM</h2>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari usaha, pemilik, kategori..."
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
                  <th>Usaha</th>
                  <th>Pemilik</th>
                  <th>Kategori</th>
                  <th>Alamat</th>
                  <th>Diperbarui</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/pemerintah/umkm/${item.id}`} className="table-business">
                        <span className="table-business-avatar">{initials(item.name)}</span>
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.tagline}</small>
                        </div>
                      </Link>
                    </td>
                    <td>{item.ownerName}</td>
                    <td>{item.category}</td>
                    <td className="table-wrap-cell">{item.address}</td>
                    <td>{dateLong(item.updatedAt)}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          item.status === 'Menunggu Verifikasi' ? 'btn-primary' : 'btn-secondary'
                        }`}
                      >
                        {item.status === 'Menunggu Verifikasi' ? 'Tinjau' : 'Lihat'}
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
            <h3>UMKM tidak ditemukan</h3>
            <p>Coba ubah filter status atau kata kunci pencarian.</p>
          </div>
        )}
      </section>
    </div>
  )
}
