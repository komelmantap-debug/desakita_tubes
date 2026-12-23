import { useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import Modal from '../../components/Modal'
import { useAuth, roleLabel } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong, initials } from '../../lib/format'

export default function Profil() {
  const { user, updateProfile } = useAuth()
  const { resetDemoData } = useData()
  const { toast } = useToast()
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address || '',
  })
  const [resetOpen, setResetOpen] = useState(false)

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const save = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim()) {
      toast('Nama dan email wajib diisi.', 'error')
      return
    }
    updateProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    })
    toast('Profil berhasil diperbarui.')
  }

  return (
    <div className="page-stack">
      <section className="profile-hero">
        <span className="avatar avatar-xl">{initials(user.name)}</span>
        <div>
          <span className="eyebrow">Akun warga</span>
          <h2>{user.name}</h2>
          <div className="profile-hero-meta">
            <span>
              <ShieldCheck size={14} /> {roleLabel(user.role)}
            </span>
            <span>
              <CalendarDays size={14} /> Bergabung {dateLong(user.joinedAt)}
            </span>
            <span>
              <CheckCircle2 size={14} /> Data kependudukan terverifikasi
            </span>
          </div>
        </div>
      </section>

      <div className="profile-grid">
        <div className="profile-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">Informasi pribadi</span>
                <h2>Data akun</h2>
              </div>
            </div>
            <form onSubmit={save}>
              <div className="form-grid-2">
                <label className="form-field">
                  <span>Nama lengkap</span>
                  <div className="input-with-icon">
                    <UserRound size={16} />
                    <input
                      type="text"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                    />
                  </div>
                </label>
                <label className="form-field">
                  <span>Email</span>
                  <div className="input-with-icon">
                    <Mail size={16} />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                    />
                  </div>
                </label>
                <label className="form-field">
                  <span>Nomor WhatsApp</span>
                  <div className="input-with-icon">
                    <Phone size={16} />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(event) => update('phone', event.target.value)}
                    />
                  </div>
                </label>
                <label className="form-field">
                  <span>Alamat / dusun</span>
                  <div className="input-with-icon">
                    <MapPin size={16} />
                    <input
                      type="text"
                      value={form.address}
                      onChange={(event) => update('address', event.target.value)}
                    />
                  </div>
                </label>
              </div>
              <div className="form-actions form-actions-left">
                <button type="submit" className="btn btn-primary">
                  Simpan perubahan
                </button>
              </div>
            </form>
          </section>

        </div>

        <aside className="profile-aside">
          <section className="aside-card">
            <span className="eyebrow">Data kependudukan</span>
            <h3>Terdaftar di desa</h3>
            <div className="summary-list">
              <div>
                <span>NIK</span>
                <strong>{user.nik || '-'}</strong>
              </div>
              <div>
                <span>Nomor KK</span>
                <strong>{user.familyCard || '-'}</strong>
              </div>
              <div>
                <span>Tempat, tanggal lahir</span>
                <strong>
                  {user.birthPlace || '-'}
                  {user.birthDate ? `, ${dateLong(user.birthDate)}` : ''}
                </strong>
              </div>
              <div>
                <span>Pekerjaan</span>
                <strong>{user.occupation || '-'}</strong>
              </div>
            </div>
            <div className="aside-note">
              <ShieldCheck size={15} />
              <p>
                Perubahan data kependudukan hanya dapat dilakukan oleh Pemerintah Desa
                melalui menu Data Penduduk.
              </p>
            </div>
          </section>

          <section className="aside-card">
            <h3>Data contoh</h3>
            <p className="aside-copy">
              Kembalikan data ke kondisi awal bila ingin mencoba alur dari awal.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-block btn-sm"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw size={15} /> Kembalikan data contoh
            </button>
          </section>
        </aside>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Kembalikan data contoh?"
        subtitle="Pengajuan, laporan, pesanan, dan perubahan lain akan dihapus."
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setResetOpen(false)}
            >
              Batal
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                resetDemoData()
                setResetOpen(false)
                toast('Data contoh berhasil dikembalikan.')
              }}
            >
              Ya, kembalikan
            </button>
          </>
        }
      >
        <p className="modal-copy">
          Akun yang sudah Anda daftarkan tidak ikut terhapus. Hanya data layanan
          (pengajuan, laporan, produk, pesanan, dan notifikasi) yang direset.
        </p>
      </Modal>
    </div>
  )
}
