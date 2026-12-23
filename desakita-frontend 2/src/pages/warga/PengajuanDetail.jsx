import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Info,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Upload,
  XCircle,
} from 'lucide-react'
import FileUpload from '../../components/FileUpload'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong, dateTime, formatBytes } from '../../lib/format'
import { downloadLetterPdf } from '../../lib/pdf'

export default function PengajuanDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { db, resubmitRequest } = useData()
  const { toast } = useToast()
  const location = useLocation()

  const request = db.requests.find(
    (item) => item.id === id && item.applicantId === user.id,
  )
  const [revisionOpen, setRevisionOpen] = useState(false)
  const [revisionFiles, setRevisionFiles] = useState({ ktp: null, kk: null, extra: null })

  if (!request) {
    return (
      <div className="panel empty-state">
        <h2>Pengajuan tidak ditemukan</h2>
        <p>Nomor pengajuan tidak sesuai atau bukan milik akun Anda.</p>
        <Link to="/warga/pengajuan" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke daftar
        </Link>
      </div>
    )
  }

  const lastRevision = [...request.timeline]
    .reverse()
    .find((item) => item.status === 'Perlu Perbaikan')
  const verified = ['Terverifikasi', 'Disetujui', 'Ditolak'].includes(request.status)
  const signed = request.status === 'Disetujui'
  const rejected = request.status === 'Ditolak'

  const openRevision = () => {
    setRevisionFiles({
      ktp: request.files[0] || null,
      kk: request.files[1] || null,
      extra: request.files[2] || null,
    })
    setRevisionOpen(true)
  }

  const submitRevision = () => {
    if (!revisionFiles.ktp || !revisionFiles.kk || !revisionFiles.extra) {
      toast('Lengkapi ketiga berkas sebelum mengirim perbaikan.', 'error')
      return
    }
    resubmitRequest(id, [revisionFiles.ktp, revisionFiles.kk, revisionFiles.extra])
    setRevisionOpen(false)
    toast('Berkas perbaikan terkirim dan menunggu verifikasi ulang.')
  }

  return (
    <div className="page-stack">
      <div className="breadcrumb">
        <Link to="/warga/pengajuan">
          <ArrowLeft size={15} /> Lacak Pengajuan
        </Link>
        <span>/</span>
        <span>{request.id}</span>
      </div>

      {location.state?.created && (
        <div className="form-alert form-alert-success">
          <CheckCircle2 size={18} />
          <span>
            Pengajuan berhasil dikirim. Simpan nomor <strong>{request.id}</strong>{' '}
            untuk memantau statusnya.
          </span>
        </div>
      )}

      <section className="detail-header-card">
        <div className="detail-header-main">
          <span className="pill pill-teal">{request.letterType.toUpperCase()}</span>
          <h2>{request.purpose}</h2>
          <div className="detail-header-meta">
            <span>
              <FileText size={15} /> {request.id}
            </span>
            <span>
              <Clock size={15} /> Dikirim {dateLong(request.submittedAt)}
            </span>
            <span>
              <MapPin size={15} /> {request.address}
            </span>
          </div>
        </div>
        <div className="detail-header-actions">
          <StatusBadge status={request.status} />
          {request.status === 'Perlu Perbaikan' && (
            <button type="button" className="btn btn-primary" onClick={openRevision}>
              <Upload size={16} /> Unggah perbaikan
            </button>
          )}
          {signed && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={async () => {
                await downloadLetterPdf(request)
                toast('Surat diunduh dalam format PDF.')
              }}
            >
              <Download size={16} /> Unduh surat
            </button>
          )}
        </div>
      </section>

      {request.status === 'Perlu Perbaikan' && lastRevision && (
        <div className="form-alert form-alert-warning">
          <Info size={18} />
          <div>
            <strong>Berkas perlu diperbaiki</strong>
            <p>{lastRevision.note}</p>
            <button type="button" className="text-link text-link-button" onClick={openRevision}>
              <RefreshCw size={14} /> Unggah ulang berkas sekarang
            </button>
          </div>
        </div>
      )}

      {rejected && (
        <div className="form-alert form-alert-error">
          <XCircle size={18} />
          <div>
            <strong>Pengajuan ditolak</strong>
            <p>{request.rejectionReason}</p>
            <Link to={`/warga/layanan/${request.letterType}`} className="text-link">
              Ajukan ulang dengan berkas yang benar
            </Link>
          </div>
        </div>
      )}

      {signed && (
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
                <h2>Informasi pengajuan</h2>
              </div>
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
                <span className="eyebrow">Berkas</span>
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
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Riwayat</span>
                <h2>Perjalanan pengajuan</h2>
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
            <span className="eyebrow">Status pengajuan</span>
            <h3>Progres layanan</h3>
            <div className="track-steps">
              <div className="track-step done">
                <span>
                  <Check size={13} />
                </span>
                <div>
                  <strong>Pengajuan dikirim</strong>
                  <small>{dateLong(request.submittedAt)}</small>
                </div>
              </div>
              <div
                className={`track-step ${
                  verified ? 'done' : request.status === 'Perlu Perbaikan' ? 'warning' : 'current'
                }`}
              >
                <span>{verified ? <Check size={13} /> : '2'}</span>
                <div>
                  <strong>Verifikasi berkas</strong>
                  <small>
                    {verified
                      ? 'Berkas sudah diperiksa Staf Desa'
                      : request.status === 'Perlu Perbaikan'
                        ? 'Menunggu perbaikan dari warga'
                        : 'Sedang diperiksa Staf Desa'}
                  </small>
                </div>
              </div>
              <div
                className={`track-step ${
                  signed ? 'done' : request.status === 'Terverifikasi' ? 'current' : rejected ? 'warning' : ''
                }`}
              >
                <span>{signed ? <Check size={13} /> : '3'}</span>
                <div>
                  <strong>Tanda tangan Kepala Desa</strong>
                  <small>
                    {signed
                      ? 'Ditandatangani secara elektronik'
                      : request.status === 'Terverifikasi'
                        ? 'Menunggu peninjauan Kepala Desa'
                        : 'Belum sampai tahap ini'}
                  </small>
                </div>
              </div>
              <div className={`track-step ${signed ? 'done' : ''}`}>
                <span>{signed ? <Check size={13} /> : '4'}</span>
                <div>
                  <strong>Surat selesai</strong>
                  <small>
                    {signed ? 'Surat dapat diunduh' : 'Menunggu proses selesai'}
                  </small>
                </div>
              </div>
            </div>
            <div className="aside-note">
              <Info size={15} />
              <p>
                Proses verifikasi dilakukan pada jam kerja. Anda akan menerima
                notifikasi setiap kali status berubah.
              </p>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        open={revisionOpen}
        onClose={() => setRevisionOpen(false)}
        title="Unggah perbaikan berkas"
        subtitle={`Perbaiki berkas untuk pengajuan ${request.id}. Berkas lain tetap tersimpan.`}
        size="md"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRevisionOpen(false)}
            >
              Batal
            </button>
            <button type="button" className="btn btn-primary" onClick={submitRevision}>
              <Upload size={16} /> Kirim perbaikan
            </button>
          </>
        }
      >
        <div className="form-alert form-alert-warning">
          <Info size={17} />
          <span>{lastRevision?.note || 'Periksa kembali kelengkapan berkas Anda.'}</span>
        </div>
        <div className="upload-stack">
          <FileUpload
            label="KTP pemohon"
            file={revisionFiles.ktp}
            onChange={(file) => setRevisionFiles((current) => ({ ...current, ktp: file }))}
          />
          <FileUpload
            label="Kartu Keluarga (KK)"
            file={revisionFiles.kk}
            onChange={(file) => setRevisionFiles((current) => ({ ...current, kk: file }))}
          />
          <FileUpload
            label="Berkas tambahan"
            file={revisionFiles.extra}
            onChange={(file) => setRevisionFiles((current) => ({ ...current, extra: file }))}
          />
        </div>
      </Modal>
    </div>
  )
}
