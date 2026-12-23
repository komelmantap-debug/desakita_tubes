import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ScrollToTop from './components/ScrollToTop'
import NotFound from './pages/NotFound'
import Notifications from './pages/Notifications'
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

export default function PemerintahApp() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/pemerintah" replace />} />
        <Route path="/pemerintah" element={<AppShell />}>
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
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
