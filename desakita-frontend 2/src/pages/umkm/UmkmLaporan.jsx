import { useMemo, useState } from 'react'
import {
  ArrowDownToLine,
  BarChart3,
  CalendarDays,
  FileText,
  Printer,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { getBusinessProducts, getMyBusiness } from '../../lib/business'
import { dateTime, percent, rupiah } from '../../lib/format'

const monthlySales = [
  { month: 'Jul', revenue: 2100000, orders: 16 },
  { month: 'Agu', revenue: 2500000, orders: 18 },
  { month: 'Sep', revenue: 2800000, orders: 20 },
  { month: 'Okt', revenue: 3100000, orders: 22 },
  { month: 'Nov', revenue: 3500000, orders: 24 },
  { month: 'Des', revenue: 4440000, orders: 28 },
]

const ranges = [
  { id: '6', label: '6 bulan terakhir' },
  { id: '3', label: '3 bulan terakhir' },
  { id: '1', label: 'Bulan ini' },
]

export default function UmkmLaporan() {
  const { user } = useAuth()
  const { db } = useData()
  const business = getMyBusiness(db, user)
  const [range, setRange] = useState('6')

  const products = business ? getBusinessProducts(db, business.id) : []
  const businessOrders = business
    ? db.orders.filter((item) => item.businessId === business.id)
    : []
  const hasSalesData = business?.id === 'b-kopi' || businessOrders.length > 0
  const visible = monthlySales.slice(-Number(range))
  const revenue = visible.reduce((total, item) => total + item.revenue, 0)
  const ordersCount = visible.reduce((total, item) => total + item.orders, 0)
  const average = ordersCount ? revenue / ordersCount : 0
  const maxRevenue = Math.max(...monthlySales.map((item) => item.revenue), 1)
  const growth =
    visible.length > 1
      ? ((visible[visible.length - 1].revenue - visible[visible.length - 2].revenue) /
          visible[visible.length - 2].revenue) *
        100
      : 12.4

  const topProducts = useMemo(
    () => [...products].sort((a, b) => b.sold - a.sold).slice(0, 4),
    [products],
  )
  const totalSold = Math.max(
    topProducts.reduce((total, item) => total + item.sold, 0),
    1,
  )
  const topCategories = topProducts.map((item, index) => {
    const share = (item.sold / totalSold) * 100
    return {
      label: item.name,
      share,
      color: ['#0e647d', '#e6a15a', '#7aa8a1', '#c9b9a0'][index % 4],
    }
  })

  const logOrders = [...businessOrders].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  )

  if (!business) {
    return (
      <div className="panel empty-state">
        <h2>Laporan belum tersedia</h2>
        <p>Profil usaha belum terdaftar pada akun ini.</p>
      </div>
    )
  }

  if (!hasSalesData) {
    return (
      <div className="page-stack">
        <section className="page-intro">
          <div>
            <p>
              Belum ada transaksi yang tercatat untuk {business.name}. Laporan
              akan terisi otomatis setelah pesanan pertama selesai.
            </p>
          </div>
        </section>
        <div className="panel empty-state">
          <span className="summary-icon summary-icon-teal">
            <BarChart3 size={22} />
          </span>
          <h2>Belum ada data penjualan</h2>
          <p>
            Tambahkan produk dan mulai terima pesanan. Setelah ada transaksi,
            grafik pendapatan dan produk terlaris akan tampil di halaman ini.
          </p>
        </div>
      </div>
    )
  }

  const gradient = topCategories
    .reduce(
      (parts, item, index) => {
        const start = parts.cursor
        const end = start + item.share
        parts.segments.push(`${item.color} ${start}% ${end}%`)
        parts.cursor = end
        return parts
      },
      { cursor: 0, segments: [] },
    )
    .segments.join(', ')

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>Ringkasan penjualan {business.name}.</p>
        </div>
        <div className="page-hero-actions">
          <label className="select-input">
            <CalendarDays size={16} />
            <select value={range} onChange={(event) => setRange(event.target.value)}>
              {ranges.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="btn btn-secondary">
            <ArrowDownToLine size={16} /> Ekspor CSV
          </button>
          <button type="button" className="btn btn-primary">
            <FileText size={16} /> Ekspor PDF
          </button>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <Wallet size={19} />
          </span>
          <span>Total pendapatan</span>
          <strong>{rupiah(revenue)}</strong>
          <small>{ranges.find((item) => item.id === range)?.label}</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <BarChart3 size={19} />
          </span>
          <span>Total pesanan</span>
          <strong>{ordersCount}</strong>
          <small>Pesanan tercatat</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <FileText size={19} />
          </span>
          <span>Rata-rata per pesanan</span>
          <strong>{rupiah(average)}</strong>
          <small>Nilai keranjang rata-rata</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <TrendingUp size={19} />
          </span>
          <span>Pertumbuhan</span>
          <strong>{percent(growth, 1)}</strong>
          <small>Dibanding bulan sebelumnya</small>
        </div>
      </div>

      <div className="report-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Tren</span>
              <h2>Pendapatan bulanan</h2>
            </div>
            <span className="pill pill-soft">6 bulan terakhir</span>
          </div>
          <div className="revenue-chart">
            {monthlySales.map((item) => {
              const height = (item.revenue / maxRevenue) * 100
              const active = visible.some((month) => month.month === item.month)
              return (
                <div className="revenue-bar-wrap" key={item.month}>
                  <span className="revenue-value">{rupiah(item.revenue, true)}</span>
                  <div className="revenue-bar-track">
                    <div
                      className={`revenue-bar ${active ? '' : 'muted'}`}
                      style={{ height: `${height}%` }}
                      title={`${item.month}: ${rupiah(item.revenue)}`}
                    />
                  </div>
                  <span className="revenue-label">{item.month}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Komposisi</span>
              <h2>Produk terlaris</h2>
            </div>
          </div>
          <div className="donut-layout">
            <div
              className="donut-chart"
              style={{ background: `conic-gradient(${gradient})` }}
              aria-label="Komposisi produk terlaris"
            >
              <div className="donut-hole">
                <strong>{totalSold}</strong>
                <span>unit terjual</span>
              </div>
            </div>
            <div className="donut-legend">
              {topCategories.map((item) => (
                <div key={item.label}>
                  <span className="legend-dot" style={{ background: item.color }} />
                  <span className="legend-label">{item.label}</span>
                  <strong>{percent(item.share, 0)}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">Transaksi</span>
            <h2>Log penjualan terakhir</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Cetak
          </button>
        </div>
        <div className="table-wrap">
          <table className="data-table table-hover">
            <thead>
              <tr>
                <th>ID pesanan</th>
                <th>Waktu</th>
                <th>Pelanggan</th>
                <th>Produk</th>
                <th className="num">Jumlah</th>
                <th className="num">Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {logOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="table-id">#{order.id}</span>
                  </td>
                  <td>{dateTime(order.date)}</td>
                  <td>{order.customer}</td>
                  <td>{order.product}</td>
                  <td className="num">{order.qty}</td>
                  <td className="num">{rupiah(order.total)}</td>
                  <td>
                    <StatusBadge status={order.status} />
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
