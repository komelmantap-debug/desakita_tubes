import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Edit3,
  Package,
  Plus,
  Power,
  Search,
  Store,
  Trash2,
} from 'lucide-react'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { getMyBusiness } from '../../lib/business'
import { rupiah } from '../../lib/format'

const categories = ['Biji Kopi', 'Bubuk Kopi', 'Minuman', 'Paket', 'Makanan', 'Hasil Tani', 'Kerajinan']
const images = [
  { src: '/images/umkm-coffee.jpg', label: 'Biji kopi' },
  { src: '/images/umkm-coffee-cup.jpg', label: 'Minuman kopi' },
  { src: '/images/umkm-palm-sugar.jpg', label: 'Gula semut' },
  { src: '/images/umkm-oranges.jpg', label: 'Jeruk' },
  { src: '/images/umkm-snack.jpg', label: 'Keripik / camilan' },
  { src: '/images/umkm-produce.jpg', label: 'Sayur / hasil tani' },
  { src: '/images/umkm-market.jpg', label: 'Paket oleh-oleh' },
]
const emptyForm = {
  name: '',
  category: 'Biji Kopi',
  price: '',
  stock: '',
  description: '',
  image: '/images/umkm-coffee.jpg',
  active: true,
}

export default function UmkmProduk() {
  const { user } = useAuth()
  const { db, addProduct, updateProduct, toggleProduct } = useData()
  const { toast } = useToast()
  const business = getMyBusiness(db, user)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [toggleTarget, setToggleTarget] = useState(null)

  if (!business) {
    return (
      <div className="panel empty-state">
        <h2>Profil usaha belum tersedia</h2>
        <p>Lengkapi profil usaha terlebih dahulu sebelum menambah produk.</p>
        <Link to="/umkm/profil" className="btn btn-primary">
          Lengkapi profil usaha
        </Link>
      </div>
    )
  }

  const products = useMemo(
    () =>
      db.products
        .filter((item) => item.businessId === business.id)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [business.id, db.products],
  )

  const filtered = products.filter((item) => {
    const matchCategory = category === 'Semua' || item.category === category
    const term = query.trim().toLowerCase()
    const matchQuery =
      !term ||
      [item.name, item.category, item.description].some((value) =>
        String(value).toLowerCase().includes(term),
      )
    return matchCategory && matchQuery
  })

  const active = products.filter((item) => item.active)
  const totalStock = active.reduce((total, item) => total + item.stock, 0)

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      stock: String(item.stock),
      description: item.description,
      image: item.image,
      active: item.active,
    })
    setError('')
    setModalOpen(true)
  }

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const save = (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 3) return setError('Nama produk minimal 3 karakter.')
    if (!Number(form.price) || Number(form.price) <= 0) return setError('Harga harus lebih dari 0.')
    if (form.stock === '' || Number(form.stock) < 0) return setError('Stok tidak boleh negatif.')
    if (form.description.trim().length < 10) {
      return setError('Deskripsi produk minimal 10 karakter.')
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
      image: form.image,
      active: form.active,
    }

    if (editing) {
      updateProduct(editing.id, payload)
      toast(`Produk “${payload.name}” berhasil diperbarui.`)
    } else {
      addProduct({ ...payload, businessId: business.id })
      toast(`Produk “${payload.name}” ditambahkan.`)
    }
    setModalOpen(false)
  }

  const confirmToggle = () => {
    if (!toggleTarget) return
    toggleProduct(toggleTarget.id)
    toast(
      toggleTarget.active
        ? `Produk “${toggleTarget.name}” dinonaktifkan dari katalog.`
        : `Produk “${toggleTarget.name}” diaktifkan kembali.`,
    )
    setToggleTarget(null)
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p>
            Kelola produk yang tampil di halaman toko Anda. Produk nonaktif tetap
            tersimpan sebagai arsip dan tidak tampil di katalog publik.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Tambah produk
        </button>
      </section>

      <div className="summary-grid summary-grid-4">
        <div className="summary-card">
          <span className="summary-icon summary-icon-teal">
            <Package size={19} />
          </span>
          <span>Total produk</span>
          <strong>{products.length}</strong>
          <small>{active.length} aktif · {products.length - active.length} nonaktif</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-green">
            <Store size={19} />
          </span>
          <span>Stok tersedia</span>
          <strong>{totalStock}</strong>
          <small>Unit dari produk aktif</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-amber">
            <Package size={19} />
          </span>
          <span>Stok menipis</span>
          <strong>{active.filter((item) => item.stock > 0 && item.stock <= 10).length}</strong>
          <small>Produk dengan stok ≤ 10</small>
        </div>
        <div className="summary-card">
          <span className="summary-icon summary-icon-red">
            <Trash2 size={19} />
          </span>
          <span>Stok habis</span>
          <strong>{active.filter((item) => item.stock === 0).length}</strong>
          <small>Perlu segera diisi</small>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head panel-head-wrap">
          <div>
            <span className="eyebrow">Daftar produk</span>
            <h2>Produk {business.name}</h2>
          </div>
          <div className="table-toolbar">
            <label className="search-input search-input-sm">
              <Search size={16} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari produk..."
              />
            </label>
            <select
              className="select-compact"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter kategori"
            >
              <option value="Semua">Semua kategori</option>
              {[...new Set(products.map((item) => item.category))].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length ? (
          <div className="table-wrap">
            <table className="data-table table-hover">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Kategori</th>
                  <th className="num">Harga</th>
                  <th className="num">Stok</th>
                  <th className="num">Terjual</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-product">
                        <img src={item.image} alt="" loading="lazy" />
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.description}</small>
                        </div>
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td className="num">{rupiah(item.price)}</td>
                    <td className="num">
                      <span className={item.stock === 0 ? 'stock-zero' : ''}>{item.stock}</span>
                    </td>
                    <td className="num">{item.sold}</td>
                    <td>
                      <StatusBadge status={item.active ? 'Aktif' : 'Nonaktif'} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-link"
                          onClick={() => openEdit(item)}
                          title="Ubah produk"
                          aria-label={`Ubah ${item.name}`}
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          className={`icon-link ${item.active ? 'icon-link-danger' : ''}`}
                          onClick={() => {
                            if (item.active) setToggleTarget(item)
                            else {
                              toggleProduct(item.id)
                              toast(`Produk “${item.name}” diaktifkan kembali.`)
                            }
                          }}
                          title={item.active ? 'Nonaktifkan produk' : 'Aktifkan produk'}
                          aria-label={item.active ? `Nonaktifkan ${item.name}` : `Aktifkan ${item.name}`}
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state empty-state-inline">
            <h3>Belum ada produk</h3>
            <p>
              {query || category !== 'Semua'
                ? 'Coba ubah filter atau kata kunci pencarian.'
                : 'Tambahkan produk pertama agar pembeli dapat melihatnya di katalog.'}
            </p>
            {!query && category === 'Semua' && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
                <Plus size={15} /> Tambah produk
              </button>
            )}
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Ubah produk' : 'Tambah produk'}
        subtitle="Harga ditulis dalam rupiah tanpa simbol."
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Batal
            </button>
            <button type="submit" form="product-form" className="btn btn-primary">
              {editing ? 'Simpan perubahan' : 'Tambah produk'}
            </button>
          </>
        }
      >
        <form id="product-form" className="auth-form" onSubmit={save}>
          <div className="form-grid-2">
            <label className="form-field">
              <span>
                Nama produk <em className="required-mark">*</em>
              </span>
              <input
                type="text"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="Contoh: Kopi Arabika Sidikalang 250g"
                required
              />
            </label>
            <label className="form-field">
              <span>Kategori</span>
              <select value={form.category} onChange={(event) => update('category', event.target.value)}>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>
                Harga (Rp) <em className="required-mark">*</em>
              </span>
              <input
                type="number"
                min="1000"
                step="1000"
                value={form.price}
                onChange={(event) => update('price', event.target.value)}
                placeholder="45000"
                required
              />
            </label>
            <label className="form-field">
              <span>
                Stok <em className="required-mark">*</em>
              </span>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(event) => update('stock', event.target.value)}
                placeholder="32"
                required
              />
            </label>
          </div>
          <label className="form-field">
            <span>
              Deskripsi <em className="required-mark">*</em>
            </span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder="Jelaskan isi, ukuran, dan keunggulan produk."
              required
            />
          </label>
          <div className="form-field">
            <span>Foto produk</span>
            <div className="image-picker image-picker-compact">
              {images.map((item) => (
                <button
                  type="button"
                  key={item.src}
                  className={`image-option ${form.image === item.src ? 'active' : ''}`}
                  onClick={() => update('image', item.src)}
                >
                  <img src={item.src} alt="" loading="lazy" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          <label className="check-field">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => update('active', event.target.checked)}
            />
            <span>Tampilkan produk di katalog publik</span>
          </label>
          {error && (
            <div className="form-alert form-alert-error" role="alert">
              {error}
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title="Nonaktifkan produk?"
        subtitle={toggleTarget ? `“${toggleTarget.name}” tidak akan tampil di katalog publik.` : ''}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setToggleTarget(null)}>
              Batal
            </button>
            <button type="button" className="btn btn-danger" onClick={confirmToggle}>
              Nonaktifkan
            </button>
          </>
        }
      >
        <p className="modal-copy">
          Riwayat penjualan dan data produk tetap tersimpan. Anda dapat mengaktifkan
          kembali produk kapan saja.
        </p>
      </Modal>
    </div>
  )
}
