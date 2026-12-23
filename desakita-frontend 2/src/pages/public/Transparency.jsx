import { useMemo, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Printer,
  ReceiptText,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { dateLong, percent, rupiah } from '../../lib/format'

function BudgetBars({ title, items, tone = 'teal' }) {
  const max = Math.max(...items.map((item) => item.anggaran), 1)
  return (
    <div className="budget-panel">
      <div className="budget-panel-head">
        <div>
          <span className="eyebrow">{title}</span>
          <h3>Rincian per kategori</h3>
        </div>
        <span className="budget-panel-total">
          {rupiah(items.reduce((total, item) => total + item.anggaran, 0), true)}
        </span>
      </div>
      <div className="budget-bar-list">
        {items.map((item) => {
          const width = (item.anggaran / max) * 100
          const realization = item.anggaran
            ? Math.min(100, (item.realisasi / item.anggaran) * 100)
            : 0
          return (
            <div className="budget-bar-row" key={item.id}>
              <div className="budget-bar-label">
                <span>{item.label}</span>
                <strong>{percent(realization, 0)}</strong>
              </div>
              <div className={`budget-bar budget-bar-${tone}`}>
                <span style={{ width: `${width}%` }}>
                  <em style={{ width: `${realization}%` }} />
                </span>
              </div>
              <div className="budget-bar-values">
                <span>Anggaran {rupiah(item.anggaran, true)}</span>
                <span>Realisasi {rupiah(item.realisasi, true)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BudgetTable({ title, items }) {
  return (
    <div className="budget-table-card">
      <div className="budget-table-head">
        <h3>{title}</h3>
        <span>{items.length} kategori</span>
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Kategori</th>
              <th className="num">Anggaran</th>
              <th className="num">Realisasi</th>
              <th className="num">Sisa</th>
              <th className="num">Serapan</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const pct = item.anggaran ? (item.realisasi / item.anggaran) * 100 : 0
              return (
                <tr key={item.id}>
                  <td>{item.label}</td>
                  <td className="num">{rupiah(item.anggaran)}</td>
                  <td className="num">{rupiah(item.realisasi)}</td>
                  <td className="num">{rupiah(item.anggaran - item.realisasi)}</td>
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
              <td className="num">{rupiah(items.reduce((t, i) => t + i.anggaran, 0))}</td>
              <td className="num">{rupiah(items.reduce((t, i) => t + i.realisasi, 0))}</td>
              <td className="num">
                {rupiah(
                  items.reduce((t, i) => t + i.anggaran - i.realisasi, 0),
                )}
              </td>
              <td className="num">
                {percent(
                  (items.reduce((t, i) => t + i.realisasi, 0) /
                    Math.max(1, items.reduce((t, i) => t + i.anggaran, 0))) *
                    100,
                  0,
                )}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

export default function Transparency() {
  const { db } = useData()
  const published = useMemo(
    () =>
      db.budgets
        .filter((item) => item.status === 'Dipublikasikan')
        .sort((a, b) => Number(b.period) - Number(a.period)),
    [db.budgets],
  )
  const [period, setPeriod] = useState(published[0]?.period || '2026')
  const budget = published.find((item) => item.period === period) || published[0]

  if (!budget) {
    return (
      <div className="page">
        <div className="container empty-state section">
          <h2>Laporan APBDes belum tersedia</h2>
          <p>Pemerintah desa belum mempublikasikan laporan anggaran.</p>
        </div>
      </div>
    )
  }

  const incomePct = (budget.realisasiPendapatan / budget.totalPendapatan) * 100
  const expensePct = (budget.realisasiBelanja / budget.totalBelanja) * 100
  const surplus = budget.totalPendapatan - budget.totalBelanja

  return (
    <div className="page transparency-page">
      <section className="page-hero page-hero-cream">
        <div className="container">
          <div className="page-hero-row">
            <div>
              <h1>APBDes {budget.period}</h1>
              <p>
                Ringkasan Anggaran Pendapatan dan Belanja Desa Tanjung Beringin.
                Angka realisasi diperbarui setiap triwulan.
              </p>
            </div>
            <div className="page-hero-actions">
              <label className="select-input">
                <CalendarDays size={16} />
                <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                  {published.map((item) => (
                    <option key={item.id} value={item.period}>
                      Tahun anggaran {item.period}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => window.print()}
              >
                <Printer size={16} /> Cetak ringkasan
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="summary-grid summary-grid-4">
            <div className="summary-card">
              <span className="summary-icon summary-icon-teal">
                <TrendingUp size={19} />
              </span>
              <span>Total pendapatan</span>
              <strong>{rupiah(budget.totalPendapatan)}</strong>
              <small>
                <ArrowUpRight size={13} /> Terealisasi {percent(incomePct, 1)}
              </small>
            </div>
            <div className="summary-card">
              <span className="summary-icon summary-icon-amber">
                <ReceiptText size={19} />
              </span>
              <span>Total belanja</span>
              <strong>{rupiah(budget.totalBelanja)}</strong>
              <small>
                <ArrowDownRight size={13} /> Terealisasi {percent(expensePct, 1)}
              </small>
            </div>
            <div className="summary-card">
              <span className="summary-icon summary-icon-green">
                <Wallet size={19} />
              </span>
              <span>Realisasi belanja</span>
              <strong>{rupiah(budget.realisasiBelanja)}</strong>
              <small>Sisa {rupiah(budget.totalBelanja - budget.realisasiBelanja)}</small>
            </div>
            <div className="summary-card">
              <span className="summary-icon summary-icon-blue">
                <CircleDollarSign size={19} />
              </span>
              <span>Surplus anggaran</span>
              <strong>{rupiah(surplus)}</strong>
              <small>Pendapatan dikurangi belanja</small>
            </div>
          </div>

          <div className="transparency-note">
            <ShieldCheck size={18} />
            <p>
              Laporan ini dipublikasikan pada {dateLong(budget.publishedAt)} dan
              terakhir diperbarui {dateLong(budget.updatedAt)}. Dokumen sumber
              tersedia di kantor desa dan dapat diminta salinannya pada jam kerja.
            </p>
          </div>

          <div className="budget-panels">
            <BudgetBars title="Pendapatan" items={budget.pendapatan} tone="teal" />
            <BudgetBars title="Belanja" items={budget.belanja} tone="amber" />
          </div>

          <div className="budget-tables">
            <BudgetTable title="Rincian pendapatan" items={budget.pendapatan} />
            <BudgetTable title="Rincian belanja" items={budget.belanja} />
          </div>

          <div className="budget-log">
            <span className="eyebrow">Riwayat publikasi</span>
            <div className="budget-log-list">
              {budget.logs.map((log) => (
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
          </div>
        </div>
      </section>
    </div>
  )
}
