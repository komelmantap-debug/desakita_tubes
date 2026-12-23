import { Link } from 'react-router-dom'
import { roleHome, useAuth } from '../../context/AuthContext'

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="landing">
      <section className="landing-hero">
        <img
          className="landing-bg"
          src="/images/hero-lake-toba.jpg"
          alt="Pemandangan Danau Toba"
        />
        <div className="landing-shade" aria-hidden="true" />
        <div className="container landing-inner">
          <div className="landing-copy">
            <h1>
              Selamat Datang
              <br />
              di Website DesaKita
            </h1>
            <p>
              Layanan administrasi, informasi desa, dan UMKM warga Desa Tanjung
              Beringin dalam satu tempat.
            </p>
            <div className="landing-actions">
              <Link
                to={user ? roleHome(user.role) : '/login'}
                className="landing-button"
              >
                {user ? 'Buka Dashboard' : 'Masuk'}
              </Link>
            </div>
            {!user && (
              <p className="landing-register">
                Belum punya akun? <Link to="/register">Daftar</Link>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
