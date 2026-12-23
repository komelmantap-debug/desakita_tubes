import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  Newspaper,
  Search,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong } from '../../lib/format'

export default function PemerintahKonten() {
  const { db } = useData()
  const { toast } = useToast()
  const [query, setQuery] = useState('')

  const canManage = true
  const term = query.trim().toLowerCase()

  const newsList = useMemo(
    () =>
      db.news
        .filter(
          (item) =>
            !term ||
            [item.title, item.category, item.status, item.author].some((value) =>
              String(value).toLowerCase().includes(term),
            ),
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [db.news, term],
  )

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Kelola berita dan pengumuman yang tampil di halaman publik. Hanya
            konten berstatus Terbit yang dapat dibaca warga.
          </p>
        </div>
        <div className="page-hero-actions">
          {canManage && (
            <button type="button" className="btn btn-primary">
              <FilePlus2 size={16} /> Buat berita
            </button>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div className="filter-tabs filter-tabs-inline">
            <button type="button" className="active">
              <Newspaper size={15} /> Berita & Pengumuman <span>{db.news.length}</span>
            </button>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul berita..."
            />
          </label>
        </div>

        {newsList.length ? (
          <div className="table-wrap">
            <table className="data-table table-hover">
              <thead>
                <tr>
                  <th>Konten</th>
                  <th>Kategori</th>
                  <th>Tanggal</th>
                  <th>Penulis</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {newsList.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-news">
                        <img src={item.image} alt="" loading="lazy" />
                        <div>
                          <strong>{item.title}</strong>
                          <small>{item.excerpt}</small>
                        </div>
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>{dateLong(item.date)}</td>
                    <td>{item.author}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        {item.status === 'Terbit' && (
                          <button
                            type="button"
                            className="icon-link"
                            title="Lihat di situs publik"
                            aria-label="Lihat di situs publik"
                          >
                            <ExternalLink size={16} />
                          </button>
                        )}
                        {canManage && (
                          <>
                            <button
                              type="button"
                              className="icon-link"
                              title="Ubah konten"
                              aria-label="Ubah konten"
                            >
                              <Edit3 size={16} />
                            </button>
                            {item.status === 'Draf' && (
                              <button
                                type="button"
                                className="icon-link"
                                title="Terbitkan"
                                aria-label="Terbitkan konten"
                              >
                                <Eye size={16} />
                              </button>
                            )}
                            {item.status === 'Terbit' && (
                              <button
                                type="button"
                                className="icon-link"
                                title="Nonaktifkan"
                                aria-label="Nonaktifkan konten"
                              >
                                <EyeOff size={16} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Konten tidak ditemukan</h3>
            <p>Coba kata kunci lain.</p>
          </div>
        )}
      </section>
    </div>
  )
}
