import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { initials, rupiah } from '../../lib/format'

export default function BusinessDetail() {
  const { id } = useParams()
  const { db } = useData()

  const business = db.businesses.find(
    (item) => item.id === id && item.status === 'Terverifikasi',
  )

  if (!business) {
    return (
      <div className="page">
        <div className="container empty-state section">
          <h2>UMKM tidak ditemukan</h2>
          <p>Usaha ini belum terverifikasi atau tautan yang Anda buka tidak sesuai.</p>
          <Link to="/katalog" className="btn btn-primary">
            <ArrowLeft size={16} /> Kembali ke katalog
          </Link>
        </div>
      </div>
    )
  }

  const products = db.catalogProducts.filter((item) => item.businessId === business.id)

  return (
    <div className="page business-page">
      <div className="container business-breadcrumb">
        <Link to="/katalog">
          <ArrowLeft size={15} /> Katalog UMKM
        </Link>
        <span>/</span>
        <span>{business.name}</span>
      </div>

      <section className="business-hero">
        <div className="container">
          <div className="business-cover">
            <img src={business.cover || business.image} alt="" />
          </div>
          <div className="business-identity">
            <span className="business-avatar">{initials(business.name)}</span>
            <div className="business-identity-copy">
              <div className="business-tags">
                <span className="pill pill-teal">{business.category}</span>
                <span className="verified-flag verified-flag-dark">
                  <BadgeCheck size={14} /> Terverifikasi Desa
                </span>
              </div>
              <h1>{business.name}</h1>
              <p>{business.tagline}</p>
              <span className="business-location">
                <MapPin size={15} /> {business.address}
              </span>
            </div>
            <div className="business-hero-actions">
              <button type="button" className="btn btn-whatsapp">
                <MessageCircle size={17} /> Hubungi via WhatsApp
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container business-layout">
          <div className="business-main">
            <div className="panel">
              <h2>Tentang usaha</h2>
              <p className="business-description">{business.description}</p>
              <div className="business-facts">
                <div>
                  <span>Berdiri sejak</span>
                  <strong>{business.established}</strong>
                </div>
                <div>
                  <span>Pengelola</span>
                  <strong>{business.employees}</strong>
                </div>
                <div>
                  <span>Pemilik</span>
                  <strong>{business.ownerName}</strong>
                </div>
                <div>
                  <span>Kategori</span>
                  <strong>{business.category}</strong>
                </div>
              </div>
            </div>

            <div className="business-products">
              <div className="section-head section-head-tight">
                <div>
                  <h2>
                    {products.length
                      ? `${products.length} produk tersedia`
                      : 'Belum ada produk'}
                  </h2>
                </div>
              </div>
              {products.length ? (
                <div className="product-grid product-grid-compact">
                  {products.map((product) => (
                    <article className="product-card" key={product.id}>
                      <div className="product-card-image">
                        <img src={product.image} alt="" loading="lazy" />
                        <span className="pill pill-light">{product.category}</span>
                      </div>
                      <div className="product-card-body">
                        <h3>{product.name}</h3>
                        <p>{product.description}</p>
                        <div className="product-card-foot">
                          <div>
                            <strong>{rupiah(product.price)}</strong>
                            <small>/ {product.unit}</small>
                          </div>
                          <button type="button" className="btn btn-whatsapp btn-sm">
                            <MessageCircle size={15} /> Pesan
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="muted-copy">
                  Pelaku usaha belum menambahkan produk ke katalog.
                </p>
              )}
            </div>
          </div>

          <aside className="business-aside">
            <div className="aside-card">
              <h3>Kontak</h3>
              <div className="contact-row">
                <MessageCircle size={17} />
                <div>
                  <span>WhatsApp</span>
                  <strong>+{business.whatsapp}</strong>
                </div>
              </div>
              <div className="contact-row">
                <Mail size={17} />
                <div>
                  <span>Email</span>
                  <strong>{business.email}</strong>
                </div>
              </div>
              <div className="contact-row">
                <MapPin size={17} />
                <div>
                  <span>Alamat</span>
                  <strong>{business.address}</strong>
                </div>
              </div>
            </div>

            <div className="aside-card">
              <h3>Jam operasional</h3>
              <div className="hours-list">
                {business.hours.map((item) => (
                  <div key={item.day}>
                    <span>
                      <Clock size={14} /> {item.day}
                    </span>
                    <strong>{item.time}</strong>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
