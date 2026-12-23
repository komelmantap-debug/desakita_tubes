import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Lock,
  PenLine,
  Send,
  ShieldCheck,
  Signature,
  Upload,
  XCircle,
} from 'lucide-react'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong, dateTime, formatBytes } from '../../lib/format'
import { downloadLetterPdf } from '../../lib/pdf'

export default function PemerintahLayananDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { db, verifyRequest, requestRevision, approveRequest, rejectRequest } = useData()
  const { toast } = useToast()

  const request = db.requests.find((item) => item.id === id)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [revisionOpen, setRevisionOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [signOpen, setSignOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [passphrase, setPassphrase] = useState('')
  const [signError, setSignError] = useState('')

  if (!request) {
    return (
      <div className="panel empty-state">
        <h2>Pengajuan tidak ditemukan</h2>
        <p>Nomor pengajuan tidak tersedia dalam antrean.</p>
        <Link to="/pemerintah/layanan" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke layanan
        </Link>
      </div>
    )
  }

  const canVerify = request.status === 'Menunggu Verifikasi'
  const canSign = request.status === 'Terverifikasi'
  const lastRevision = [...request.timeline]
    .reverse()
    .find((item) => item.status === 'Perlu Perbaikan')

  const handleVerify = () => {}
  const confirmRevision = () => {}
  const confirmReject = () => {}
  const confirmSign = () => {}

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/pemerintah/layanan">
          <ArrowLeft size={15} /> Layanan Publik
        </Link>
        <span>/</span>
        <span>{request.id}</span>
      </div>

      <section className="detail-header-card">
        <div className="detail-header-main">
          <span className="pill pill-teal">{request.letterType.toUpperCase()}</span>
          <h2>{request.purpose}</h2>
          <div className="detail-header-meta">
            <span>
              <FileText size={15} /> {request.id}
            </span>
            <span>
              <FileText size={15} /> {request.applicantName}
            </span>
            <span>
              <Send size={15} /> Masuk {dateLong(request.submittedAt)}
            </span>
          </div>
        </div>
        <div className="detail-header-actions">
          <StatusBadge status={request.status} />
          {request.status === 'Disetujui' && (
            <button type="button" className="btn btn-primary">
              <Download size={16} /> Unduh surat
            </button>
          )}
        </div>
      </section>

      {request.status === 'Perlu Perbaikan' && lastRevision && (
        <div className="form-alert form-alert-warning">
          <Info size={18} />
          <div>
            <strong>Menunggu perbaikan dari warga</strong>
            <p>{lastRevision.note}</p>
          </div>
        </div>
      )}

      {request.status === 'Ditolak' && (
        <div className="form-alert form-alert-error">
          <XCircle size={18} />
          <div>
            <strong>Pengajuan ditolak</strong>
            <p>{request.rejectionReason}</p>
          </div>
        </div>
      )}

      {request.status === 'Disetujui' && (
        <div className="form-alert form-alert-success">
          <ShieldCheck size={18} />
          <div>
            <strong>Surat sudah ditandatangani secara elektronik</strong>
            <p>
              Ditandatangani {dateTime(request.signedAt)} oleh Kepala Desa. Kode
              verifikasi: <strong>{request.verificationCode}</strong>
            </p>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Data pemohon</span>
                <h2>Identitas & keperluan</h2>
              </div>
              <span className="pill pill-soft">
                <ShieldCheck size={13} /> Data kependudukan desa
              </span>
            </div>
            <div className="info-grid">
              <div>
                <span>Nama pemohon</span>
                <strong>{request.applicantName}</strong>
              </div>
              <div>
                <span>NIK</span>
                <strong>{request.nik}</strong>
              </div>
              <div>
                <span>Nomor KK</span>
                <strong>{request.familyCard}</strong>
              </div>
              <div>
                <span>Nomor WhatsApp</span>
                <strong>{request.phone}</strong>
              </div>
              <div className="info-grid-wide">
                <span>Alamat</span>
                <strong>
                  {request.address.includes('Tanjung Beringin')
                    ? request.address
                    : `${request.address}, Desa Tanjung Beringin`}
                </strong>
              </div>
              <div className="info-grid-wide">
                <span>Keperluan</span>
                <strong>{request.purpose}</strong>
              </div>
              <div className="info-grid-wide">
                <span>Keterangan tambahan</span>
                <strong>{request.notes || '-'}</strong>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Berkas pendukung</span>
                <h2>Dokumen yang diunggah</h2>
              </div>
              <span className="pill pill-soft">{request.files.length} berkas</span>
            </div>
            <div className="file-list">
              {request.files.map((file) => (
                <div className="file-row" key={`${file.name}-${file.size}`}>
                  <span className="file-row-icon">
                    <FileText size={18} />
                  </span>
                  <div>
                    <strong>{file.name}</strong>
                    <small>
                      {formatBytes(file.size)} ·{' '}
                      {file.type === 'application/pdf' ? 'PDF' : 'Gambar'}
                    </small>
                  </div>
                  <span className="pill pill-soft">Tersimpan</span>
                </div>
              ))}
            </div>
            <div className="inline-note">
              <Info size={15} />
              <p>
                Cocokkan nama, NIK, dan alamat pada berkas dengan data kependudukan
                desa sebelum memberi keputusan.
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Riwayat</span>
                <h2>Jejak verifikasi</h2>
              </div>
            </div>
            <div className="timeline">
              {request.timeline.map((item, index) => (
                <div className="timeline-item" key={`${item.status}-${item.at}`}>
                  <span
                    className={`timeline-dot timeline-${item.status.toLowerCase().replaceAll(' ', '-')}`}
                  >
                    {index === request.timeline.length - 1 ? (
                      <Check size={13} />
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
            <span className="eyebrow">Tindakan petugas</span>
            {canVerify ? (
              <>
                <h3>Verifikasi berkas</h3>
                <p className="aside-copy">
                  Periksa keaslian dan kelengkapan berkas. Jika lengkap, teruskan ke
                  Kepala Desa. Jika belum, minta perbaikan dengan catatan yang jelas.
                </p>
                <label className="form-field">
                  <span>Catatan verifikasi</span>
                  <textarea
                    rows={4}
                    value={note}
                    onChange={(event) => {
                      setNote(event.target.value)
                      setError('')
                    }}
                    placeholder="Contoh: Berkas lengkap. Data usaha sesuai dengan foto tempat usaha."
                  />
                </label>
                {error && (
                  <div className="form-alert form-alert-error" role="alert">
                    {error}
                  </div>
                )}
                <div className="action-stack">
                  <button type="button" className="btn btn-primary btn-block" onClick={handleVerify}>
                    <CheckCircle2 size={16} /> Verifikasi & teruskan
                  </button>
                  <button type="button" className="btn btn-secondary btn-block">
                    <Upload size={16} /> Minta perbaikan
                  </button>
                </div>
              </>
            ) : canSign ? (
              <>
                <h3>Persetujuan Kepala Desa</h3>
                <p className="aside-copy">
                  Pengajuan sudah diverifikasi Staf Desa. Tinjau kesesuaian isi surat
                  dengan keperluan warga sebelum menandatangani.
                </p>
                <div className="summary-list">
                  <div>
                    <span>Diverifikasi oleh</span>
                    <strong>
                      {[...request.timeline].reverse().find((item) => item.status === 'Terverifikasi')?.by || 'Staf Desa'}
                    </strong>
                  </div>
                  <div>
                    <span>Catatan staf</span>
                    <strong>
                      {[...request.timeline].reverse().find((item) => item.status === 'Terverifikasi')?.note || '-'}
                    </strong>
                  </div>
                </div>
                <div className="action-stack">
                  <button type="button" className="btn btn-primary btn-block">
                    <Signature size={16} /> Setujui & tandatangani
                  </button>
                  <button type="button" className="btn btn-secondary btn-block">
                    <XCircle size={16} /> Tolak pengajuan
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Status saat ini</h3>
                <div className="summary-list">
                  <div>
                    <span>Status</span>
                    <strong>{request.status}</strong>
                  </div>
                  <div>
                    <span>Peran Anda</span>
                    <strong>{user.title || user.role}</strong>
                  </div>
                </div>
                <div className="aside-note">
                  <Info size={15} />
                  <p>
                    {request.status === 'Menunggu Verifikasi' &&
                      'Pengajuan ini masih menunggu verifikasi Staf Desa.'}
                    {request.status === 'Terverifikasi' &&
                      'Pengajuan sudah diverifikasi dan menunggu tanda tangan Kepala Desa.'}
                    {request.status === 'Perlu Perbaikan' &&
                      'Warga sedang diminta mengunggah perbaikan berkas.'}
                    {request.status === 'Disetujui' &&
                      'Surat sudah ditandatangani dan dapat diunduh warga.'}
                    {request.status === 'Ditolak' &&
                      'Pengajuan ditolak. Warga dapat mengajukan ulang dengan berkas yang benar.'}
                  </p>
                </div>
              </>
            )}
          </section>
        </aside>
      </div>

      <Modal
        open={revisionOpen}
        onClose={() => setRevisionOpen(false)}
        title="Minta perbaikan berkas?"
        subtitle={`Warga akan menerima catatan perbaikan untuk pengajuan ${request.id}.`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRevisionOpen(false)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmRevision}>
              <Send size={15} /> Kirim permintaan
            </button>
          </>
        }
      >
        <div className="modal-quote">
          <strong>Catatan untuk warga</strong>
          <p>{note}</p>
        </div>
      </Modal>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Tolak pengajuan?"
        subtitle={`Alasan penolakan wajib diisi dan akan dikirim ke ${request.applicantName}.`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRejectOpen(false)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-danger" onClick={confirmReject}>
              Tolak pengajuan
            </button>
          </>
        }
      >
        <label className="form-field">
          <span>
            Alasan penolakan <em className="required-mark">*</em>
          </span>
          <textarea
            rows={4}
            value={rejectReason}
            onChange={(event) => {
              setRejectReason(event.target.value)
              setSignError('')
            }}
            placeholder="Contoh: Nama usaha pada foto tidak sesuai dengan keterangan."
          />
        </label>
        {signError && (
          <div className="form-alert form-alert-error" role="alert">
            {signError}
          </div>
        )}
      </Modal>

      <Modal
        open={signOpen}
        onClose={() => setSignOpen(false)}
        title="Tanda tangani surat secara elektronik"
        subtitle={`${request.letterType.toUpperCase()} untuk ${request.applicantName} · ${request.id}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSignOpen(false)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmSign}>
              <Signature size={15} /> Tandatangani
            </button>
          </>
        }
      >
        <div className="sign-panel">
          <span className="sign-icon">
            <Lock size={20} />
          </span>
          <p>
            Masukkan passphrase sertifikat tanda tangan digital Kepala Desa.
            Tindakan ini akan mengubah status menjadi <strong>Disetujui</strong>{' '}
            dan membuat kode verifikasi surat.
          </p>
        </div>
        <label className="form-field">
          <span>Passphrase</span>
          <div className="input-with-icon">
            <Lock size={16} />
            <input
              type="password"
              value={passphrase}
              onChange={(event) => {
                setPassphrase(event.target.value)
                setSignError('')
              }}
              placeholder="Masukkan passphrase"
              autoFocus
            />
          </div>
          <small>Passphrase demo: desakita2026</small>
        </label>
        {signError && (
          <div className="form-alert form-alert-error" role="alert">
            {signError}
          </div>
        )}
        <div className="inline-note">
          <PenLine size={15} />
          <p>
            Setelah ditandatangani, surat tidak dapat diubah. Warga akan menerima
            notifikasi bahwa surat sudah dapat diunduh.
          </p>
        </div>
      </Modal>
    </div>
  )
}
