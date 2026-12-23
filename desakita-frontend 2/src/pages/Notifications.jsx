import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  CheckCheck,
  FileText,
  MessageSquareWarning,
  Package,
  ShoppingBag,
  Store,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { relativeTime } from '../lib/format'

const icons = {
  pengajuan: FileText,
  aspirasi: MessageSquareWarning,
  anggaran: Wallet,
  umkm: Store,
  pesanan: ShoppingBag,
  produk: Package,
  umum: Bell,
}

const copyByRole = {
  warga:
    'Perubahan status pengajuan dan tanggapan aspirasi akan muncul di sini.',
  umkm: 'Pesanan baru dan status verifikasi usaha akan muncul di sini.',
  staf: 'Pengajuan surat, aspirasi warga, UMKM, dan status publikasi anggaran akan muncul di sini.',
}

export default function Notifications() {
  const { user } = useAuth()
  const { db, markNotificationRead, markAllNotificationsRead } = useData()
  const [filter, setFilter] = useState('semua')

  const notifications = useMemo(
    () =>
      db.notifications
        .filter(
          (item) =>
            item.audience === user.role &&
            (!item.userId || item.userId === user.id),
        )
        .sort((a, b) => new Date(b.at) - new Date(a.at)),
    [db.notifications, user.id, user.role],
  )
  const unread = notifications.filter((item) => !item.read)
  const filtered = filter === 'unread' ? unread : notifications

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>{copyByRole[user.role] || copyByRole.warga}</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => markAllNotificationsRead(user.role, user.id)}
          disabled={!unread.length}
        >
          <CheckCheck size={16} /> Tandai semua dibaca
        </button>
      </section>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div className="filter-tabs filter-tabs-inline">
            <button
              type="button"
              className={filter === 'semua' ? 'active' : ''}
              onClick={() => setFilter('semua')}
            >
              Semua <span>{notifications.length}</span>
            </button>
            <button
              type="button"
              className={filter === 'unread' ? 'active' : ''}
              onClick={() => setFilter('unread')}
            >
              Belum dibaca <span>{unread.length}</span>
            </button>
          </div>
        </div>

        {filtered.length ? (
          <div className="notification-list">
            {filtered.map((item) => {
              const Icon = icons[item.type] || Bell
              return (
                <Link
                  to={item.link || '#'}
                  key={item.id}
                  className={`notification-row ${item.read ? '' : 'unread'}`}
                  onClick={() => markNotificationRead(item.id)}
                >
                  <span className="notification-icon">
                    <Icon size={19} />
                  </span>
                  <div className="notification-copy">
                    <div>
                      <strong>{item.title}</strong>
                      {!item.read && <span className="unread-dot" aria-label="Belum dibaca" />}
                    </div>
                    <p>{item.body}</p>
                    <small>{relativeTime(item.at)}</small>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <span className="summary-icon summary-icon-teal">
              <Bell size={22} />
            </span>
            <h3>{filter === 'unread' ? 'Semua notifikasi sudah dibaca' : 'Belum ada notifikasi'}</h3>
            <p>
              {filter === 'unread'
                ? 'Tidak ada pesan baru yang perlu ditindaklanjuti.'
                : 'Notifikasi akan muncul setelah ada aktivitas pada akun Anda.'}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
