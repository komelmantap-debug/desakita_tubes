import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  MapPin,
  MessageSquareWarning,
  ShieldCheck,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { dateLong, dateTime, formatBytes } from '../../lib/format'

export default function LaporanDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { db } = useData()
  const location = useLocation()

  const report = db.reports.find(
    (item) => item.id === id && item.applicantId === user.id,
  )

  if (!report) {
    return (
      <div className="panel empty-state">
        <h2>Laporan tidak ditemukan</h2>
        <p>Nomor laporan tidak sesuai atau bukan milik akun Anda.</p>
        <Link to="/warga/laporan" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke aspirasi
        </Link>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/warga/laporan">
          <ArrowLeft size={15} /> Aspirasi & Laporan
        </Link>
        <span>/</span>
        <span>{report.id}</span>
      </div>

      {location.state?.created && (
        <div className="form-alert form-alert-success">
          <CheckCircle2 size={18} />
          <span>
            Laporan berhasil dikirim dengan nomor <strong>{report.id}</strong>.
            Simpan nomor ini untuk memantau tanggapan.
          </span>
        </div>
      )}

      <section className="detail-header-card">
        <div className="detail-header-main">
          <span className="pill pill-teal">{report.category}</span>
          <h2>{report.title}</h2>
          <div className="detail-header-meta">
            <span>
              <FileText size={15} /> {report.id}
            </span>
            <span>
              <Clock size={15} /> {dateLong(report.submittedAt)}
            </span>
            <span>
              <MapPin size={15} /> {report.location}
            </span>
          </div>
        </div>
        <div className="detail-header-actions">
          <StatusBadge status={report.status} />
          <span className={`priority-pill priority-${report.priority.toLowerCase()}`}>
            Prioritas {report.priority}
          </span>
        </div>
      </section>

      {report.status === 'Selesai' && (
        <div className="form-alert form-alert-success">
          <CheckCircle2 size={18} />
          <div>
            <strong>Laporan sudah selesai ditangani</strong>
            <p>
              Ringkasan penanganan: {report.response || 'Lihat riwayat di bawah.'}
            </p>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Isi laporan</span>
                <h2>Kronologi yang disampaikan</h2>
              </div>
            </div>
            <p className="detail-prose">{report.description}</p>
            <div className="info-grid info-grid-spaced">
              <div>
                <span>Pelapor</span>
                <strong>
                  {report.anonymous ? 'Warga Anonim' : report.applicantName}
                </strong>
              </div>
              <div>
                <span>Kategori</span>
                <strong>{report.category}</strong>
              </div>
              <div>
                <span>Lokasi</span>
                <strong>{report.location}</strong>
              </div>
              <div>
                <span>Urgensi</span>
                <strong>{report.priority}</strong>
              </div>
            </div>
            {report.attachments?.length > 0 && (
              <div className="file-list file-list-spaced">
                {report.attachments.map((file) => (
                  <div className="file-row" key={`${file.name}-${file.size}`}>
                    <span className="file-row-icon">
                      <FileText size={18} />
                    </span>
                    <div>
                      <strong>{file.name}</strong>
                      <small>{formatBytes(file.size)}</small>
                    </div>
                    <span className="pill pill-soft">Lampiran</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {report.response && (
            <section className="panel response-panel">
              <div className="panel-head">
                <div>
                  <span className="eyebrow">Tanggapan resmi</span>
                  <h2>Jawaban dari Pemerintah Desa</h2>
                </div>
                <span className="pill pill-teal">
                  <ShieldCheck size={13} /> Terverifikasi
                </span>
              </div>
              <blockquote>{report.response}</blockquote>
              <div className="response-meta">
                <span>
                  <MessageSquareWarning size={15} /> {report.unit}
                </span>
                <span>
                  <CalendarDays size={15} /> Target{' '}
                  {report.targetDate ? dateLong(report.targetDate) : 'menyesuaikan'}
                </span>
              </div>
            </section>
          )}

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Riwayat</span>
                <h2>Tindak lanjut laporan</h2>
              </div>
            </div>
            <div className="timeline">
              {report.timeline.map((item, index) => (
                <div className="timeline-item" key={`${item.status}-${item.at}`}>
                  <span
                    className={`timeline-dot timeline-${item.status.toLowerCase().replaceAll(' ', '-')}`}
                  >
                    {index === report.timeline.length - 1 ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <span />
                    )}
                  </span>
                  <div className="timeline-copy">
                    <div>
                      <strong>{item.status}</strong>
                      <span>{dateTime(item.at)}</span>
                    </div>
                    <p>{item.note}</p>
                    <small>Oleh: {item.by}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="detail-aside">
          <section className="aside-card aside-sticky">
            <span className="eyebrow">Status penanganan</span>
            <h3>Ringkasan</h3>
            <div className="summary-list">
              <div>
                <span>
                  <Clock size={15} /> Dikirim
                </span>
                <strong>{dateLong(report.submittedAt)}</strong>
              </div>
              <div>
                <span>
                  <MessageSquareWarning size={15} /> Unit pengampu
                </span>
                <strong>{report.unit}</strong>
              </div>
              <div>
                <span>
                  <CalendarDays size={15} /> Target selesai
                </span>
                <strong>
                  {report.targetDate ? dateLong(report.targetDate) : 'Belum ditetapkan'}
                </strong>
              </div>
            </div>
            <div className="aside-divider" />
            <div className="aside-note">
              <Info size={15} />
              <p>
                {report.status === 'Terkirim'
                  ? 'Laporan masih menunggu disposisi Pemerintah Desa. Pantau halaman ini atau notifikasi untuk perubahan status.'
                  : report.status === 'Selesai'
                    ? 'Laporan telah selesai. Tanggapan resmi tidak dapat diubah setelah 24 jam.'
                    : 'Laporan sedang ditangani bidang terkait. Anda akan menerima notifikasi saat ada tanggapan baru.'}
              </p>
            </div>
            <Link to="/warga/laporan" className="btn btn-secondary btn-block btn-sm">
              Buat laporan lain
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
