export const rupiah = (value, compact = false) => {
  if (value === null || value === undefined) return '-'
  if (compact) {
    if (Math.abs(value) >= 1_000_000_000) {
      return `Rp${(value / 1_000_000_000).toLocaleString('id-ID', {
        maximumFractionDigits: 2,
      })} M`
    }
    if (Math.abs(value) >= 1_000_000) {
      return `Rp${(value / 1_000_000).toLocaleString('id-ID', {
        maximumFractionDigits: 1,
      })} jt`
    }
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export const number = (value) =>
  new Intl.NumberFormat('id-ID').format(value ?? 0)

export const percent = (value, digits = 1) =>
  `${(value ?? 0).toLocaleString('id-ID', {
    maximumFractionDigits: digits,
  })}%`

export const dateLong = (value, options = {}) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(date)
}

export const dateShort = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export const dateTime = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const timeOnly = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const relativeTime = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  const diff = Date.now() - date.getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} hari lalu`
  return dateShort(value)
}

export const initials = (name = '') =>
  name
    .replace(/^(Ir\.|H\.|Hj\.|Bpk\.|Ibu|Dr\.)\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

export const slugify = (text = '') =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const shortId = (prefix, list = []) => {
  const year = new Date().getFullYear()
  const nums = list
    .map((item) => {
      const match = String(item.id || '').match(/(\d+)$/)
      return match ? Number(match[1]) : 0
    })
    .filter((n) => n < 10000)
  const next = (nums.length ? Math.max(...nums) : 0) + 1
  return `${prefix}-${year}-${String(next).padStart(4, '0')}`
}

export const formatBytes = (bytes = 0) => {
  if (!bytes) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
