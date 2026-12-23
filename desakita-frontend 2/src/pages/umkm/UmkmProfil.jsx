import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BadgeCheck,
  Clock,
  MapPin,
  Save,
  ShieldCheck,
  Store,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { getMyBusiness } from '../../lib/business'
import { initials } from '../../lib/format'

const categories = ['Kuliner', 'Hasil Tani', 'Oleh-oleh', 'Kerajinan', 'Jasa', 'Lainnya']
const imageOptions = [
  { src: '/images/umkm-coffee.jpg', label: 'Biji kopi' },
  { src: '/images/umkm-coffee-cup.jpg', label: 'Kedai kopi' },
  { src: '/images/umkm-palm-sugar.jpg', label: 'Gula semut' },
  { src: '/images/umkm-snack.jpg', label: 'Camilan' },
  { src: '/images/umkm-produce.jpg', label: 'Hasil tani' },
  { src: '/images/umkm-market.jpg', label: 'Pasar / toko' },
]

export default function UmkmProfil() {
  const { user } = useAuth()
  const { db, updateBusiness } = useData()
  const { toast } = useToast()
  const business = getMyBusiness(db, user)

  const [form, setForm] = useState(() => ({
    name: business?.name || '',
    category: business?.category || 'Kuliner',
    tagline: business?.tagline || '',
    description: business?.description || '',
    address: business?.address || '',
    whatsapp: business?.whatsapp || '',
    email: business?.email || '',
    established: business?.established || '',
    employees: business?.employees || '',
    image: business?.image || '/images/umkm-coffee.jpg',
    cover: business?.cover || '/images/umkm-coffee-cup.jpg',
    hours: business?.hours?.length
      ? business.hours.map((item) => ({ ...item }))
      : [
          { day: 'Senin–Jumat', time: '08.00–17.00' },
          { day: 'Sabtu', time: '08.00–14.00' },
          { day: 'Minggu', time: 'Libur' },
        ],
  }))
  const [error, setError] = useState('')

  if (!business) {
    return (
      <div className="panel empty-state">
        <h2>Profil usaha belum tersedia</h2>
        <p>Data usaha belum tertaut dengan akun ini.</p>
      </div>
    )
  }

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const updateHour = (index, key, value) => {
    setForm((current) => ({
      ...current,
      hours: current.hours.map((item, rowIndex) =>
        rowIndex === index ? { ...item, [key]: value } : item,
      ),
    }))
  }

  const save = (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 3) return setError('Nama usaha minimal 3 karakter.')
    if (form.category === 'Belum ditentukan') {
      return setError('Pilih kategori usaha terlebih dahulu.')
    }
    if (form.description.trim().length < 20) {
      return setError('Deskripsi usaha minimal 20 karakter.')
    }
    if (form.address.trim().length < 10) return setError('Alamat lengkap wajib diisi.')
    const digits = form.whatsapp.replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 15) {
      return setError('Nomor WhatsApp harus terdiri dari 10–15 digit angka.')
    }
    if (form.tagline.trim().length < 8) return setError('Tagline usaha minimal 8 karakter.')

    updateBusiness(business.id, {
      name: form.name.trim(),
      category: form.category,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      address: form.address.trim(),
      whatsapp: digits,
      email: form.email.trim(),
      established: form.established.trim(),
      employees: form.employees.trim(),
      image: form.image,
      cover: form.cover,
      hours: form.hours,
    })
    toast('Profil bisnis berhasil disimpan.')
  }

  return (
    <div className="page-stack">
      <section className="business-profile-hero">
        <div className="business-profile-cover">
          <img src={form.cover} alt="" />
          <span className="business-profile-cover-badge">
            <Store size={14} /> {business.category}
          </span>
        </div>
        <div className="business-profile-identity">
          <span className="business-avatar business-avatar-lg">{initials(form.name)}</span>
          <div>
            <div className="business-tags">
              <span className="pill pill-teal">{business.category}</span>
              <StatusBadge status={business.status} />
            </div>
            <h2>{form.name || business.name}</h2>
            <p>{form.tagline || business.tagline}</p>
            <span className="business-location">
              <MapPin size={15} /> {form.address || business.address}
            </span>
          </div>
          <div className="business-profile-actions">
            {business.status === 'Terverifikasi' && (
              <Link to={`/katalog/${business.id}`} className="btn btn-secondary">
                Lihat profil publik <ArrowUpRight size={15} />
              </Link>
            )}
            <button type="submit" form="business-profile-form" className="btn btn-primary">
              <Save size={16} /> Simpan perubahan
            </button>
          </div>
        </div>
      </section>

      {business.status === 'Menunggu Verifikasi' && (
        <div className="form-alert form-alert-warning">
          <ShieldCheck size={18} />
          <span>
            Profil usaha Anda sedang menunggu verifikasi Pemerintah Desa. Setelah
            disetujui, usaha akan tampil di katalog publik.
          </span>
        </div>
      )}

      {business.status === 'Ditolak' && (
        <div className="form-alert form-alert-error">
          <ShieldCheck size={18} />
          <span>
            Pengajuan usaha ditolak: {business.note || 'perbaiki data usaha lalu hubungi Pemerintah Desa.'}
          </span>
        </div>
      )}

      {error && (
        <div className="form-alert form-alert-error" role="alert">
          {error}
        </div>
      )}

      <form id="business-profile-form" className="profile-grid" onSubmit={save}>
        <div className="profile-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Informasi dasar</span>
                <h2>Identitas usaha</h2>
              </div>
              {business.status === 'Terverifikasi' && (
                <span className="pill pill-green">
                  <BadgeCheck size={13} /> Verified Enterprise
                </span>
              )}
            </div>
            <div className="form-grid-2">
              <label className="form-field">
                <span>
                  Nama usaha <em className="required-mark">*</em>
                </span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  required
                />
              </label>
              <label className="form-field">
                <span>Kategori</span>
                <select
                  value={form.category}
                  onChange={(event) => update('category', event.target.value)}
                >
                  {form.category === 'Belum ditentukan' && (
                    <option value="Belum ditentukan">Pilih kategori usaha</option>
                  )}
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-field">
              <span>
                Tagline <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={form.tagline}
                onChange={(event) => update('tagline', event.target.value)}
                placeholder="Satu kalimat singkat tentang usaha Anda"
                maxLength={90}
              />
            </label>
            <label className="form-field">
              <span>
                Deskripsi bisnis <em className="required-mark">*</em>
              </span>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="Ceritakan produk, bahan, dan proses produksi usaha Anda."
                maxLength={600}
              />
              <small>{form.description.length}/600 karakter</small>
            </label>
            <div className="form-grid-2">
              <label className="form-field">
                <span>
                  WhatsApp Business <em className="required-mark">*</em>
                </span>
                <input
                  type="tel"
                  value={form.whatsapp}
                  onChange={(event) => update('whatsapp', event.target.value)}
                  placeholder="62812xxxxxxx"
                />
                <small>Gunakan format 62, tanpa spasi atau tanda +.</small>
              </label>
              <label className="form-field">
                <span>Email bisnis</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  placeholder="usaha@email.com"
                />
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Operasional</span>
                <h2>Lokasi & jam buka</h2>
              </div>
            </div>
            <label className="form-field">
              <span>
                Alamat lengkap <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={form.address}
                onChange={(event) => update('address', event.target.value)}
                placeholder="Dusun, RT/RW, Desa Tanjung Beringin"
              />
            </label>
            <div className="form-grid-2">
              <label className="form-field">
                <span>Berdiri sejak</span>
                <input
                  type="text"
                  value={form.established}
                  onChange={(event) => update('established', event.target.value)}
                  placeholder="2021"
                />
              </label>
              <label className="form-field">
                <span>Jumlah pengelola</span>
                <input
                  type="text"
                  value={form.employees}
                  onChange={(event) => update('employees', event.target.value)}
                  placeholder="4 orang"
                />
              </label>
            </div>
            <div className="form-field">
              <span>Jadwal operasional</span>
              <div className="hours-editor">
                {form.hours.map((item, index) => (
                  <div className="hours-editor-row" key={`${item.day}-${index}`}>
                    <Clock size={15} />
                    <input
                      type="text"
                      value={item.day}
                      onChange={(event) => updateHour(index, 'day', event.target.value)}
                      aria-label={`Hari operasional ${index + 1}`}
                    />
                    <input
                      type="text"
                      value={item.time}
                      onChange={(event) => updateHour(index, 'time', event.target.value)}
                      aria-label={`Jam operasional ${index + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Media</span>
                <h2>Foto profil & sampul</h2>
              </div>
            </div>
            <div className="form-field">
              <span>Foto sampul</span>
              <div className="image-picker image-picker-compact">
                {imageOptions.map((item) => (
                  <button
                    type="button"
                    key={item.src}
                    className={`image-option ${form.cover === item.src ? 'active' : ''}`}
                    onClick={() => update('cover', item.src)}
                  >
                    <img src={item.src} alt="" loading="lazy" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="form-field">
              <span>Foto profil usaha</span>
              <div className="image-picker image-picker-compact">
                {imageOptions.map((item) => (
                  <button
                    type="button"
                    key={item.src}
                    className={`image-option ${form.image === item.src ? 'active' : ''}`}
                    onClick={() => update('image', item.src)}
                  >
                    <img src={item.src} alt="" loading="lazy" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="profile-aside">
          <section className="aside-card aside-sticky">
            <span className="eyebrow">Pratinjau kartu</span>
            <div className="preview-business">
              <img src={form.cover} alt="" />
              <div>
                <span className="pill pill-light">{form.category}</span>
                <h4>{form.name || 'Nama usaha'}</h4>
                <p>{form.tagline || 'Tagline usaha Anda'}</p>
                <small>
                  <MapPin size={13} /> {form.address || 'Alamat usaha'}
                </small>
              </div>
            </div>
            <div className="aside-note">
              <ShieldCheck size={15} />
              <p>
                Perubahan data usaha akan ditinjau Pemerintah Desa sebelum tampil di
                katalog publik. Harga produk ditulis dalam rupiah tanpa simbol.
              </p>
            </div>
            {business.status === 'Terverifikasi' && (
              <Link to={`/katalog/${business.id}`} className="btn btn-secondary btn-block btn-sm">
                Lihat di katalog <ArrowUpRight size={14} />
              </Link>
            )}
          </section>
        </aside>
      </form>
    </div>
  )
}
