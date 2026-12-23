# DesaKita — Frontend

Frontend portal pelayanan publik digital terpadu **Desa Tanjung Beringin, Kabupaten Dairi**. Dibangun dengan React JS (Vite) berdasarkan skenario use case dan desain pada folder `Refrensi/` dan `Desain/`.

> Status: **frontend React saja**. Tidak ada backend dan tidak ada penyimpanan permanen. Seluruh data dummy dan perubahan pengguna hanya ada di memori browser dan kembali ke data contoh saat halaman dimuat ulang.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

Build produksi:

```bash
npm run build
npm run preview
```

## Akun demo

Halaman login dapat memakai akun demo berikut, atau langsung klik tombol "masuk cepat" per peran tanpa perlu daftar:

| Peran | Email | Kata sandi |
|---|---|---|
| Warga | `warga@desakita.id` | `warga1234` |
| Pelaku UMKM | `umkm@desakita.id` | `umkm1234` |
| Pemerintah Desa | `staf@desakita.id` | `staf1234` |

Passphrase tanda tangan digital demo: `desakita2026`.

Tampilan pemerintah desa tersedia sebagai halaman terpisah di `/pemerintah` (atau `/pemerintah.html`) dan dapat dibuka langsung tanpa login. Halaman ini hanya tampilan: data dummy dimuat di memori, tidak disimpan ke browser, dan tidak memanggil backend. Halaman pemerintah memakai satu peran terpadu, yaitu Pemerintah Desa.

## Cakupan halaman

### Publik
- `/` — beranda, hero foto Danau Toba, statistik desa, layanan, berita, UMKM, APBDes, profil singkat.
- `/berita`, `/berita/:slug` — daftar dan detail berita/pengumuman.
- `/katalog`, `/katalog/:id` — katalog UMKM terverifikasi, filter kategori, detail usaha, tombol WhatsApp.
- `/transparansi` — ringkasan APBDes, grafik serapan, rincian pendapatan/belanja.
- `/tentang` — profil, visi-misi, pelayanan, kontak desa.
- `/login` — masuk memakai email/NIK atau tombol masuk cepat per peran.
- `/register` — registrasi akun warga/UMKM (data sesi, tanpa backend).

### Warga (`/warga`)
- Dashboard ringkasan pengajuan, aspirasi, dan berita.
- Layanan Administrasi: SKU, SKD, SKTM, validasi berkas JPG/PNG/PDF maksimal 2 MB.
- Lacak pengajuan dan detail timeline, unggah perbaikan, unduh surat PDF.
- Formulir aspirasi/laporan, riwayat, status, dan tanggapan resmi.
- Profil, data kependudukan, notifikasi, reset data demo.

### Pemerintah Desa (`/pemerintah`)
- Satu dashboard dan satu peran terpadu Pemerintah Desa.
- Layanan Publik: verifikasi berkas, permintaan perbaikan, persetujuan dan tanda tangan elektronik surat.
- Aspirasi Masyarakat: disposisi ke bidang, tanggapan resmi, perubahan status.
- Manajemen UMKM: verifikasi/tolak pengajuan usaha.
- Transparansi Anggaran: edit draf APBDes, pengajuan publikasi, persetujuan publikasi.
- Data Penduduk: pencarian, filter, tambah data contoh.
- Konten & Profil Desa: kelola berita/pengumuman, terbitkan/nonaktifkan, editor dengan pratinjau.

### Pelaku UMKM (`/umkm`)
- Dashboard pesanan, stok menipis, produk terlaris, kelengkapan profil.
- Manajemen produk: tambah, ubah, aktif/nonaktifkan, sinkron ke katalog publik.
- Manajemen pesanan: konfirmasi, kirim, selesaikan.
- Laporan penjualan: filter periode, grafik, ekspor CSV/PDF.
- Profil bisnis: edit identitas, kontak, jam operasional, media.
- Notifikasi.

## Struktur

```
src/
  components/      Layout publik, app shell, modal, status badge, upload
  context/         Auth, data aplikasi (dummy di memori), toast
  data/            Data contoh: pengajuan, aspirasi, berita, UMKM, APBDes, penduduk
  lib/             Format tanggal/rupiah, helper usaha, generator PDF surat
  pages/
    public/        Halaman publik
    auth/          Login & registrasi
    warga/         Portal warga
    pemerintah/    Portal pemerintah desa
    umkm/          Portal pelaku UMKM
  styles/          Base, public, portal
```

## Deploy ke Vercel

1. Import repositori ke Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. `vercel.json` sudah berisi rewrite SPA agar rute seperti `/berita/:slug` dan `/warga/pengajuan/:id` tidak 404 saat di-refresh.

## Catatan aset

- Foto Danau Toba dan Kabupaten Dairi: Wikimedia Commons (`Lake_Toba_and_the_surrounding_hills.jpg`, `Kabupaten_Dairi,_Sumatra_Utara_(01).jpg`).
- Foto berita, produk, dan suasana: Unsplash.
- Semua data nama, NIK, alamat, nominal anggaran, dan transaksi adalah data contoh untuk pengembangan.
