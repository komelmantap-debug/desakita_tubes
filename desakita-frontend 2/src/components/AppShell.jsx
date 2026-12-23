import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  FileSearch,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  Newspaper,
  Search,
  ShoppingBag,
  Store,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import Logo from './Logo'
import { useAuth, roleLabel } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { dateLong, initials } from '../lib/format'

const menus = {
  warga: [
    { to: '/warga', label: 'Beranda', icon: Home, end: true },
    { to: '/warga/layanan', label: 'Layanan Administrasi', icon: FileText },
    { to: '/warga/pengajuan', label: 'Lacak Pengajuan', icon: FileSearch },
    { to: '/warga/laporan', label: 'Aspirasi Saya', icon: MessageSquareWarning },
    { to: '/warga/notifikasi', label: 'Notifikasi', icon: Bell, notif: true },
    { to: '/warga/profil', label: 'Profil Saya', icon: UserRound },
  ],
  umkm: [
    { to: '/umkm/dashboard', label: 'Beranda', icon: LayoutDashboard, end: true },
    { to: '/umkm/produk', label: 'Produk', icon: Store },
    { to: '/umkm/pesanan', label: 'Pesanan', icon: ShoppingBag },
    { to: '/umkm/laporan', label: 'Laporan Penjualan', icon: BarChart3 },
    { to: '/umkm/profil', label: 'Profil Bisnis', icon: UserRound },
    { to: '/umkm/notifikasi', label: 'Notifikasi', icon: Bell, notif: true },
  ],
  staf: [
    { to: '/pemerintah', label: 'Beranda', icon: LayoutDashboard, end: true },
    { to: '/pemerintah/layanan', label: 'Layanan Publik', icon: FileCheck2 },
    { to: '/pemerintah/laporan', label: 'Aspirasi Masyarakat', icon: MessageSquareWarning },
    { to: '/pemerintah/umkm', label: 'Manajemen UMKM', icon: Store },
    { to: '/pemerintah/anggaran', label: 'Transparansi Anggaran', icon: Wallet },
    { to: '/pemerintah/penduduk', label: 'Data Penduduk', icon: Users },
    { to: '/pemerintah/konten', label: 'Konten & Profil Desa', icon: Newspaper },
    { to: '/pemerintah/notifikasi', label: 'Notifikasi', icon: Bell, notif: true },
  ],
}

function GlobalSearch({ user }) {
  const { db } = useData()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    const onClick = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (term.length < 2) return []
    const match = (...values) =>
      values.some((value) => String(value || '').toLowerCase().includes(term))

    if (user.role === 'warga') {
      const requests = db.requests
        .filter((item) => item.applicantId === user.id && match(item.id, item.letterType, item.purpose))
        .map((item) => ({
          to: `/warga/pengajuan/${item.id}`,
          title: item.id,
          meta: `Pengajuan ${item.letterType.toUpperCase()} · ${item.status}`,
          kind: 'Pengajuan',
        }))
      const reports = db.reports
        .filter((item) => item.applicantId === user.id && match(item.id, item.title, item.category))
        .map((item) => ({
          to: `/warga/laporan/${item.id}`,
          title: item.title,
          meta: `${item.id} · ${item.status}`,
          kind: 'Aspirasi',
        }))
      const news = db.news
        .filter((item) => item.status === 'Terbit' && match(item.title, item.category))
        .map((item) => ({
          to: `/berita/${item.slug}`,
          title: item.title,
          meta: `Berita · ${item.category}`,
          kind: 'Berita',
        }))
      return [...requests, ...reports, ...news].slice(0, 6)
    }

    if (user.role === 'umkm') {
      const products = db.products
        .filter((item) => item.businessId === (user.businessId || 'b-kopi') && match(item.name, item.category))
        .map((item) => ({
          to: '/umkm/produk',
          title: item.name,
          meta: `Produk · stok ${item.stock}`,
          kind: 'Produk',
        }))
      const orders = db.orders
        .filter(
          (item) =>
            item.businessId === (user.businessId || 'b-kopi') &&
            match(item.id, item.customer, item.product),
        )
        .map((item) => ({
          to: '/umkm/pesanan',
          title: `${item.id} — ${item.customer}`,
          meta: `${item.product} · ${item.status}`,
          kind: 'Pesanan',
        }))
      return [...products, ...orders].slice(0, 6)
    }

    const requests = db.requests
      .filter((item) => match(item.id, item.applicantName, item.letterType, item.status))
      .map((item) => ({
        to: `/pemerintah/layanan/${item.id}`,
        title: `${item.id} — ${item.applicantName}`,
        meta: `${item.letterType.toUpperCase()} · ${item.status}`,
        kind: 'Pengajuan',
      }))
    const reports = db.reports
      .filter((item) => match(item.id, item.title, item.category, item.applicantName))
      .map((item) => ({
        to: `/pemerintah/laporan/${item.id}`,
        title: item.title,
        meta: `${item.id} · ${item.status}`,
        kind: 'Laporan',
      }))
    const businesses = db.businesses
      .filter((item) => match(item.name, item.ownerName, item.category))
      .map((item) => ({
        to: `/pemerintah/umkm/${item.id}`,
        title: item.name,
        meta: `${item.category} · ${item.status}`,
        kind: 'UMKM',
      }))
    const news = db.news
      .filter((item) => match(item.title, item.category))
      .map((item) => ({
        to: '/pemerintah/konten',
        title: item.title,
        meta: `Konten · ${item.status}`,
        kind: 'Konten',
      }))
    return [...requests, ...reports, ...businesses, ...news].slice(0, 6)
  }, [db, query, user])

  const placeholder =
    user.role === 'warga'
      ? 'Cari pengajuan atau aspirasi...'
      : user.role === 'umkm'
        ? 'Cari produk, pesanan, pembeli...'
        : 'Cari pengajuan, laporan, UMKM...'

  return (
    <div className="global-search" ref={boxRef}>
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        value={query}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => {
          setQuery(event.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && results[0]) {
            navigate(results[0].to)
            setQuery('')
            setOpen(false)
          }
          if (event.key === 'Escape') setOpen(false)
        }}
      />
      {open && query.trim().length >= 2 && (
        <div className="search-popover">
          {results.length ? (
            results.map((item) => (
              <Link
                key={`${item.kind}-${item.title}`}
                to={item.to}
                className="search-result"
                onClick={() => {
                  setQuery('')
                  setOpen(false)
                }}
              >
                <span className="search-result-kind">{item.kind}</span>
                <span className="search-result-copy">
                  <strong>{item.title}</strong>
                  <small>{item.meta}</small>
                </span>
                <ChevronRight size={15} />
              </Link>
            ))
          ) : (
            <p className="search-empty">Tidak ada data yang cocok dengan “{query}”.</p>
          )}
        </div>
      )}
    </div>
  )
}

export default function AppShell() {
  const { user, logout, isDemo } = useAuth()
  const { db } = useData()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const menu = menus[user.role] || []
  const base = user.role === 'warga' ? '/warga' : user.role === 'umkm' ? '/umkm' : '/pemerintah'
  const unreadNotifications = db.notifications.filter(
    (item) =>
      item.audience === user.role &&
      (!item.userId || item.userId === user.id) &&
      !item.read,
  ).length
  const pageTitle = useMemo(() => {
    const sorted = [...menu].sort((a, b) => b.to.length - a.to.length)
    const found = sorted.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    )
    return found?.label || 'DesaKita'
  }, [location.pathname, menu])

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Tutup navigasi"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={`app-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="sidebar-head">
          <Logo light />
          <button
            type="button"
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="sidebar-context">
          <span>{roleLabel(user.role)}</span>
          <small>
            {user.role === 'umkm'
              ? 'Management Portal'
              : user.role === 'warga'
                ? 'Layanan Warga'
                : 'Pemerintah Desa'}
          </small>
        </div>
        <nav className="sidebar-nav" aria-label="Navigasi portal">
          {menu.map((item) => {
            const Icon = item.icon
            const badge = item.notif ? unreadNotifications : 0
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {badge > 0 && <em>{badge}</em>}
              </NavLink>
            )
          })}
        </nav>
        <div className="sidebar-foot">
          {isDemo ? (
            <a href="/" className="sidebar-public">
              <ExternalLink size={15} />
              Lihat situs publik
            </a>
          ) : (
            <Link to="/" className="sidebar-public">
              <ExternalLink size={15} />
              Lihat situs publik
            </Link>
          )}
          <div className="sidebar-user">
            <span className="avatar avatar-sm">{initials(user.name)}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.title || roleLabel(user.role)}</small>
            </div>
            {!isDemo && (
              <button
                type="button"
                className="sidebar-logout"
                onClick={handleLogout}
                aria-label="Keluar dari akun"
                title="Keluar"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <button
            type="button"
            className="topbar-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu navigasi"
          >
            <Menu size={21} />
          </button>
          <div className="topbar-title">
            <small>{roleLabel(user.role)}</small>
            <h1>{pageTitle}</h1>
          </div>
          <GlobalSearch user={user} />
          <div className="topbar-actions">
            <span className="topbar-date">{dateLong(new Date())}</span>
            <Link
              to={`${base}/notifikasi`}
              className="topbar-icon"
              aria-label={`Notifikasi, ${unreadNotifications} belum dibaca`}
            >
              <Bell size={18} />
              {unreadNotifications > 0 && <em>{unreadNotifications}</em>}
            </Link>
            <div className="topbar-user">
              <span className="avatar">{initials(user.name)}</span>
              <div>
                <strong>{user.name}</strong>
                <small>{roleLabel(user.role)}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
