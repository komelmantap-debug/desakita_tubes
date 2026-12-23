import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { roleHome, roleLabel, useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { demoUsers } from '../../data/mockData'

const quickRoles = ['warga', 'umkm', 'staf']

export default function Login() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const finishLogin = (result) => {
    if (!result.ok) {
      setError(result.message)
      return
    }
    toast(`Selamat datang, ${result.user.name}.`)
    const next = new URLSearchParams(location.search).get('next')
    const from = location.state?.from?.pathname || next
    const home = roleHome(result.user.role)
    const allowedFrom =
      from &&
      ((result.user.role === 'warga' && from.startsWith('/warga')) ||
        (result.user.role === 'umkm' && from.startsWith('/umkm')) ||
        (result.user.role === 'staf' && from.startsWith('/pemerintah')))
    navigate(allowedFrom ? from : home, { replace: true })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    const result = password.trim()
      ? login(email, password)
      : login(demoUsers.warga.email, demoUsers.warga.password)
    setSubmitting(false)
    finishLogin(result)
  }

  const handleQuickLogin = (role) => {
    setError('')
    const account = demoUsers[role]
    finishLogin(login(account.email, account.password))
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
        <div className="auth-card">
          <div className="auth-card-head">
            <h1>Masuk</h1>
            <p>Gunakan email atau NIK yang terdaftar untuk masuk ke portal.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Email atau NIK</span>
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  type="text"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com atau NIK"
                  autoComplete="username"
                  required
                />
              </div>
            </label>
            <label className="form-field">
              <span>Kata sandi (opsional)</span>
              <div className="input-with-icon">
                <Lock size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Kosongkan untuk masuk sebagai warga"
                  autoComplete="current-password"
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

            {error && (
              <div className="form-alert form-alert-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
              {submitting ? 'Memeriksa...' : 'Masuk'}
            </button>
          </form>

          <p className="auth-switch">
            Belum punya akun? <Link to="/register">Daftar</Link>
          </p>

          <div className="auth-quick">
            <p>Atau masuk cepat sebagai:</p>
            <div className="auth-quick-grid">
              {quickRoles.map((role) => (
                <button
                  key={role}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleQuickLogin(role)}
                >
                  {roleLabel(role)}
                </button>
              ))}
            </div>
          </div>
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
