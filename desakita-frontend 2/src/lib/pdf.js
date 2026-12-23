import { letterTypes, village } from '../data/mockData'
import { dateLong } from './format'

export async function downloadLetterPdf(request) {
  const { jsPDF } = await import('jspdf')
  const type = letterTypes.find((item) => item.id === request.letterType)
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const left = 24
  const width = 162
  let y = 20

  doc.setFont('times', 'bold')
  doc.setFontSize(13)
  doc.text('PEMERINTAH KABUPATEN DAIRI', 105, y, { align: 'center' })
  y += 8
  doc.setFontSize(16)
  doc.text('DESA TANJUNG BERINGIN', 105, y, { align: 'center' })
  y += 6
  doc.setFont('times', 'normal')
  doc.setFontSize(9)
  doc.text(village.address, 105, y, { align: 'center' })
  y += 4
  doc.setLineWidth(0.8)
  doc.line(left, y, left + width, y)
  y += 2
  doc.setLineWidth(0.2)
  doc.line(left, y, left + width, y)

  y += 16
  doc.setFont('times', 'bold')
  doc.setFontSize(14)
  doc.text(`SURAT KETERANGAN ${type?.code === 'SKU' ? 'USAHA' : type?.code === 'SKD' ? 'DOMISILI' : 'TIDAK MAMPU'}`, 105, y, {
    align: 'center',
  })
  y += 6
  doc.setFont('times', 'normal')
  doc.setFontSize(10)
  doc.text(`Nomor: 470/${request.id.split('-').pop()}/DS-TB/${new Date(request.signedAt || Date.now()).getFullYear()}`, 105, y, {
    align: 'center',
  })

  y += 14
  doc.setFontSize(11)
  doc.text('Yang bertanda tangan di bawah ini, Kepala Desa Tanjung Beringin,', left, y)
  y += 6
  doc.text('dengan ini menerangkan bahwa:', left, y)
  y += 10

  const rows = [
    ['Nama', request.applicantName],
    ['NIK', request.nik],
    ['No. Kartu Keluarga', request.familyCard],
    [
      'Alamat',
      request.address.includes('Kabupaten Dairi')
        ? request.address
        : `${request.address}, Kabupaten Dairi`,
    ],
    ['Keperluan', request.purpose],
    ['Keterangan', request.notes || '-'],
  ]

  rows.forEach(([label, value]) => {
    doc.text(`${label}`, left + 2, y)
    doc.text(':', left + 48, y)
    const lines = doc.splitTextToSize(String(value), 108)
    doc.text(lines, left + 52, y)
    y += Math.max(7, lines.length * 5.5 + 2)
  })

  y += 4
  doc.text(
    'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan',
    left,
    y,
  )
  y += 6
  doc.text('sebagaimana mestinya.', left, y)

  y += 18
  const dateText = dateLong(request.signedAt || new Date(), { year: 'numeric' })
  doc.text(`Tanjung Beringin, ${dateText}`, left + width, y, { align: 'right' })
  y += 6
  doc.text('Kepala Desa Tanjung Beringin', left + width, y, { align: 'right' })
  y += 26
  doc.setFont('times', 'bold')
  doc.text('MANAHAN SIHOMBING', left + width, y, { align: 'right' })
  y += 5
  doc.setFont('times', 'normal')
  doc.setFontSize(9)
  doc.text('Ditandatangani secara elektronik', left + width, y, { align: 'right' })

  y += 18
  doc.setDrawColor(14, 100, 125)
  doc.setLineWidth(0.3)
  doc.rect(left, y, width, 16)
  doc.setFontSize(8.5)
  doc.setTextColor(14, 100, 125)
  doc.text(`Kode verifikasi: ${request.verificationCode || 'DSK-2026'}`, left + 4, y + 6)
  doc.text(
    'Dokumen ini sah tanpa tanda tangan basah. Verifikasi keabsahan di kantor desa.',
    left + 4,
    y + 11,
  )

  doc.save(`Surat-${type?.code || 'Desa'}-${request.id}.pdf`)
}
