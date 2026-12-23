const TONES = {
  'Menunggu Verifikasi': 'warning',
  'Perlu Perbaikan': 'danger',
  Terverifikasi: 'info',
  Disetujui: 'success',
  Ditolak: 'danger',
  Terkirim: 'info',
  Diteruskan: 'warning',
  Diproses: 'warning',
  Selesai: 'success',
  Dipublikasikan: 'success',
  Draf: 'neutral',
  'Menunggu Persetujuan': 'warning',
  Terbit: 'success',
  Arsip: 'neutral',
  Aktif: 'success',
  Nonaktif: 'neutral',
  'Menunggu Pembayaran': 'warning',
  Dikirim: 'info',
  Dibatalkan: 'danger',
  'Menunggu Persetujuan Publikasi': 'warning',
}

export default function StatusBadge({ status, tone }) {
  return (
    <span className={`status-badge status-${tone || TONES[status] || 'neutral'}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  )
}
