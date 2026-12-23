import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import Logo from '../components/Logo'

export default function NotFound() {
  return (
    <div className="not-found">
      <Logo />
      <div className="not-found-card">
        <span className="summary-icon summary-icon-teal">
          <Compass size={24} />
        </span>
        <span className="eyebrow">404</span>
        <h1>Halaman tidak ditemukan</h1>
        <p>
          Tautan yang Anda buka mungkin sudah berubah atau tidak tersedia lagi.
          Kembali ke beranda untuk melanjutkan.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Kembali ke beranda
        </Link>
      </div>
    </div>
  )
}
