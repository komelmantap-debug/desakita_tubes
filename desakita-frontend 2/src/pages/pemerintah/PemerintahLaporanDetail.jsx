import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  MapPin,
  MessageSquareWarning,
  Send,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong, dateTime, formatBytes } from '../../lib/format'

const units = [
  'Bidang Pembangunan',
  'Bidang Pembinaan Kemasyarakatan',
  'Bidang Pemberdayaan Masyarakat',
  'Bidang Pemerintahan',
]

export default function PemerintahLaporanDetail() {
  const { id } = useParams()
  const { db, forwardReport, respondReport } = useData()
  const { toast } = useToast()

  const report = db.reports.find((item) => item.id === id)
  const [unit, setUnit] = useState(units[0])
  const [response, setResponse] = useState(report?.response || '')
  const [status, setStatus] = useState(
    report?.status === 'Diteruskan' ? 'Diproses' : report?.status === 'Selesai' ? 'Selesai' : 'Diproses',
  )
  const [targetDate, setTargetDate] = useState(report?.targetDate || '')
  const [error, setError] = useState('')

  if (!report) {
    return (
      <div className="panel empty-state">
        <h2>Laporan tidak ditemukan</h2>
        <p>Nomor laporan tidak tersedia dalam daftar.</p>
        <Link to="/pemerintah/laporan" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke laporan
        </Link>
      </div>
    )
  }

  const canAct = report.status !== 'Selesai'
  const lastTimeline = report.timeline[report.timeline.length - 1]

  const handleForward = () => {}
  const handleRespond = () => {}

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/pemerintah/laporan">
          <ArrowLeft size={15} /> Laporan Warga
        </Link>
        <span>/</span>
        <span>{report.id}</span>
      </div>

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
            <strong>Laporan selesai ditangani</strong>
            <p>Tanggapan resmi sudah dikirim kepada pelapor.</p>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Isi laporan</span>
                <h2>Kronologi dari pelapor</h2>
              </div>
              {report.anonymous && <span className="pill pill-soft">Anonim di publik</span>}
            </div>
            <p className="detail-prose">{report.description}</p>
            <div className="info-grid info-grid-spaced">
              <div>
                <span>
                  <UserRound size={13} /> Pelapor
                </span>
                <strong>{report.applicantName}</strong>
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
              <div>
                <span>Unit pengampu</span>
                <strong>{report.unit}</strong>
              </div>
              <div>
                <span>Target penyelesaian</span>
                <strong>{report.targetDate ? dateLong(report.targetDate) : 'Belum ditetapkan'}</strong>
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
                  <h2>Jawaban kepada pelapor</h2>
                </div>
                <span className="pill pill-teal">
                  <ShieldCheck size={13} /> Terkirim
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
                <h2>Tindak lanjut</h2>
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
            <span className="eyebrow">Tindak lanjut</span>
            {canAct && report.status === 'Terkirim' && (
              <>
                <h3>Disposisikan laporan</h3>
                <p className="aside-copy">
                  Pilih bidang yang paling sesuai dengan kategori laporan. Bidang
                  tersebut akan menindaklanjuti dan mengirim tanggapan resmi.
                </p>
                <label className="form-field">
                  <span>Bidang pengampu</span>
                  <select value={unit} onChange={(event) => setUnit(event.target.value)}>
                    {units.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>
                {error && (
                  <div className="form-alert form-alert-error" role="alert">
                    {error}
                  </div>
                )}
                <button type="button" className="btn btn-primary btn-block" onClick={handleForward}>
                  <Send size={16} /> Disposisikan
                </button>
                <div className="aside-note">
                  <Info size={15} />
                  <p>
                    Pelapor akan menerima notifikasi bahwa laporannya sudah
                    diteruskan ke bidang pengampu.
                  </p>
                </div>
              </>
            )}

            {canAct && ['Diteruskan', 'Diproses'].includes(report.status) && (
              <>
                <h3>Tulis tanggapan resmi</h3>
                <p className="aside-copy">
                  Tanggapan akan tampil pada halaman laporan warga dan dikirim
                  sebagai notifikasi. Status saat ini: {report.status}.
                </p>
                <label className="form-field">
                  <span>Status tindak lanjut</span>
                  <select value={status} onChange={(event) => setStatus(event.target.value)}>
                    <option value="Diproses">Diproses — masih ditangani</option>
                    <option value="Selesai">Selesai — sudah ditangani</option>
                  </select>
                </label>
                <label className="form-field">
                  <span>Target penyelesaian</span>
                  <input
                    type="date"
                    value={targetDate ? targetDate.slice(0, 10) : ''}
                    onChange={(event) => setTargetDate(event.target.value)}
                  />
                </label>
                <label className="form-field">
                  <span>
                    Tanggapan <em className="required-mark">*</em>
                  </span>
                  <textarea
                    rows={6}
                    value={response}
                    onChange={(event) => {
                      setResponse(event.target.value)
                      setError('')
                    }}
                    placeholder="Tuliskan tindakan yang sudah atau akan dilakukan, lokasi, dan waktu penyelesaian."
                    maxLength={1000}
                  />
                  <small>Minimal 20 karakter · {response.length}/1000</small>
                </label>
                {error && (
                  <div className="form-alert form-alert-error" role="alert">
                    {error}
                  </div>
                )}
                <button type="button" className="btn btn-primary btn-block" onClick={handleRespond}>
                  <Send size={16} /> Kirim tanggapan
                </button>
                <div className="aside-note">
                  <Info size={15} />
                  <p>
                    Tanggapan hanya dapat diubah oleh penulisnya dalam 24 jam
                    setelah dikirim.
                  </p>
                </div>
              </>
            )}

            {!canAct && (
              <>
                <h3>Ringkasan tindak lanjut</h3>
                <div className="summary-list">
                  <div>
                    <span>Status</span>
                    <strong>{report.status}</strong>
                  </div>
                  <div>
                    <span>Unit pengampu</span>
                    <strong>{report.unit}</strong>
                  </div>
                  <div>
                    <span>Pembaruan terakhir</span>
                    <strong>{dateTime(lastTimeline?.at)}</strong>
                  </div>
                  <div>
                    <span>Oleh</span>
                    <strong>{lastTimeline?.by}</strong>
                  </div>
                </div>
                <div className="aside-note">
                  <Info size={15} />
                  <p>
                    Laporan sudah selesai. Tanggapan tidak dapat ditambah kecuali laporan dibuka kembali.
                  </p>
                </div>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
