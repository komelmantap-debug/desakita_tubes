import { Link } from 'react-router-dom'

export default function Logo({ light = false, compact = false, plain = false }) {
  return (
    <Link
      to="/"
      className={`brand ${light ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''} ${plain ? 'brand-plain' : ''}`}
      aria-label="DesaKita — kembali ke beranda"
    >
      {!plain && (
        <span className="brand-mark" aria-hidden="true">
          <img
            src="/images/logo-desakita.png"
            alt=""
            width="38"
            height="38"
            draggable="false"
          />
        </span>
      )}
      {!compact && (
        <span className="brand-copy">
          <strong>DesaKita</strong>
          {!plain && <small>Tanjung Beringin · Dairi</small>}
        </span>
      )}
    </Link>
  )
}
