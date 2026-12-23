import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Info,
  ShieldCheck,
} from 'lucide-react'
import FileUpload from '../../components/FileUpload'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { letterTypes } from '../../data/mockData'

const activeStatuses = ['Menunggu Verifikasi', 'Perlu Perbaikan', 'Terverifikasi']

export default function LayananForm() {
  const { typeId } = useParams()
  const { user } = useAuth()
  const { db, submitRequest } = useData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const type = useMemo(
    () => letterTypes.find((item) => item.id === typeId && item.active),
    [typeId],
  )
  const existingActive = db.requests.find(
    (item) =>
      item.applicantId === user.id &&
      item.letterType === typeId &&
      activeStatuses.includes(item.status),
  )

  const [purpose, setPurpose] = useState('')
  const [notes, setNotes] = useState('')
  const [files, setFiles] = useState({ ktp: null, kk: null, extra: null })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!type) {
    return (
      <div className="panel empty-state">
        <h2>Jenis surat tidak tersedia</h2>
        <p>Layanan ini sedang dinonaktifkan atau tautan tidak sesuai.</p>
        <Link to="/warga/layanan" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke layanan
        </Link>
      </div>
    )
  }

  if (existingActive) {
    return (
      <div className="panel empty-state blocked-state">
        <span className="summary-icon summary-icon-amber">
          <Info size={22} />
        </span>
        <h2>Masih ada pengajuan aktif</h2>
        <p>
          Anda sudah memiliki pengajuan {type.code} dengan nomor{' '}
          <strong>{existingActive.id}</strong> yang berstatus{' '}
          <strong>{existingActive.status}</strong>. Satu warga hanya dapat memiliki
          satu pengajuan aktif untuk jenis surat yang sama.
        </p>
        <div className="empty-actions">
          <Link to={`/warga/pengajuan/${existingActive.id}`} className="btn btn-primary">
            Lihat pengajuan <ArrowRight size={16} />
          </Link>
          <Link to="/warga/layanan" className="btn btn-secondary">
            Kembali ke layanan
          </Link>
        </div>
      </div>
    )
  }

  const fileLabels = type.requirements
  const useDemoFiles = () => {
    const stamp = user.name.replace(/\s+/g, '-')
    setFiles({
      ktp: { name: `KTP-${stamp}.jpg`, size: 820000, type: 'image/jpeg' },
      kk: { name: `KK-${stamp}.pdf`, size: 1020000, type: 'application/pdf' },
      extra:
        type.id === 'sku'
          ? { name: `Foto-Tempat-Usaha-${stamp}.jpg`, size: 1760000, type: 'image/jpeg' }
          : type.id === 'skd'
            ? { name: `Pengantar-RT-RW-${stamp}.pdf`, size: 380000, type: 'application/pdf' }
            : { name: `Surat-Penghasilan-${stamp}.pdf`, size: 560000, type: 'application/pdf' },
    })
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    if (purpose.trim().length < 10) {
      setError('Tuliskan keperluan surat dengan jelas, minimal 10 karakter.')
      return
    }
    if (!files.ktp || !files.kk || !files.extra) {
      setError('Lengkapi KTP, KK, dan berkas tambahan sebelum mengirim pengajuan.')
      return
    }

    setSubmitting(true)
    const id = submitRequest({
      letterType: type.id,
      applicantId: user.id,
      applicantName: user.name,
      nik: user.nik,
      familyCard: user.familyCard,
      address: user.address,
      phone: user.phone,
      purpose: purpose.trim(),
      notes: notes.trim(),
      files: [files.ktp, files.kk, files.extra],
    })
    setSubmitting(false)
    toast(`Pengajuan ${id} berhasil dikirim dan menunggu verifikasi.`)
    navigate(`/warga/pengajuan/${id}`, { state: { created: true } })
  }

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/warga/layanan">
          <ArrowLeft size={15} /> Layanan Administrasi
        </Link>
        <span>/</span>
        <span>{type.code}</span>
      </div>

      <section className="page-intro page-intro-tight">
        <div>
          <span className="eyebrow">Formulir pengajuan</span>
          <h2>{type.name}</h2>
          <p>{type.description}</p>
        </div>
      </section>

      <form className="form-layout" onSubmit={handleSubmit}>
        <div className="form-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Langkah 1</span>
                <h2>Data pemohon</h2>
              </div>
              <span className="pill pill-soft">
                <ShieldCheck size={13} /> Terverifikasi kependudukan
              </span>
            </div>
            <div className="info-grid">
              <div>
                <span>Nama lengkap</span>
                <strong>{user.name}</strong>
              </div>
              <div>
                <span>NIK</span>
                <strong>{user.nik}</strong>
              </div>
              <div>
                <span>Nomor KK</span>
                <strong>{user.familyCard}</strong>
              </div>
              <div>
                <span>Nomor WhatsApp</span>
                <strong>{user.phone}</strong>
              </div>
              <div className="info-grid-wide">
                <span>Alamat</span>
                <strong>{user.address}</strong>
              </div>
            </div>
            <div className="inline-note">
              <Info size={15} />
              <p>
                Data diambil dari pendataan kependudukan desa. Jika ada yang tidak
                sesuai, hubungi Pemerintah Desa sebelum melanjutkan.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Langkah 2</span>
                <h2>Keperluan surat</h2>
              </div>
            </div>
            <label className="form-field">
              <span>
                Keperluan <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={purpose}
                onChange={(event) => setPurpose(event.target.value)}
                placeholder={`Contoh: ${type.purpose.replace('Untuk ', '')}`}
                maxLength={120}
                required
              />
              <small>{purpose.length}/120 karakter</small>
            </label>
            <label className="form-field">
              <span>Keterangan tambahan</span>
              <textarea
                rows={4}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Tuliskan informasi lain yang membantu petugas memeriksa pengajuan Anda."
                maxLength={400}
              />
              <small>Opsional · {notes.length}/400 karakter</small>
            </label>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Langkah 3</span>
                <h2>Unggah berkas</h2>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={useDemoFiles}>
                <FilePlus2 size={14} /> Gunakan berkas contoh
              </button>
            </div>
            <p className="panel-copy">
              Format JPG, PNG, atau PDF. Ukuran maksimal 2 MB per berkas. Pastikan
              hasil scan terbaca jelas.
            </p>
            <div className="upload-stack">
              <FileUpload
                label={fileLabels[0] || 'KTP pemohon'}
                hint="Halaman depan KTP · JPG, PNG, atau PDF"
                file={files.ktp}
                onChange={(file) => setFiles((current) => ({ ...current, ktp: file }))}
              />
              <FileUpload
                label={fileLabels[1] || 'Kartu Keluarga (KK)'}
                hint="Halaman utama KK · JPG, PNG, atau PDF"
                file={files.kk}
                onChange={(file) => setFiles((current) => ({ ...current, kk: file }))}
              />
              <FileUpload
                label={fileLabels[2] || 'Berkas tambahan'}
                hint="Sesuai jenis surat · JPG, PNG, atau PDF"
                file={files.extra}
                onChange={(file) => setFiles((current) => ({ ...current, extra: file }))}
              />
            </div>
            {error && (
              <div className="form-alert form-alert-error" role="alert">
                {error}
              </div>
            )}
            <div className="form-actions">
              <Link to="/warga/layanan" className="btn btn-secondary">
                Batal
              </Link>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Mengirim pengajuan...' : 'Kirim pengajuan'}
                {!submitting && <ArrowRight size={16} />}
              </button>
            </div>
          </section>
        </div>

        <aside className="form-aside">
          <section className="aside-card aside-sticky">
            <span className="eyebrow">Ringkasan layanan</span>
            <h3>{type.name}</h3>
            <div className="summary-list">
              <div>
                <span>
                  <Clock size={15} /> Estimasi
                </span>
                <strong>{type.estimation}</strong>
              </div>
              <div>
                <span>
                  <FileText size={15} /> Biaya
                </span>
                <strong>{type.fee}</strong>
              </div>
              <div>
                <span>
                  <CheckCircle2 size={15} /> Berkas
                </span>
                <strong>{type.requirements.length} dokumen</strong>
              </div>
            </div>
            <div className="aside-divider" />
            <span className="aside-label">Persyaratan</span>
            <ul className="check-list check-list-compact">
              {type.requirements.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={15} /> {item}
                </li>
              ))}
            </ul>
            <div className="aside-note">
              <Info size={15} />
              <p>
                Pengajuan dengan berkas tidak lengkap akan dikembalikan untuk
                diperbaiki, bukan langsung ditolak.
              </p>
            </div>
          </section>
        </aside>
      </form>
    </div>
  )
}
