import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, MapPin, Search } from 'lucide-react'
import { useData } from '../../context/DataContext'

export default function Catalog() {
  const { db } = useData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')

  const businesses = useMemo(
    () => db.businesses.filter((item) => item.status === 'Terverifikasi'),
    [db.businesses],
  )

  const categories = [
    'Semua',
    ...new Set(businesses.map((item) => item.category)),
  ]

  const term = query.trim().toLowerCase()
  const filtered = businesses
    .filter((item) => {
      const matchCategory = category === 'Semua' || item.category === category
      const matchTerm =
        !term ||
        [item.name, item.tagline, item.category].some((value) =>
          value.toLowerCase().includes(term),
        )
      return matchCategory && matchTerm
    })
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

  return (
    <div className="page">
      <section className="page-hero page-hero-cream">
        <div className="container">
          <h1>Katalog UMKM</h1>
          <p>Daftar usaha warga Tanjung Beringin yang sudah diverifikasi.</p>
          <div className="catalog-toolbar">
            <label className="search-input">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari usaha atau kategori..."
              />
            </label>
          </div>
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
      </section>

      <section className="section section-white">
        <div className="container">
          {filtered.length ? (
            <div className="catalog-grid">
              {filtered.map((business) => (
                <Link
                  to={`/katalog/${business.id}`}
                  className="business-card"
                  key={business.id}
                >
                  <div className="business-card-image">
                    <img src={business.image} alt="" loading="lazy" />
                    <span className="pill pill-light">{business.category}</span>
                    <span className="verified-flag">
                      <BadgeCheck size={14} /> Terverifikasi
                    </span>
                  </div>
                  <div className="business-card-body">
                    <h3>{business.name}</h3>
                    <p>{business.tagline}</p>
                    <span className="business-location">
                      <MapPin size={14} /> {business.address}
                    </span>
                    <div className="business-card-foot">
                      <span>Lihat detail</span>
                      <span className="round-arrow">
                        <ArrowUpRight size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>UMKM tidak ditemukan</h3>
              <p>Coba kata kunci lain atau pilih kategori yang berbeda.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
