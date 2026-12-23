import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Building2,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'

const accountTypes = [
  { id: 'warga', label: 'Warga', icon: UserRound },
  { id: 'umkm', label: 'Pelaku UMKM', icon: Building2 },
]

export default function Register() {
  const { register, updateProfile } = useAuth()
  const { createBusinessForOwner } = useData()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [role, setRole] = useState('warga')
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    nik: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirm: '',
    agree: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')

    if (!form.name.trim()) return setError('Nama lengkap wajib diisi.')
    if (role === 'umkm' && !form.businessName.trim()) {
      return setError('Nama usaha wajib diisi untuk akun pelaku UMKM.')
    }
    if (form.nik.replace(/\D/g, '').length !== 16) {
      return setError('NIK harus terdiri dari 16 digit angka.')
    }
    if (form.password.length < 8) {
      return setError('Kata sandi minimal 8 karakter.')
    }
    if (form.password !== form.confirm) {
      return setError('Konfirmasi kata sandi belum sama.')
    }
    if (!form.agree) {
      return setError('Centang pernyataan kebenaran data untuk melanjutkan.')
    }

    setSubmitting(true)
    const result = register({
      role,
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      nik: form.nik.replace(/\D/g, ''),
      phone: form.phone.trim(),
      address: form.address.trim(),
      businessName: role === 'umkm' ? form.businessName.trim() : undefined,
      title: role === 'umkm' ? 'Pelaku UMKM' : 'Warga Desa',
    })

    if (!result.ok) {
      setSubmitting(false)
      setError(result.message)
      return
    }

    if (role === 'umkm') {
      const businessId = createBusinessForOwner({
        ...result.user,
        businessName: form.businessName.trim(),
      })
      updateProfile({ businessId })
      toast('Akun UMKM dibuat. Profil usaha Anda menunggu verifikasi Pemerintah Desa.')
      navigate('/umkm/dashboard', { replace: true })
    } else {
      toast('Akun warga berhasil dibuat. Selamat datang di DesaKita.')
      navigate('/warga', { replace: true })
    }
  }

  return (
    <div className="auth-page">
      <img
        className="auth-bg"
        src="/images/hero-lake-toba.jpg"
        alt="Pemandangan Danau Toba"
      />
      <div className="auth-shade" aria-hidden="true" />
      <header className="auth-header">
        <Link to="/" className="auth-brand">
          DesaKita
        </Link>
        <Link to="/" className="auth-back">
          Kembali ke Beranda
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-card auth-card-wide">
          <div className="auth-card-head">
            <h1>Daftar Akun Baru</h1>
            <p>Isi data di bawah untuk membuat akun.</p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Jenis akun">
            {accountTypes.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={role === item.id}
                  className={role === item.id ? 'active' : ''}
                  onClick={() => {
                    setRole(item.id)
                    setError('')
                  }}
                >
                  <Icon size={15} /> {item.label}
                </button>
              )
            })}
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-grid-2">
              <label className="form-field">
                <span>{role === 'umkm' ? 'Nama pemilik' : 'Nama lengkap'}</span>
                <div className="input-with-icon">
                  <UserRound size={16} />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    placeholder="Sesuai KTP"
                    autoComplete="name"
                    required
                  />
                </div>
              </label>
              <label className="form-field">
                <span>NIK</span>
                <div className="input-with-icon">
                  <IdCard size={16} />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={form.nik}
                    onChange={(event) =>
                      update('nik', event.target.value.replace(/\D/g, '').slice(0, 16))
                    }
                    placeholder="16 digit NIK"
                    required
                  />
                </div>
              </label>
            </div>

            {role === 'umkm' && (
              <label className="form-field">
                <span>Nama usaha</span>
                <div className="input-with-icon">
                  <Building2 size={16} />
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(event) => update('businessName', event.target.value)}
                    placeholder="Contoh: Kopi Tanjung"
                    required
                  />
                </div>
              </label>
            )}

            <div className="form-grid-2">
              <label className="form-field">
                <span>Email</span>
                <div className="input-with-icon">
                  <Mail size={16} />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => update('email', event.target.value)}
                    placeholder="nama@email.com"
                    autoComplete="email"
                    required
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
                    placeholder="08xx-xxxx-xxxx"
                    autoComplete="tel"
                    required
                  />
                </div>
              </label>
            </div>

            <label className="form-field">
              <span>Alamat / dusun</span>
              <div className="input-with-icon">
                <MapPin size={16} />
                <input
                  type="text"
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  placeholder="Contoh: Dusun I, RT 02/RW 01"
                />
              </div>
            </label>

            <div className="form-grid-2">
              <label className="form-field">
                <span>Kata sandi</span>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(event) => update('password', event.target.value)}
                    placeholder="Min. 8 karakter"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="input-action"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
              <label className="form-field">
                <span>Ulangi kata sandi</span>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.confirm}
                    onChange={(event) => update('confirm', event.target.value)}
                    placeholder="Ketik ulang kata sandi"
                    autoComplete="new-password"
                    required
                  />
                </div>
              </label>
            </div>

            <label className="check-field check-field-block">
              <input
                type="checkbox"
                checked={form.agree}
                onChange={(event) => update('agree', event.target.checked)}
              />
              <span>Saya menyatakan data yang diisi sudah benar.</span>
            </label>

            {error && (
              <div className="form-alert form-alert-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
              {submitting ? 'Membuat akun...' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="auth-switch">
            Sudah punya akun? <Link to="/login">Masuk</Link>
          </p>
        </div>
      </main>

      <footer className="auth-footer">
        <p>© 2026 DesaKita. Membangun Bersama.</p>
        <div className="auth-footer-links">
          <Link to="/tentang">Tentang</Link>
          <Link to="/tentang#kontak">Kontak Kami</Link>
        </div>
      </footer>
    </div>
  )
}
