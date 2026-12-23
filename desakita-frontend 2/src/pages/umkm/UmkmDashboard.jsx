import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  ChevronRight,
  Package,
  Plus,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { getBusinessProducts, getMyBusiness } from '../../lib/business'
import { dateTime, initials, rupiah } from '../../lib/format'

export default function UmkmDashboard() {
  const { user } = useAuth()
  const { db } = useData()
  const business = getMyBusiness(db, user)

  if (!business) {
    return (
      <div className="panel empty-state">
        <h2>Profil usaha belum tersedia</h2>
        <p>Lengkapi profil usaha terlebih dahulu untuk mulai berjualan di katalog desa.</p>
        <Link to="/umkm/profil" className="btn btn-primary">
          Lengkapi profil usaha
        </Link>
      </div>
    )
  }

  const products = getBusinessProducts(db, business.id)
  const orders = db.orders.filter((item) => item.businessId === business.id)
  const activeProducts = products.filter((item) => item.active)
  const lowStock = activeProducts.filter((item) => item.stock > 0 && item.stock <= 10)
  const outOfStock = activeProducts.filter((item) => item.stock === 0)
  const revenue = orders
    .filter((item) => item.status !== 'Dibatalkan')
    .reduce((total, item) => total + item.total, 0)
  const newOrders = orders.filter((item) =>
    ['Menunggu Pembayaran', 'Diproses'].includes(item.status),
  )
  const topProducts = [...products].sort((a, b) => b.sold - a.sold).slice(0, 4)
  const maxSold = Math.max(...topProducts.map((item) => item.sold), 1)
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4)
  const profileFields = [
    Boolean(business.name),
    business.category !== 'Belum ditentukan',
    Boolean(business.tagline),
    business.description.length > 30,
    Boolean(business.address),
    Boolean(business.whatsapp),
    business.hours?.length > 0,
  ]
  const completeness = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100,
  )

  return (
    <div className="page-stack">
      <section className="welcome-card welcome-card-umkm">
        <div>
          <span className="eyebrow eyebrow-light">
            {business.category === 'Belum ditentukan' ? 'UMKM Baru' : business.category} ·{' '}
            {business.address.split(',')[0]}
          </span>
          <h2>Selamat datang, {user.name.split(' ')[0]}.</h2>
          <p>
            Toko <strong>{business.name}</strong> menerima {newOrders.length} pesanan
            baru.
          </p>
          <div className="welcome-actions">
            <Link to="/umkm/produk" className="btn btn-light">
              <Plus size={16} /> Tambah produk
            </Link>
            <Link to="/umkm/pesanan" className="btn btn-outline-light">
              Lihat pesanan <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <Wallet size={19} />
          </span>
          <span>Pendapatan</span>
          <strong>{rupiah(revenue, true)}</strong>
          <small>Dari {orders.length} pesanan tercatat</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <ShoppingBag size={19} />
          </span>
          <span>Pesanan perlu diproses</span>
          <strong>{newOrders.length}</strong>
          <small>{orders.filter((item) => item.status === 'Menunggu Pembayaran').length} menunggu pembayaran</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Package size={19} />
          </span>
          <span>Produk aktif</span>
          <strong>{activeProducts.length}</strong>
          <small>{products.length} produk terdaftar</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <TrendingUp size={19} />
          </span>
          <span>Produk terjual</span>
          <strong>{products.reduce((total, item) => total + item.sold, 0)}</strong>
          <small>Total unit terjual</small>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Pesanan terbaru</h2>
              </div>
              <Link to="/umkm/pesanan" className="text-link">
                Lihat semua <ArrowRight size={15} />
              </Link>
            </div>
            {recentOrders.length ? (
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>ID pesanan</th>
                    <th>Pelanggan</th>
                    <th>Produk</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th aria-label="Aksi" />
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link to="/umkm/pesanan" className="table-id">
                          #{order.id}
                        </Link>
                        <small>{dateTime(order.date)}</small>
                      </td>
                      <td>{order.customer}</td>
                      <td className="table-wrap-cell">
                        {order.product} <small>(x{order.qty})</small>
                      </td>
                      <td>{rupiah(order.total)}</td>
                      <td>
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="table-action">
                        <Link to="/umkm/pesanan" className="icon-link" aria-label="Buka pesanan">
                          <ChevronRight size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            ) : (
              <div className="empty-inline">
                <p>Belum ada pesanan masuk untuk usaha ini.</p>
                <Link to="/umkm/produk" className="btn btn-primary btn-sm">
                  Atur produk
                </Link>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Produk paling laku</h2>
              </div>
              <Link to="/umkm/laporan" className="text-link">
                Laporan penjualan <BarChart3 size={15} />
              </Link>
            </div>
            {topProducts.length ? (
              <div className="top-product-list">
                {topProducts.map((product) => (
                  <div className="top-product" key={product.id}>
                    <img src={product.image} alt="" loading="lazy" />
                    <div className="top-product-copy">
                      <div>
                        <strong>{product.name}</strong>
                        <small>{rupiah(product.price)} · stok {product.stock}</small>
                      </div>
                      <div className="top-product-bar">
                        <span style={{ width: `${(product.sold / maxSold) * 100}%` }} />
                      </div>
                    </div>
                    <span className="top-product-sold">{product.sold} terjual</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-inline">
                <p>Belum ada produk yang dijual. Tambahkan produk pertama Anda.</p>
                <Link to="/umkm/produk" className="btn btn-primary btn-sm">
                  Tambah produk
                </Link>
              </div>
            )}
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Profil bisnis</h2>
              </div>
              <Link to="/umkm/profil" className="icon-link" aria-label="Ubah profil">
                <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="side-business">
              <img src={business.image} alt="" loading="lazy" />
              <div>
                <strong>{business.name}</strong>
                <small>{business.ownerName}</small>
              </div>
              <BadgeCheck size={17} />
            </div>
            <div className="profile-progress">
              <div>
                <span>Kelengkapan profil</span>
                <strong>{completeness}%</strong>
              </div>
              <div className="budget-mini-bar">
                <span style={{ width: `${completeness}%` }} />
              </div>
              <small>
                {completeness === 100
                  ? 'Profil usaha sudah lengkap dan siap ditinjau Pemerintah Desa.'
                  : 'Lengkapi kategori, kontak, dan jam operasional agar pembeli lebih percaya.'}
              </small>
            </div>
            {business.status === 'Terverifikasi' ? (
              <Link to={`/katalog/${business.id}`} className="btn btn-secondary btn-block btn-sm">
                Lihat profil publik <ArrowUpRight size={14} />
              </Link>
            ) : (
              <span className="pill pill-amber">Menunggu verifikasi desa</span>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Perlu segera diisi</h2>
              </div>
              <Link to="/umkm/produk" className="text-link">
                Kelola
              </Link>
            </div>
            {lowStock.length || outOfStock.length ? (
              <div className="stock-alert-list">
                {[...outOfStock, ...lowStock].slice(0, 4).map((item) => (
                  <Link to="/umkm/produk" className="stock-alert" key={item.id}>
                    <span className={`stock-dot ${item.stock === 0 ? 'danger' : 'warning'}`} />
                    <div>
                      <strong>{item.name}</strong>
                      <small>
                        {item.stock === 0 ? 'Stok habis' : `Sisa ${item.stock} unit`}
                      </small>
                    </div>
                    <ChevronRight size={16} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="muted-copy">Semua stok produk masih aman.</p>
            )}
          </section>

          <section className="help-card help-card-umkm">
            <div className="help-card-icon">
              <Store size={20} />
            </div>
            <h3>Katalog publik</h3>
            <p>
              Produk yang aktif akan tampil di katalog publik setelah usaha Anda
              terverifikasi oleh Pemerintah Desa.
            </p>
            <Link to="/umkm/produk" className="text-link">
              Atur produk <ArrowRight size={14} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
