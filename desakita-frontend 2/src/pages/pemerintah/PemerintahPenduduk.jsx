import { useMemo, useState } from 'react'
import {
  Download,
  Plus,
  Search,
  UserRound,
  Users,
} from 'lucide-react'
import Modal from '../../components/Modal'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { village } from '../../data/mockData'
import { dateLong, number } from '../../lib/format'

const initialForm = {
  name: '',
  nik: '',
  gender: 'Laki-laki',
  birthPlace: '',
  birthDate: '',
  address: '',
  familyCard: '',
  phone: '',
  occupation: '',
}

export default function PemerintahPenduduk() {
  const { db, addResident } = useData()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [gender, setGender] = useState('Semua')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')

  const canAdd = true

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return db.residents.filter((item) => {
      const matchGender = gender === 'Semua' || item.gender === gender
      const matchQuery =
        !term ||
        [item.name, item.nik, item.familyCard, item.address, item.birthPlace].some((value) =>
          String(value).toLowerCase().includes(term),
        )
      return matchGender && matchQuery
    })
  }, [db.residents, gender, query])

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  const submit = (event) => {
    event.preventDefault()
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Basis data kependudukan desa untuk keperluan pelayanan administrasi.
            Perubahan data dilakukan oleh Pemerintah Desa.
          </p>
        </div>
        <div className="page-hero-actions">
          <button type="button" className="btn btn-secondary">
            <Download size={16} /> Ekspor data
          </button>
          {canAdd && (
            <button type="button" className="btn btn-primary">
              <Plus size={16} /> Tambah data
            </button>
          )}
        </div>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <Users size={19} />
          </span>
          <span>Total penduduk</span>
          <strong>{number(village.stats.population)}</strong>
          <small>Jiwa terdata</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-blue">
            <UserRound size={19} />
          </span>
          <span>Laki-laki</span>
          <strong>{number(Math.round(village.stats.population / 2))}</strong>
          <small>49,8% dari total</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <UserRound size={19} />
          </span>
          <span>Perempuan</span>
          <strong>{number(Math.round(village.stats.population / 2))}</strong>
          <small>50,2% dari total</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Users size={19} />
          </span>
          <span>Kepala keluarga</span>
          <strong>{number(village.stats.families)}</strong>
          <small>KK aktif</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Daftar warga</span>
            <h2>Data kependudukan desa</h2>
          </div>
          <div className="table-toolbar">
            <label className="search-input search-input-sm">
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama, NIK, atau alamat..."
              />
            </label>
            <select
              className="select-compact"
              value={gender}
              onChange={(event) => setGender(event.target.value)}
              aria-label="Filter jenis kelamin"
            >
              <option value="Semua">Semua</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
        </div>

        {filtered.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table table-hover">
                <thead>
                  <tr>
                    <th>NIK</th>
                    <th>Nama</th>
                    <th>Jenis kelamin</th>
                    <th>Tempat, tanggal lahir</th>
                    <th>Alamat</th>
                    <th>No. KK</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="table-mono">{item.nik}</span>
                      </td>
                      <td>
                        <span className="table-strong">{item.name}</span>
                        <small>{item.occupation}</small>
                      </td>
                      <td>{item.gender}</td>
                      <td>
                        {item.birthPlace}, {dateLong(item.birthDate)}
                      </td>
                      <td className="table-wrap-cell">{item.address}</td>
                      <td>
                        <span className="table-mono">{item.familyCard}</span>
                      </td>
                      <td>
                        <span className="pill pill-green">{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                Menampilkan {filtered.length} data contoh dari{' '}
                {number(village.stats.population)} penduduk terdata.
              </span>
              <span>Data contoh untuk pengembangan frontend.</span>
            </div>
          </>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Data tidak ditemukan</h3>
            <p>Coba kata kunci lain atau ubah filter jenis kelamin.</p>
          </div>
        )}
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah data penduduk"
        subtitle="Data baru akan langsung tersimpan pada daftar kependudukan desa."
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
              Batal
            </button>
            <button type="submit" form="resident-form" className="btn btn-primary">
              Simpan data
            </button>
          </>
        }
      >
        <form id="resident-form" className="auth-form" onSubmit={submit}>
          <div className="form-grid-2">
            <label className="form-field">
              <span>
                Nama lengkap <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="Sesuai KTP"
                required
              />
            </label>
            <label className="form-field">
              <span>
                NIK <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={form.nik}
                onChange={(event) =>
                  update('nik', event.target.value.replace(/\D/g, '').slice(0, 16))
                }
                placeholder="16 digit"
                required
              />
            </label>
            <label className="form-field">
              <span>Jenis kelamin</span>
              <select value={form.gender} onChange={(event) => update('gender', event.target.value)}>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </label>
            <label className="form-field">
              <span>Nomor KK</span>
              <input
                type="text"
                inputMode="numeric"
                value={form.familyCard}
                onChange={(event) =>
                  update('familyCard', event.target.value.replace(/\D/g, '').slice(0, 16))
                }
                placeholder="16 digit"
              />
            </label>
            <label className="form-field">
              <span>
                Tempat lahir <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={form.birthPlace}
                onChange={(event) => update('birthPlace', event.target.value)}
                placeholder="Contoh: Sidikalang"
              />
            </label>
            <label className="form-field">
              <span>
                Tanggal lahir <em className="required-mark">*</em>
              </span>
              <input
                type="date"
                value={form.birthDate}
                onChange={(event) => update('birthDate', event.target.value)}
              />
            </label>
            <label className="form-field">
              <span>Nomor WhatsApp</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(event) => update('phone', event.target.value)}
                placeholder="08xx-xxxx-xxxx"
              />
            </label>
            <label className="form-field">
              <span>Pekerjaan</span>
              <input
                type="text"
                value={form.occupation}
                onChange={(event) => update('occupation', event.target.value)}
                placeholder="Contoh: Petani"
              />
            </label>
          </div>
          <label className="form-field">
            <span>
              Alamat <em className="required-mark">*</em>
            </span>
            <input
              type="text"
              value={form.address}
              onChange={(event) => update('address', event.target.value)}
              placeholder="Contoh: Dusun I, RT 02/RW 01"
            />
          </label>
          {error && (
            <div className="form-alert form-alert-error" role="alert">
              {error}
            </div>
          )}
        </form>
      </Modal>
    </div>
  )
}
