import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import PublicLayout from './components/PublicLayout'
import ScrollToTop from './components/ScrollToTop'

import About from './pages/public/About'
import BusinessDetail from './pages/public/BusinessDetail'
import Catalog from './pages/public/Catalog'
import Landing from './pages/public/Landing'
import News from './pages/public/News'
import NewsDetail from './pages/public/NewsDetail'
import Transparency from './pages/public/Transparency'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Notifications from './pages/Notifications'
import NotFound from './pages/NotFound'

import WargaDashboard from './pages/warga/WargaDashboard'
import Layanan from './pages/warga/Layanan'
import LayananForm from './pages/warga/LayananForm'
import PengajuanList from './pages/warga/PengajuanList'
import PengajuanDetail from './pages/warga/PengajuanDetail'
import Laporan from './pages/warga/Laporan'
import LaporanDetail from './pages/warga/LaporanDetail'
import Profil from './pages/warga/Profil'

import PemerintahDashboard from './pages/pemerintah/PemerintahDashboard'
import PemerintahLayanan from './pages/pemerintah/PemerintahLayanan'
import PemerintahLayananDetail from './pages/pemerintah/PemerintahLayananDetail'
import PemerintahLaporan from './pages/pemerintah/PemerintahLaporan'
import PemerintahLaporanDetail from './pages/pemerintah/PemerintahLaporanDetail'
import PemerintahUmkm from './pages/pemerintah/PemerintahUmkm'
import PemerintahUmkmDetail from './pages/pemerintah/PemerintahUmkmDetail'
import PemerintahAnggaran from './pages/pemerintah/PemerintahAnggaran'
import PemerintahPenduduk from './pages/pemerintah/PemerintahPenduduk'
import PemerintahKonten from './pages/pemerintah/PemerintahKonten'
import PemerintahKontenEditor from './pages/pemerintah/PemerintahKontenEditor'

import UmkmDashboard from './pages/umkm/UmkmDashboard'
import UmkmProduk from './pages/umkm/UmkmProduk'
import UmkmPesanan from './pages/umkm/UmkmPesanan'
import UmkmLaporan from './pages/umkm/UmkmLaporan'
import UmkmProfil from './pages/umkm/UmkmProfil'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<PublicLayout />}>
          <Route index element={<Landing />} />
          <Route path="/berita" element={<News />} />
          <Route path="/berita/:slug" element={<NewsDetail />} />
          <Route path="/katalog" element={<Catalog />} />
          <Route path="/katalog/:id" element={<BusinessDetail />} />
          <Route path="/transparansi" element={<Transparency />} />
          <Route path="/tentang" element={<About />} />
        </Route>

        <Route
          path="/warga"
          element={
            <ProtectedRoute roles={['warga']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<WargaDashboard />} />
          <Route path="layanan" element={<Layanan />} />
          <Route path="layanan/:typeId" element={<LayananForm />} />
          <Route path="pengajuan" element={<PengajuanList />} />
          <Route path="pengajuan/:id" element={<PengajuanDetail />} />
          <Route path="laporan" element={<Laporan />} />
          <Route path="laporan/:id" element={<LaporanDetail />} />
          <Route path="notifikasi" element={<Notifications />} />
          <Route path="profil" element={<Profil />} />
        </Route>

        <Route
          path="/pemerintah"
          element={
            <ProtectedRoute roles={['staf']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<PemerintahDashboard />} />
          <Route path="layanan" element={<PemerintahLayanan />} />
          <Route path="layanan/:id" element={<PemerintahLayananDetail />} />
          <Route path="laporan" element={<PemerintahLaporan />} />
          <Route path="laporan/:id" element={<PemerintahLaporanDetail />} />
          <Route path="umkm" element={<PemerintahUmkm />} />
          <Route path="umkm/:id" element={<PemerintahUmkmDetail />} />
          <Route path="anggaran" element={<PemerintahAnggaran />} />
          <Route path="penduduk" element={<PemerintahPenduduk />} />
          <Route path="konten" element={<PemerintahKonten />} />
          <Route path="konten/baru" element={<PemerintahKontenEditor />} />
          <Route path="notifikasi" element={<Notifications />} />
        </Route>

        <Route
          path="/umkm"
          element={
            <ProtectedRoute roles={['umkm']}>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/umkm/dashboard" replace />} />
          <Route path="dashboard" element={<UmkmDashboard />} />
          <Route path="produk" element={<UmkmProduk />} />
          <Route path="pesanan" element={<UmkmPesanan />} />
          <Route path="laporan" element={<UmkmLaporan />} />
          <Route path="profil" element={<UmkmProfil />} />
          <Route path="notifikasi" element={<Notifications />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
