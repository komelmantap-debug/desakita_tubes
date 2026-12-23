import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { dateLong } from '../../lib/format'

export default function News() {
  const { db } = useData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')

  const published = useMemo(
    () =>
      db.news
        .filter((item) => item.status === 'Terbit')
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [db.news],
  )
  const categories = ['Semua', ...new Set(published.map((item) => item.category))]

  const filtered = published.filter((item) => {
    const matchCategory = category === 'Semua' || item.category === category
    const term = query.trim().toLowerCase()
    const matchQuery =
      !term ||
      [item.title, item.excerpt, item.category].some((value) =>
        value.toLowerCase().includes(term),
      )
    return matchCategory && matchQuery
  })

  const featured = filtered[0]
  const rest = filtered.slice(1)

  return (
    <div className="page">
      <section className="page-hero page-hero-cream">
        <div className="container">
          <h1>Berita & Pengumuman</h1>
          <p>Kegiatan dan pengumuman resmi Pemerintah Desa Tanjung Beringin.</p>
          <div className="news-toolbar">
            <label className="search-input">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari berita atau pengumuman..."
              />
            </label>
            <div className="chip-row">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          {!featured ? (
            <div className="empty-state">
              <h3>Belum ada berita yang cocok</h3>
              <p>Coba kata kunci lain atau pilih kategori yang berbeda.</p>
            </div>
          ) : (
            <>
              <Link to={`/berita/${featured.slug}`} className="news-lead">
                <div className="news-lead-image">
                  <img src={featured.image} alt="" />
                  <span className="pill pill-light">{featured.category}</span>
                </div>
                <div className="news-lead-copy">
                  <span className="meta-line">
                    {dateLong(featured.date)} · {featured.readTime} baca
                  </span>
                  <h2>{featured.title}</h2>
                  <p>{featured.excerpt}</p>
                  <span className="text-link">
                    Baca selengkapnya <ArrowUpRight size={15} />
                  </span>
                </div>
              </Link>

              {rest.length > 0 && (
                <div className="news-grid">
                  {rest.map((item) => (
                    <Link to={`/berita/${item.slug}`} className="news-card" key={item.id}>
                      <div className="news-card-image">
                        <img src={item.image} alt="" loading="lazy" />
                        <span className="pill pill-light">{item.category}</span>
                      </div>
                      <div className="news-card-body">
                        <span className="meta-line">
                          {dateLong(item.date)} · {item.readTime} baca
                        </span>
                        <h3>{item.title}</h3>
                        <p>{item.excerpt}</p>
                        <span className="text-link">
                          Baca <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
