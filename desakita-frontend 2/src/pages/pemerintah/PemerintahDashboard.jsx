import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChevronRight,
  FileText,
  MessageSquareWarning,
  Store,
  Wallet,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { dateLong, number, percent, rupiah } from '../../lib/format'

export default function PemerintahDashboard() {
  const { user } = useAuth()
  const { db } = useData()

  const requests = [...db.requests].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
  )
  const reports = [...db.reports].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt),
  )
  const pendingRequests = requests.filter((item) => item.status === 'Menunggu Verifikasi')
  const verifiedRequests = requests.filter((item) => item.status === 'Terverifikasi')
  const openReports = reports.filter((item) => item.status !== 'Selesai')
  const pendingBusinesses = db.businesses.filter(
    (item) => item.status === 'Menunggu Verifikasi',
  )
  const budget =
    db.budgets
      .filter((item) => item.status === 'Dipublikasikan')
      .sort((a, b) => Number(b.period) - Number(a.period))[0] || db.budgets[0]
  const expensePct = (budget.realisasiBelanja / budget.totalBelanja) * 100

  const highlight = `${pendingRequests.length} pengajuan baru, ${verifiedRequests.length} surat menunggu tanda tangan, ${pendingBusinesses.length} UMKM menunggu verifikasi, dan ${reports.filter((item) => item.status === 'Terkirim').length} aspirasi menunggu disposisi.`

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <h2>Dashboard Administrasi</h2>
          <p>
            Selamat bekerja, {user.name.split(' ')[0]}.{' '}
            {dateLong(new Date(), { weekday: 'long' })} · {highlight}
          </p>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <FileText size={19} />
          </span>
          <span>Pengajuan surat</span>
          <strong>{requests.length}</strong>
          <small>{pendingRequests.length} menunggu verifikasi</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <MessageSquareWarning size={19} />
          </span>
          <span>Laporan warga</span>
          <strong>{reports.length}</strong>
          <small>{openReports.length} masih ditangani</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <Store size={19} />
          </span>
          <span>UMKM terdaftar</span>
          <strong>{number(db.businesses.length)}</strong>
          <small>{pendingBusinesses.length} menunggu verifikasi</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Wallet size={19} />
          </span>
          <span>Realisasi APBDes {budget.period}</span>
          <strong>{percent(expensePct, 1)}</strong>
          <small>{rupiah(budget.realisasiBelanja, true)} dari {rupiah(budget.totalBelanja, true)}</small>
        </div>
      </div>

      <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Pengajuan terbaru</h2>
              </div>
              <Link to="/pemerintah/layanan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>Nomor</th>
                    <th>Pemohon</th>
                    <th>Jenis</th>
                    <th>Masuk</th>
                    <th>Status</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/pemerintah/layanan/${item.id}`} className="table-id">
                          {item.id}
                        </Link>
                      </td>
                      <td>
                        <span className="table-strong">{item.applicantName}</span>
                        <small>{item.address}</small>
                      </td>
                      <td>{item.letterType.toUpperCase()}</td>
                      <td>{dateLong(item.submittedAt)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="table-action">
                        <button
                          type="button"
                          className="icon-link"
                          aria-label={`Buka ${item.id}`}
                        >
                          <ChevronRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Laporan yang perlu ditindaklanjuti</h2>
              </div>
              <Link to="/pemerintah/laporan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>Laporan</th>
                    <th>Kategori</th>
                    <th>Pelapor</th>
                    <th>Status</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {reports
                    .filter((item) => item.status !== 'Selesai')
                    .slice(0, 4)
                    .map((item) => (
                      <tr key={item.id}>
                        <td>
                          <Link
                            to={`/pemerintah/laporan/${item.id}`}
                            className="table-strong"
                          >
                            {item.title}
                          </Link>
                          <small>{item.id}</small>
                        </td>
                        <td>{item.category}</td>
                        <td>{item.anonymous ? 'Warga Anonim' : item.applicantName}</td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="table-action">
                          <button
                            type="button"
                            className="icon-link"
                            aria-label={`Buka ${item.id}`}
                          >
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
    </div>
  )
}
