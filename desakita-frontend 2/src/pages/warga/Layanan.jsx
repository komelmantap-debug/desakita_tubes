import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  HeartHandshake,
  Home,
  Info,
  ShieldCheck,
  Store,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { letterTypes } from '../../data/mockData'

const iconMap = { store: Store, home: Home, heart: HeartHandshake }
const activeStatuses = ['Menunggu Verifikasi', 'Perlu Perbaikan', 'Terverifikasi']

export default function Layanan() {
  const { user } = useAuth()
  const { db } = useData()
  const myRequests = db.requests.filter((item) => item.applicantId === user.id)

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>Pilih jenis surat, lengkapi berkas, lalu pantau statusnya.</p>
        </div>
        <div className="page-intro-note">
          <Info size={18} />
          <p>
            Estimasi waktu dihitung setelah berkas dinyatakan lengkap oleh Staf
            Desa.
          </p>
        </div>
      </section>

      <div className="letter-grid">
        {letterTypes.map((type) => {
          const Icon = iconMap[type.icon] || FileText
          const activeRequest = myRequests.find(
            (item) =>
              item.letterType === type.id && activeStatuses.includes(item.status),
          )
          return (
            <article className="letter-card" key={type.id}>
              <div className="letter-card-head">
                <span className="letter-icon">
                  <Icon size={22} />
                </span>
                <div>
                  <span className="letter-code">{type.code}</span>
                  <h3>{type.name}</h3>
                </div>
                <span className="pill pill-soft">{type.estimation}</span>
              </div>
              <p>{type.description}</p>
              <div className="letter-requirements">
                <span>Syarat yang perlu disiapkan</span>
                <ul>
                  {type.requirements.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={15} /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="letter-card-foot">
                <span>
                  <Clock size={14} /> {type.estimation} · {type.fee}
                </span>
                {activeRequest ? (
                  <Link
                    to={`/warga/pengajuan/${activeRequest.id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Lihat pengajuan aktif
                  </Link>
                ) : (
                  <Link to={`/warga/layanan/${type.id}`} className="btn btn-primary btn-sm">
                    Ajukan surat <ArrowRight size={15} />
                  </Link>
                )}
              </div>
              {activeRequest && (
                <div className="letter-active-note">
                  <Info size={14} /> Masih ada pengajuan {activeRequest.id} dengan status{' '}
                  {activeRequest.status}.
                </div>
              )}
            </article>
          )
        })}
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Alur Pengajuan</h2>
          </div>
        </div>
        <div className="steps-grid">
          <div className="step-item">
            <span>1</span>
            <strong>Pilih jenis surat</strong>
            <p>Pastikan surat yang dipilih sesuai keperluan Anda.</p>
          </div>
          <div className="step-item">
            <span>2</span>
            <strong>Isi formulir & unggah berkas</strong>
            <p>KTP, KK, dan berkas tambahan maksimal 2 MB per file.</p>
          </div>
          <div className="step-item">
            <span>3</span>
            <strong>Verifikasi Pemerintah Desa</strong>
            <p>Staf memeriksa kesesuaian data dan keabsahan berkas.</p>
          </div>
          <div className="step-item">
            <span>4</span>
            <strong>Tanda tangan Kepala Desa</strong>
            <p>Setelah disetujui, surat dapat diunduh dari akun Anda.</p>
          </div>
        </div>
      </section>

      <section className="help-strip">
        <div className="help-strip-icon">
          <ShieldCheck size={21} />
        </div>
        <div>
          <strong>Data kependudukan belum terdaftar?</strong>
          <p>
            Hubungi Pemerintah Desa di kantor desa atau melalui WhatsApp{' '}
            <a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer">
              0812-3456-7890
            </a>{' '}
            untuk pendataan sebelum mengajukan surat.
          </p>
        </div>
      </section>
    </div>
  )
}
