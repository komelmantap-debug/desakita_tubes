import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Eye,
  Image as ImageIcon,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong } from '../../lib/format'

const categories = [
  'Berita Utama',
  'Kesehatan',
  'Infrastruktur',
  'Warga',
  'Ekonomi',
  'Pendidikan',
  'Budaya',
]

const imageOptions = [
  { src: '/images/news-health.jpg', label: 'Kesehatan / Posyandu' },
  { src: '/images/news-coordination.jpg', label: 'Rapat / Pemerintahan' },
  { src: '/images/news-digital.jpg', label: 'Digital / Teknologi' },
  { src: '/images/news-gotong-royong.jpg', label: 'Gotong royong / Lingkungan' },
  { src: '/images/news-education.jpg', label: 'Pendidikan' },
  { src: '/images/umkm-market.jpg', label: 'UMKM / Ekonomi' },
  { src: '/images/village-office.jpg', label: 'Kantor desa' },
  { src: '/images/hero-lake-toba.jpg', label: 'Pemandangan desa' },
]

export default function PemerintahKontenEditor() {
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('id')
  const { db, saveNews } = useData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const existing = useMemo(
    () => (editId ? db.news.find((item) => item.id === editId) : null),
    [db.news, editId],
  )

  const [form, setForm] = useState(() => ({
    title: existing?.title || '',
    category: existing?.category || 'Berita Utama',
    excerpt: existing?.excerpt || '',
    content: existing?.content || '',
    image: existing?.image || '/images/news-coordination.jpg',
    date: existing?.date ? existing.date.slice(0, 10) : '2026-12-23',
    featured: existing?.featured ?? false,
    status: existing?.status || 'Draf',
  }))
  const [error, setError] = useState('')

  if (editId && !existing) {
    return (
      <div className="panel empty-state">
        <h2>Konten tidak ditemukan</h2>
        <p>Konten yang ingin diubah tidak tersedia.</p>
        <Link to="/pemerintah/konten" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke konten
        </Link>
      </div>
    )
  }

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const save = () => {}

  const previewDate = `${form.date}T09:00:00+07:00`

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/pemerintah/konten">
          <ArrowLeft size={15} /> Konten & Profil Desa
        </Link>
        <span>/</span>
        <span>{existing ? 'Ubah berita' : 'Buat berita'}</span>
      </div>

      <section className="page-intro page-intro-tight">
        <div>
          <span className="eyebrow">{existing ? 'Ubah konten' : 'Konten baru'}</span>
          <h2>{existing ? existing.title : 'Tulis berita atau pengumuman desa'}</h2>
          <p>
            Konten berstatus Terbit akan langsung tampil di halaman Berita dan
            beranda publik.
          </p>
        </div>
        <div className="page-hero-actions">
          <button type="button" className="btn btn-secondary">
            <Save size={16} /> Simpan draf
          </button>
          <button type="button" className="btn btn-primary">
            <Send size={16} /> {existing?.status === 'Terbit' ? 'Perbarui & terbitkan' : 'Terbitkan'}
          </button>
        </div>
      </section>

      {error && (
        <div className="form-alert form-alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="editor-grid">
        <div className="editor-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Konten</span>
                <h2>Judul & isi berita</h2>
              </div>
            </div>
            <label className="form-field">
              <span>
                Judul <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                placeholder="Contoh: Jadwal Posyandu Balita dan Lansia Minggu Ini"
                maxLength={140}
              />
              <small>{form.title.length}/140 karakter</small>
            </label>
            <div className="form-grid-2">
              <label className="form-field">
                <span>Kategori</span>
                <select
                  value={form.category}
                  onChange={(event) => update('category', event.target.value)}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span>Tanggal terbit</span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => update('date', event.target.value)}
                />
              </label>
            </div>
            <label className="form-field">
              <span>
                Ringkasan <em className="required-mark">*</em>
              </span>
              <textarea
                rows={3}
                value={form.excerpt}
                onChange={(event) => update('excerpt', event.target.value)}
                placeholder="Ringkasan singkat yang tampil di kartu berita."
                maxLength={240}
              />
              <small>{form.excerpt.length}/240 karakter</small>
            </label>
            <label className="form-field">
              <span>
                Isi berita <em className="required-mark">*</em>
              </span>
              <textarea
                rows={14}
                value={form.content}
                onChange={(event) => update('content', event.target.value)}
                placeholder="Tulis isi berita. Pisahkan antar paragraf dengan satu baris kosong."
              />
              <small>{form.content.length} karakter · gunakan baris kosong untuk paragraf baru</small>
            </label>
            <label className="check-field check-field-block">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => update('featured', event.target.checked)}
              />
              <span>Tampilkan sebagai berita utama di halaman beranda.</span>
            </label>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Gambar</span>
                <h2>Pilih gambar sampul</h2>
              </div>
              <span className="pill pill-soft">
                <ImageIcon size={13} /> {imageOptions.length} pilihan
              </span>
            </div>
            <div className="image-picker">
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
            <p className="panel-copy">Pilih gambar dari aset desa yang tersedia.</p>
          </section>
        </div>

        <aside className="editor-aside">
          <section className="aside-card aside-sticky">
            <div className="panel-head panel-head-tight">
              <div>
                <span className="eyebrow">Pratinjau</span>
                <h3>Kartu berita</h3>
              </div>
              <StatusBadge status={form.status} />
            </div>
            <div className="preview-card">
              <img src={form.image} alt="" />
              <div>
                <span className="meta-line">
                  {form.category} · {dateLong(previewDate)}
                </span>
                <h4>{form.title || 'Judul berita akan tampil di sini'}</h4>
                <p>{form.excerpt || 'Ringkasan berita akan tampil di kartu ini.'}</p>
                <span className="text-link">
                  Baca selengkapnya <Eye size={14} />
                </span>
              </div>
            </div>
            <div className="aside-note">
              <ShieldCheck size={15} />
              <p>
                Setiap perubahan konten dicatat atas nama Pemerintah Desa. Konten
                yang dinonaktifkan tetap tersimpan sebagai arsip.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
