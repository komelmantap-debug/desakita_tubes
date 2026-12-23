import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  Save,
  Send,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong, percent, rupiah } from '../../lib/format'

const cloneRows = (rows = []) => rows.map((row) => ({ ...row }))
const sum = (rows, key) => rows.reduce((total, row) => total + Number(row[key] || 0), 0)

export default function PemerintahAnggaran() {
  const { db, saveBudget, submitBudget, decideBudget } = useData()
  const { toast } = useToast()

  const initialPeriod = useMemo(() => {
    const draft = db.budgets.find((item) => item.status === 'Draf')
    if (draft) return draft.period
    const waiting = db.budgets.find((item) => item.status === 'Menunggu Persetujuan')
    if (waiting) return waiting.period
    return (
      db.budgets
        .filter((item) => item.status === 'Dipublikasikan')
        .sort((a, b) => Number(b.period) - Number(a.period))[0]?.period ||
      db.budgets[0]?.period
    )
  }, [db.budgets])

  const [period, setPeriod] = useState(initialPeriod)
  const budget = db.budgets.find((item) => item.period === period)
  const [pendapatan, setPendapatan] = useState(() => cloneRows(budget?.pendapatan))
  const [belanja, setBelanja] = useState(() => cloneRows(budget?.belanja))
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectNote, setRejectNote] = useState('')
  const [rejectError, setRejectError] = useState('')

  useEffect(() => {
    setPendapatan(cloneRows(budget?.pendapatan))
    setBelanja(cloneRows(budget?.belanja))
  }, [budget?.period, budget?.updatedAt])

  if (!budget) {
    return (
      <div className="panel empty-state">
        <h2>Periode anggaran tidak ditemukan</h2>
        <Link to="/pemerintah" className="btn btn-primary">
          Kembali ke beranda
        </Link>
      </div>
    )
  }

  const canEdit = budget.status === 'Draf'
  const canReview = budget.status === 'Menunggu Persetujuan'
  const totalPendapatan = sum(pendapatan, 'anggaran')
  const totalBelanja = sum(belanja, 'anggaran')
  const realisasiPendapatan = sum(pendapatan, 'realisasi')
  const realisasiBelanja = sum(belanja, 'realisasi')
  const expensePct = totalBelanja ? (realisasiBelanja / totalBelanja) * 100 : 0

  const updateRow = (type, index, field, value) => {
    const numeric = Math.max(0, Number(value) || 0)
    const setter = type === 'pendapatan' ? setPendapatan : setBelanja
    setter((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: numeric } : row,
      ),
    )
  }

  const handleSave = () => {}
  const handleSubmit = () => {}
  const handleApprove = () => {}
  const handleReject = () => {}

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Lengkapi rincian pendapatan dan belanja, simpan sebagai draf, ajukan
            publikasi, lalu setujui dan publikasikan APBDes.
          </p>
        </div>
        <div className="page-hero-actions">
          <label className="select-input">
            <CalendarDays size={16} />
            <select value={period} onChange={(event) => setPeriod(event.target.value)}>
              {[...db.budgets]
                .sort((a, b) => Number(b.period) - Number(a.period))
                .map((item) => (
                  <option key={item.id} value={item.period}>
                    Tahun anggaran {item.period}
                  </option>
                ))}
            </select>
          </label>
          <button type="button" className="btn btn-secondary">
            Lihat halaman publik <ArrowUpRight size={15} />
          </button>
        </div>
      </section>

      <div className="status-banner">
        <div>
          <span className="eyebrow">Status APBDes {budget.period}</span>
          <div className="status-banner-row">
            <StatusBadge status={budget.status} />
            <span>Terakhir diperbarui {dateLong(budget.updatedAt)}</span>
          </div>
        </div>
        <div className="status-banner-actions">
          {canEdit && (
            <>
              <button type="button" className="btn btn-secondary" onClick={handleSave}>
                <Save size={16} /> Simpan draf
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSubmit}>
                <Send size={16} /> Ajukan publikasi
              </button>
            </>
          )}
          {canReview && (
            <>
              <button type="button" className="btn btn-secondary">
                <XCircle size={16} /> Kembalikan ke draf
              </button>
              <button type="button" className="btn btn-primary" onClick={handleApprove}>
                <CheckCircle2 size={16} /> Setujui & publikasikan
              </button>
            </>
          )}
        </div>
      </div>

      {budget.status === 'Menunggu Persetujuan' && (
        <div className="form-alert form-alert-warning">
          <Clock size={18} />
          <span>
            APBDes {budget.period} sedang menunggu persetujuan. Data belum dapat
            diubah sampai ada keputusan.
          </span>
        </div>
      )}

      {budget.status === 'Dipublikasikan' && (
        <div className="form-alert form-alert-success">
          <ShieldCheck size={18} />
          <span>
            APBDes {budget.period} sudah dipublikasikan pada{' '}
            {dateLong(budget.publishedAt)} dan tampil di halaman transparansi
            publik.
          </span>
        </div>
      )}

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <Wallet size={19} />
          </span>
          <span>Total pendapatan</span>
          <strong>{rupiah(totalPendapatan)}</strong>
          <small>{pendapatan.length} kategori</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <Wallet size={19} />
          </span>
          <span>Total belanja</span>
          <strong>{rupiah(totalBelanja)}</strong>
          <small>{belanja.length} kategori</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <Wallet size={19} />
          </span>
          <span>Realisasi pendapatan</span>
          <strong>{rupiah(realisasiPendapatan)}</strong>
          <small>{percent(totalPendapatan ? (realisasiPendapatan / totalPendapatan) * 100 : 0, 1)}</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Wallet size={19} />
          </span>
          <span>Realisasi belanja</span>
          <strong>{rupiah(realisasiBelanja)}</strong>
          <small>{percent(expensePct, 1)} dari total belanja</small>
        </div>
      </div>

      {canEdit && (
        <div className="inline-note">
          <Info size={15} />
          <p>
            Nilai anggaran dan realisasi diisi dalam rupiah tanpa simbol. Realisasi
            tahun {period} dapat dikosongkan bila periode belum berjalan.
          </p>
        </div>
      )}

      <div className="budget-tables">
        {[
          { title: 'Rincian pendapatan', rows: pendapatan, type: 'pendapatan' },
          { title: 'Rincian belanja', rows: belanja, type: 'belanja' },
        ].map((section) => (
          <section className="budget-table-card" key={section.type}>
            <div className="budget-table-head">
              <h3>{section.title}</h3>
              <span>
                {canEdit
                  ? 'Dapat diedit'
                  : section.rows.length + ' kategori'}
              </span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Kategori</th>
                    <th className="num">Anggaran (Rp)</th>
                    <th className="num">Realisasi (Rp)</th>
                    <th className="num">Serapan</th>
                  </tr>
                </thead>
                <tbody>
                  {section.rows.map((row, index) => {
                    const pct = row.anggaran ? (row.realisasi / row.anggaran) * 100 : 0
                    return (
                      <tr key={row.id}>
                        <td>{row.label}</td>
                        <td className="num">
                          {canEdit ? (
                            <input
                              type="number"
                              className="table-input"
                              min="0"
                              step="1000000"
                              value={row.anggaran}
                              onChange={(event) =>
                                updateRow(section.type, index, 'anggaran', event.target.value)
                              }
                              aria-label={`Anggaran ${row.label}`}
                            />
                          ) : (
                            rupiah(row.anggaran)
                          )}
                        </td>
                        <td className="num">
                          {canEdit ? (
                            <input
                              type="number"
                              className="table-input"
                              min="0"
                              step="1000000"
                              value={row.realisasi}
                              onChange={(event) =>
                                updateRow(section.type, index, 'realisasi', event.target.value)
                              }
                              aria-label={`Realisasi ${row.label}`}
                            />
                          ) : (
                            rupiah(row.realisasi)
                          )}
                        </td>
                        <td className="num">
                          <span className="table-progress">
                            <span style={{ width: `${Math.min(100, pct)}%` }} />
                          </span>
                          <strong>{percent(pct, 0)}</strong>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td>Total</td>
                    <td className="num">{rupiah(sum(section.rows, 'anggaran'))}</td>
                    <td className="num">{rupiah(sum(section.rows, 'realisasi'))}</td>
                    <td className="num">
                      {percent(
                        sum(section.rows, 'anggaran')
                          ? (sum(section.rows, 'realisasi') /
                              sum(section.rows, 'anggaran')) *
                              100
                          : 0,
                        0,
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        ))}
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Audit</span>
            <h2>Riwayat perubahan APBDes {budget.period}</h2>
          </div>
          <span className="pill pill-soft">{budget.logs.length} catatan</span>
        </div>
        <div className="budget-log-list">
          {[...budget.logs].reverse().map((log) => (
            <div key={`${log.at}-${log.text}`} className="budget-log-item">
              <span className="budget-log-dot" />
              <div>
                <strong>{log.text}</strong>
                <small>
                  {dateLong(log.at)} · {log.by}
                </small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title={`Kembalikan APBDes ${budget.period} ke draf?`}
        subtitle="Catatan revisi akan tersimpan dan rincian anggaran dapat diperbaiki."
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
            <button type="button" className="btn btn-danger" onClick={handleReject}>
              Kembalikan ke draf
            </button>
          </>
        }
      >
        <label className="form-field">
          <span>
            Catatan revisi <em className="required-mark">*</em>
          </span>
          <textarea
            rows={4}
            value={rejectNote}
            onChange={(event) => {
              setRejectNote(event.target.value)
              setRejectError('')
            }}
            placeholder="Contoh: Realisasi belanja pembangunan belum sesuai dengan laporan bidang."
          />
        </label>
        {rejectError && (
          <div className="form-alert form-alert-error" role="alert">
            {rejectError}
          </div>
        )}
      </Modal>
    </div>
  )
}
