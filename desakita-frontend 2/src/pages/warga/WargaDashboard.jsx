import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FileCheck2,
  FileClock,
  FileText,
  MapPin,
  MessageSquareWarning,
  Plus,
  Send,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import StatusBadge from '../../components/StatusBadge'
import { dateLong } from '../../lib/format'

const greeting = () => {
  const hour = new Date().getHours()
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

export default function WargaDashboard() {
  const { user } = useAuth()
  const { db } = useData()

  const requests = db.requests
    .filter((item) => item.applicantId === user.id)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
  const reports = db.reports
    .filter((item) => item.applicantId === user.id)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
  const notifications = db.notifications.filter(
    (item) =>
      item.audience === 'warga' &&
      (!item.userId || item.userId === user.id) &&
      !item.read,
  )
  const activeRequests = requests.filter((item) =>
    ['Menunggu Verifikasi', 'Perlu Perbaikan', 'Terverifikasi'].includes(item.status),
  )
  const activeReports = reports.filter((item) => item.status !== 'Selesai')
  const latestNews = db.news
    .filter((item) => item.status === 'Terbit')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 2)
  const latestRequest = requests[0]
  const latestReport = reports[0]

  return (
    <div className="page-stack">
      <section className="welcome-card">
        <div>
          <span className="eyebrow eyebrow-light">
            {dateLong(new Date(), { weekday: 'long' })}
          </span>
          <h2>
            {greeting()}, {user.name.split(' ')[0]}.
          </h2>
          <p>Ringkasan pengajuan dan aspirasi Anda.</p>
          <div className="welcome-actions">
            <Link to="/warga/layanan" className="btn btn-light">
              <Plus size={16} /> Ajukan surat
            </Link>
            <Link to="/warga/laporan" className="btn btn-outline-light">
              <Send size={16} /> Sampaikan aspirasi
            </Link>
          </div>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <FileText size={19} />
          </span>
          <span>Total pengajuan</span>
          <strong>{requests.length}</strong>
          <small>Sejak akun dibuat</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <FileClock size={19} />
          </span>
          <span>Sedang diproses</span>
          <strong>{activeRequests.length}</strong>
          <small>Menunggu verifikasi atau tanda tangan</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <FileCheck2 size={19} />
          </span>
          <span>Surat selesai</span>
          <strong>{requests.filter((item) => item.status === 'Disetujui').length}</strong>
          <small>Dapat diunduh</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <MessageSquareWarning size={19} />
          </span>
          <span>Aspirasi terkirim</span>
          <strong>{reports.length}</strong>
          <small>{reports.filter((item) => item.status === 'Selesai').length} selesai ditangani</small>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Pengajuan terakhir</h2>
              </div>
              <Link to="/warga/pengajuan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            {latestRequest ? (
              <Link
                to={`/warga/pengajuan/${latestRequest.id}`}
                className="feature-request"
              >
                <div className="feature-request-icon">
                  <FileText size={22} />
                </div>
                <div className="feature-request-copy">
                  <div className="feature-request-top">
                    <strong>{latestRequest.id}</strong>
                    <StatusBadge status={latestRequest.status} />
                  </div>
                  <h3>
                    {latestRequest.letterType.toUpperCase()} — {latestRequest.purpose}
                  </h3>
                  <span>
                    Dikirim {dateLong(latestRequest.submittedAt)} ·{' '}
                    {latestRequest.files.length} berkas
                  </span>
                </div>
                <ChevronRight size={19} />
              </Link>
            ) : (
              <div className="empty-inline">
                <p>Belum ada pengajuan surat.</p>
                <Link to="/warga/layanan" className="btn btn-primary btn-sm">
                  Ajukan surat pertama
                </Link>
              </div>
            )}

            <div className="mini-list">
              {requests.slice(1, 4).map((item) => (
                <Link to={`/warga/pengajuan/${item.id}`} className="mini-row" key={item.id}>
                  <div className="mini-row-icon">
                    <FileText size={17} />
                  </div>
                  <div>
                    <strong>
                      {item.letterType.toUpperCase()} · {item.id}
                    </strong>
                    <small>
                      {dateLong(item.submittedAt)} · {item.purpose}
                    </small>
                  </div>
                  <StatusBadge status={item.status} />
                  <ChevronRight size={16} />
                </Link>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Laporan terakhir</h2>
              </div>
              <Link to="/warga/laporan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            {latestReport ? (
              <Link
                to={`/warga/laporan/${latestReport.id}`}
                className="report-feature"
              >
                <div>
                  <span className="meta-line">
                    {latestReport.id} · {latestReport.category}
                  </span>
                  <h3>{latestReport.title}</h3>
                  <p>{latestReport.description}</p>
                  <span className="report-feature-meta">
                    <MapPin size={14} /> {latestReport.location}
                  </span>
                </div>
                <StatusBadge status={latestReport.status} />
              </Link>
            ) : (
              <div className="empty-inline">
                <p>Belum ada aspirasi yang dikirim.</p>
                <Link to="/warga/laporan" className="btn btn-primary btn-sm">
                  Buat laporan
                </Link>
              </div>
            )}
            <div className="mini-list">
              {reports.slice(1, 3).map((item) => (
                <Link to={`/warga/laporan/${item.id}`} className="mini-row" key={item.id}>
                  <div className="mini-row-icon mini-row-icon-amber">
                    <MessageSquareWarning size={17} />
                  </div>
                  <div>
                    <strong>{item.title}</strong>
                    <small>
                      {item.id} · {dateLong(item.submittedAt)}
                    </small>
                  </div>
                  <StatusBadge status={item.status} />
                  <ChevronRight size={16} />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Kabar desa</h2>
              </div>
              <Link to="/berita" className="text-link">
                Semua
              </Link>
            </div>
            <div className="side-news-list">
              {latestNews.map((item) => (
                <Link to={`/berita/${item.slug}`} className="side-news" key={item.id}>
                  <img src={item.image} alt="" loading="lazy" />
                  <div>
                    <span className="meta-line">{item.category}</span>
                    <strong>{item.title}</strong>
                  </div>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </div>
          </section>

          <section className="help-card">
            <div className="help-card-icon">
              <MessageSquareWarning size={20} />
            </div>
            <h3>Butuh bantuan petugas?</h3>
            <p>
              Kantor desa melayani Senin–Kamis 08.00–15.00 dan Jumat 08.00–11.30.
            </p>
            <a href="tel:+62627123456" className="text-link">
              Hubungi kantor desa <ArrowRight size={14} />
            </a>
          </section>
        </aside>
      </div>
    </div>
  )
}
