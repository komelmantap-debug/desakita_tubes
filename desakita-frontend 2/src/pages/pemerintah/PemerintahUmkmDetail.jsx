import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Store,
  XCircle,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong, initials, rupiah } from '../../lib/format'

export default function PemerintahUmkmDetail() {
  const { id } = useParams()
  const { db, verifyBusiness } = useData()
  const { toast } = useToast()

  const business = db.businesses.find((item) => item.id === id)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  if (!business) {
    return (
      <div className="panel empty-state">
        <h2>UMKM tidak ditemukan</h2>
        <p>Data usaha tidak tersedia dalam direktori.</p>
        <Link to="/pemerintah/umkm" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke UMKM
        </Link>
      </div>
    )
  }

  const products = [
    ...db.catalogProducts.filter((item) => item.businessId === business.id),
    ...db.products.filter(
      (item) =>
        item.businessId === business.id &&
        !db.catalogProducts.some((catalog) => catalog.name === item.name),
    ),
  ]
  const canVerify = business.status === 'Menunggu Verifikasi'

  const approve = () => {}
  const reject = () => {}

  const completeness = [
    { label: 'Nama dan kategori usaha', ok: Boolean(business.name && business.category) },
    { label: 'Deskripsi usaha', ok: business.description.length > 30 },
    { label: 'Alamat lengkap', ok: business.address.length > 15 },
    { label: 'Nomor WhatsApp aktif', ok: Boolean(business.whatsapp) },
    { label: 'Jam operasional', ok: business.hours?.length > 0 },
  ]

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/pemerintah/umkm">
          <ArrowLeft size={15} /> Manajemen UMKM
        </Link>
        <span>/</span>
        <span>{business.name}</span>
      </div>

      <section className="detail-header-card">
        <div className="detail-header-main detail-header-business">
          <span className="business-avatar business-avatar-sm">{initials(business.name)}</span>
          <div>
            <div className="business-tags">
              <span className="pill pill-teal">{business.category}</span>
              <StatusBadge status={business.status} />
            </div>
            <h2>{business.name}</h2>
            <div className="detail-header-meta">
              <span>
                <Store size={15} /> {business.ownerName}
              </span>
              <span>
                <MapPin size={15} /> {business.address}
              </span>
              <span>
                <Clock size={15} /> Diperbarui {dateLong(business.updatedAt)}
              </span>
            </div>
          </div>
        </div>
        <div className="detail-header-actions">
          {business.status === 'Terverifikasi' && (
            <button type="button" className="btn btn-secondary">
              Lihat di katalog publik <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </section>

      {business.status === 'Terverifikasi' && (
        <div className="form-alert form-alert-success">
          <BadgeCheck size={18} />
          <div>
            <strong>Usaha sudah terverifikasi</strong>
            <p>
              Diverifikasi {dateLong(business.verifiedAt)}. Profil dan produk usaha
              tampil di katalog publik DesaKita.
            </p>
          </div>
        </div>
      )}

      {business.status === 'Ditolak' && (
        <div className="form-alert form-alert-error">
          <XCircle size={18} />
          <div>
            <strong>Pengajuan usaha ditolak</strong>
            <p>{business.note || 'Pelaku usaha diminta melengkapi data sebelum mengajukan ulang.'}</p>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Profil usaha</span>
                <h2>Informasi yang diajukan</h2>
              </div>
            </div>
            <div className="business-review-cover">
              <img src={business.cover || business.image} alt="" />
            </div>
            <p className="detail-prose">{business.description}</p>
            <div className="info-grid info-grid-spaced">
              <div>
                <span>Nama usaha</span>
                <strong>{business.name}</strong>
              </div>
              <div>
                <span>Pemilik</span>
                <strong>{business.ownerName}</strong>
              </div>
              <div>
                <span>Kategori</span>
                <strong>{business.category}</strong>
              </div>
              <div>
                <span>Berdiri sejak</span>
                <strong>{business.established}</strong>
              </div>
              <div>
                <span>Jumlah pengelola</span>
                <strong>{business.employees}</strong>
              </div>
              <div>
                <span>Kontak WhatsApp</span>
                <strong>+{business.whatsapp}</strong>
              </div>
              <div className="info-grid-wide">
                <span>Alamat</span>
                <strong>{business.address}</strong>
              </div>
            </div>
            <div className="hours-list hours-list-panel">
              {business.hours.map((item) => (
                <div key={item.day}>
                  <span>
                    <Clock size={14} /> {item.day}
                  </span>
                  <strong>{item.time}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Produk</span>
                <h2>Produk yang didaftarkan</h2>
              </div>
              <span className="pill pill-soft">{products.length} produk</span>
            </div>
            {products.length ? (
              <div className="review-product-list">
                {products.map((item) => (
                  <div className="review-product" key={item.id}>
                    <img src={item.image} alt="" loading="lazy" />
                    <div>
                      <strong>{item.name}</strong>
                      <small>
                        {item.category} · {item.unit || 'per paket'}
                      </small>
                    </div>
                    <span className="review-product-price">{rupiah(item.price)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-copy">
                Pelaku usaha belum mencantumkan produk pada pengajuan ini.
              </p>
            )}
          </section>
        </div>

        <aside className="detail-aside">
          <section className="aside-card aside-sticky">
            <span className="eyebrow">Verifikasi Admin</span>
            {canVerify ? (
              <>
                <h3>Tinjau pengajuan usaha</h3>
                <p className="aside-copy">
                  Periksa kelengkapan profil dan kewajaran produk. Jika disetujui,
                  usaha akan tampil di katalog publik.
                </p>
                <div className="completeness-list">
                  {completeness.map((item) => (
                    <div key={item.label} className={item.ok ? 'ok' : 'missing'}>
                      {item.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
                <label className="form-field">
                  <span>Catatan verifikasi</span>
                  <textarea
                    rows={4}
                    value={note}
                    onChange={(event) => {
                      setNote(event.target.value)
                      setError('')
                    }}
                    placeholder="Contoh: Profil lengkap. Produk sesuai dengan kategori usaha."
                  />
                </label>
                {error && (
                  <div className="form-alert form-alert-error" role="alert">
                    {error}
                  </div>
                )}
                <div className="action-stack">
                  <button type="button" className="btn btn-primary btn-block" onClick={approve}>
                    <BadgeCheck size={16} /> Verifikasi & tampilkan
                  </button>
                  <button type="button" className="btn btn-secondary btn-block" onClick={reject}>
                    <XCircle size={16} /> Tolak pengajuan
                  </button>
                </div>
                <div className="aside-note">
                  <ShieldCheck size={15} />
                  <p>
                    Pelaku usaha akan menerima notifikasi berisi keputusan verifikasi
                    dan catatan dari Pemerintah Desa.
                  </p>
                </div>
              </>
            ) : (
              <>
                <h3>Status verifikasi</h3>
                <div className="summary-list">
                  <div>
                    <span>Status</span>
                    <strong>{business.status}</strong>
                  </div>
                  <div>
                    <span>Diperbarui</span>
                    <strong>{dateLong(business.updatedAt)}</strong>
                  </div>
                  <div>
                    <span>Diverifikasi</span>
                    <strong>
                      {business.verifiedAt ? dateLong(business.verifiedAt) : 'Belum'}
                    </strong>
                  </div>
                  {business.note && (
                    <div>
                      <span>Catatan</span>
                      <strong>{business.note}</strong>
                    </div>
                  )}
                </div>
                <div className="aside-note">
                  <ShieldCheck size={15} />
                  <p>
                    {business.status === 'Terverifikasi'
                      ? 'Usaha ini sudah tampil di katalog publik. Perubahan data usaha dilakukan oleh pelaku UMKM melalui portal UMKM.'
                      : 'Pengajuan sudah diproses.'}
                  </p>
                </div>
                <button type="button" className="btn btn-secondary btn-block btn-sm">
                  <MessageCircle size={15} /> Hubungi pelaku usaha
                </button>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
