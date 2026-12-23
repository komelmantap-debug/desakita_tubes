import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  MessageSquareWarning,
  Send,
  ShieldCheck,
} from 'lucide-react'
import FileUpload from '../../components/FileUpload'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong } from '../../lib/format'

const categories = [
  'Infrastruktur',
  'Kebersihan',
  'Kesehatan',
  'Pendidikan',
  'Lingkungan',
  'Keamanan',
  'Ekonomi',
  'Lainnya',
]

export default function Laporan() {
  const { user } = useAuth()
  const { db, submitReport } = useData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Infrastruktur')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [attachment, setAttachment] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const myReports = useMemo(
    () =>
      db.reports
        .filter((item) => item.applicantId === user.id)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    [db.reports, user.id],
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    if (title.trim().length < 8) {
      setError('Judul laporan minimal 8 karakter.')
      return
    }
    if (location.trim().length < 5) {
      setError('Tuliskan lokasi kejadian dengan jelas.')
      return
    }
    if (description.trim().length < 20) {
      setError('Deskripsi laporan minimal 20 karakter agar petugas memahami kondisi.')
      return
    }
    setSubmitting(true)
    const id = submitReport({
      title: title.trim(),
      category,
      location: location.trim(),
      description: description.trim(),
      priority: 'Sedang',
      anonymous,
      applicantId: user.id,
      applicantName: anonymous ? 'Warga Anonim' : user.name,
      attachments: attachment ? [attachment] : [],
    })
    setSubmitting(false)
    toast(`Laporan ${id} berhasil dikirim dan menunggu disposisi Pemerintah Desa.`)
    navigate(`/warga/laporan/${id}`, { state: { created: true } })
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Laporan masuk ke antrean Pemerintah Desa dan diteruskan ke bidang yang
            menangani.
          </p>
        </div>
        <div className="page-intro-note">
          <Clock size={18} />
          <p>Tanggapan paling lambat 7 hari kerja sejak laporan didisposisikan.</p>
        </div>
      </section>

      <form className="form-layout" onSubmit={handleSubmit}>
        <div className="form-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Formulir aspirasi</span>
                <h2>Tulis aspirasi baru</h2>
              </div>
              <span className="pill pill-soft">
                <ShieldCheck size={13} /> Identitas dilindungi
              </span>
            </div>

            <label className="form-field">
              <span>
                Judul laporan <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Lampu jalan di RT 02 mati sejak seminggu"
                maxLength={100}
                required
              />
              <small>{title.length}/100 karakter</small>
            </label>

            <label className="form-field">
              <span>
                Kategori <em className="required-mark">*</em>
              </span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>
                Lokasi <em className="required-mark">*</em>
              </span>
              <div className="input-with-icon">
                <MapPin size={16} />
                <input
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Contoh: Jl. Dusun I, depan rumah Pak Togar, RT 02/RW 01"
                  required
                />
              </div>
            </label>

            <label className="form-field">
              <span>
                Deskripsi kejadian <em className="required-mark">*</em>
              </span>
              <textarea
                rows={6}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Jelaskan apa yang terjadi, sejak kapan, dan dampaknya bagi warga. Semakin jelas, semakin mudah petugas menindaklanjuti."
                maxLength={1000}
                required
              />
              <small>Minimal 20 karakter · {description.length}/1000 karakter</small>
            </label>

            <FileUpload
              label="Foto pendukung (opsional)"
              hint="JPG, PNG, atau PDF · maksimal 2 MB"
              file={attachment}
              onChange={setAttachment}
              required={false}
            />

            <label className="check-field check-field-block">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => setAnonymous(event.target.checked)}
              />
              <span>
                Kirim sebagai laporan anonim. Nama saya tidak ditampilkan kepada
                publik, tetapi tetap tercatat untuk keperluan verifikasi petugas.
              </span>
            </label>

            {error && (
              <div className="form-alert form-alert-error" role="alert">
                {error}
              </div>
            )}

            <div className="form-actions">
              <Link to="/warga" className="btn btn-secondary">
                Batal
              </Link>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Mengirim laporan...' : 'Kirim laporan'}
                {!submitting && <Send size={16} />}
              </button>
            </div>
          </section>
        </div>

        <aside className="form-aside">
          <section className="aside-card aside-sticky">
            <span className="eyebrow">Laporan saya</span>
            <h3>{myReports.length} laporan tercatat</h3>
            <div className="side-report-list">
              {myReports.slice(0, 5).map((item) => (
                <Link to={`/warga/laporan/${item.id}`} className="side-report" key={item.id}>
                  <div>
                    <span className="meta-line">
                      {item.id} · {item.category}
                    </span>
                    <strong>{item.title}</strong>
                    <small>{dateLong(item.submittedAt)}</small>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              ))}
            </div>
            <div className="aside-divider" />
            <div className="aside-note">
              <Info size={15} />
              <p>
                Untuk keadaan darurat seperti kebakaran atau kecelakaan, hubungi
                layanan darurat terlebih dahulu, lalu laporkan ke desa.
              </p>
            </div>
            <ul className="check-list check-list-compact">
              <li>
                <CheckCircle2 size={15} /> Sertakan lokasi yang spesifik
              </li>
              <li>
                <CheckCircle2 size={15} /> Jelaskan dampak bagi warga
              </li>
              <li>
                <CheckCircle2 size={15} /> Satu laporan untuk satu masalah
              </li>
            </ul>
          </section>
        </aside>
      </form>

      <section className="panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Panduan singkat</span>
            <h2>Setelah aspirasi dikirim</h2>
          </div>
        </div>
        <div className="steps-grid">
          <div className="step-item">
            <span>1</span>
            <strong>Laporan masuk antrean</strong>
            <p>Status awal adalah Terkirim dan belum ditugaskan ke bidang.</p>
          </div>
          <div className="step-item">
            <span>2</span>
            <strong>Didisposisikan Pemerintah Desa</strong>
            <p>Staf memilih bidang pengampu sesuai kategori laporan.</p>
          </div>
          <div className="step-item">
            <span>3</span>
            <strong>Ditindaklanjuti</strong>
            <p>Status berubah menjadi Diproses dengan target penyelesaian.</p>
          </div>
          <div className="step-item">
            <span>4</span>
            <strong>Tanggapan resmi</strong>
            <p>Anda menerima notifikasi ketika laporan selesai ditangani.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
