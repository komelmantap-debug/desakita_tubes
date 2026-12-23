import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  PackageCheck,
  Search,
  ShoppingBag,
  Truck,
  Wallet,
} from 'lucide-react'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateTime, rupiah } from '../../lib/format'

const filters = [
  'Semua',
  'Menunggu Pembayaran',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
]

export default function UmkmPesanan() {
  const { user } = useAuth()
  const { db, updateOrderStatus } = useData()
  const { toast } = useToast()
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const businessId = user.businessId || 'b-kopi'

  const orders = useMemo(
    () =>
      db.orders
        .filter((item) => item.businessId === businessId)
        .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [businessId, db.orders],
  )
  const counts = useMemo(() => {
    const map = { Semua: orders.length }
    filters.slice(1).forEach((status) => {
      map[status] = orders.filter((item) => item.status === status).length
    })
    return map
  }, [orders])

  const filtered = orders.filter((item) => {
    const matchStatus = filter === 'Semua' || item.status === filter
    const term = query.trim().toLowerCase()
    const matchQuery =
      !term ||
      [item.id, item.customer, item.product, item.status].some((value) =>
        String(value).toLowerCase().includes(term),
      )
    return matchStatus && matchQuery
  })

  const revenue = orders
    .filter((item) => item.status !== 'Dibatalkan')
    .reduce((total, item) => total + item.total, 0)

  const nextAction = (order) => {
    if (order.status === 'Menunggu Pembayaran') return { label: 'Konfirmasi', next: 'Diproses' }
    if (order.status === 'Diproses') return { label: 'Kirim', next: 'Dikirim' }
    if (order.status === 'Dikirim') return { label: 'Selesaikan', next: 'Selesai' }
    return null
  }

  const advance = (order) => {
    const action = nextAction(order)
    if (!action) return
    updateOrderStatus(order.id, action.next)
    setSelected((current) =>
      current && current.id === order.id ? { ...current, status: action.next } : current,
    )
    toast(`Pesanan #${order.id} diperbarui menjadi ${action.next}.`)
  }

  const current = selected
    ? orders.find((item) => item.id === selected.id) || selected
    : null

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Kelola dan pantau status transaksi pelanggan. Konfirmasi pembayaran,
            proses pesanan, lalu tandai selesai setelah diterima pembeli.
          </p>
        </div>
        <Link to="/umkm/laporan" className="btn btn-secondary">
          Laporan penjualan <ChevronRight size={15} />
        </Link>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <ShoppingBag size={19} />
          </span>
          <span>Total pesanan</span>
          <strong>{orders.length}</strong>
          <small>Semua status</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <Clock size={19} />
          </span>
          <span>Perlu diproses</span>
          <strong>{counts['Menunggu Pembayaran'] + counts.Diproses}</strong>
          <small>{counts['Menunggu Pembayaran']} menunggu pembayaran</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <Truck size={19} />
          </span>
          <span>Sedang dikirim</span>
          <strong>{counts.Dikirim}</strong>
          <small>Menunggu diterima pembeli</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Wallet size={19} />
          </span>
          <span>Nilai pesanan</span>
          <strong>{rupiah(revenue, true)}</strong>
          <small>Tidak termasuk pesanan dibatalkan</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Daftar transaksi</span>
            <h2>Manajemen pesanan</h2>
          </div>
          <label className="search-input search-input-sm">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari ID pesanan atau nama pelanggan..."
            />
          </label>
        </div>
        <div className="filter-tabs">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? 'active' : ''}
              onClick={() => setFilter(item)}
            >
              {item} <span>{counts[item]}</span>
            </button>
          ))}
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table table-hover">
              <thead>
                <tr>
                  <th>ID pesanan</th>
                  <th>Tanggal</th>
                  <th>Pelanggan</th>
                  <th>Produk</th>
                  <th className="num">Total</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const action = nextAction(order)
                  return (
                    <tr key={order.id}>
                      <td>
                        <button
                          type="button"
                          className="table-id table-id-button"
                          onClick={() => setSelected(order)}
                        >
                          #{order.id}
                        </button>
                      </td>
                      <td>{dateTime(order.date)}</td>
                      <td>
                        <span className="table-strong">{order.customer}</span>
                        <small>{order.phone}</small>
                      </td>
                      <td className="table-wrap-cell">
                        {order.product} <small>(x{order.qty})</small>
                      </td>
                      <td className="num">{rupiah(order.total)}</td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                      <td>
                        <div className="table-actions">
                          {action ? (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => advance(order)}
                            >
                              {action.label}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSelected(order)}
                            >
                              Lihat
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Tidak ada pesanan</h3>
            <p>Coba ubah filter status atau kata kunci pencarian.</p>
          </div>
        )}
      </section>

      <Modal
        open={Boolean(current)}
        onClose={() => setSelected(null)}
        title={current ? `Pesanan #${current.id}` : 'Pesanan'}
        subtitle={current ? dateTime(current.date) : ''}
        size="md"
        footer={
          current && (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setSelected(null)}>
                Tutup
              </button>
              {nextAction(current) && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    advance(current)
                  }}
                >
                  {nextAction(current).label} pesanan
                </button>
              )}
            </>
          )
        }
      >
        {current && (
          <div className="order-detail">
            <div className="order-detail-head">
              <StatusBadge status={current.status} />
              <span>{rupiah(current.total)}</span>
            </div>
            <div className="info-grid">
              <div>
                <span>Pelanggan</span>
                <strong>{current.customer}</strong>
              </div>
              <div>
                <span>Nomor WhatsApp</span>
                <strong>{current.phone}</strong>
              </div>
              <div className="info-grid-wide">
                <span>Produk</span>
                <strong>
                  {current.product} × {current.qty}
                </strong>
              </div>
              <div className="info-grid-wide">
                <span>Catatan pembeli</span>
                <strong>{current.note || '-'}</strong>
              </div>
            </div>
            <div className="order-flow">
              {['Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Selesai'].map((step, index) => {
                const order = ['Menunggu Pembayaran', 'Diproses', 'Dikirim', 'Selesai']
                const currentIndex = order.indexOf(current.status)
                const done = currentIndex >= index
                return (
                  <div key={step} className={`order-step ${done ? 'done' : ''}`}>
                    <span>{done ? <CheckCircle2 size={14} /> : index + 1}</span>
                    <small>{step}</small>
                  </div>
                )
              })}
            </div>
            {current.status === 'Dibatalkan' && (
              <div className="form-alert form-alert-error">
                <PackageCheck size={17} />
                <span>Pesanan dibatalkan. {current.note}</span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
