import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { initialDb } from '../data/mockData'
import { slugify, shortId } from '../lib/format'
import { useAuth } from './AuthContext'

const DataContext = createContext(null)

const clone = (value) => JSON.parse(JSON.stringify(value))

const makeNotification = (payload) => ({
  id: `ntf-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
  read: false,
  at: new Date().toISOString(),
  type: 'umum',
  ...payload,
})

const withNotifications = (db, payloads = []) => ({
  ...db,
  notifications: [
    ...payloads.filter(Boolean).map(makeNotification),
    ...db.notifications,
  ],
})

const updateById = (list, id, patch) =>
  list.map((item) => (item.id === id ? { ...item, ...patch } : item))

const sumBy = (list, key) =>
  list.reduce((total, item) => total + Number(item[key] || 0), 0)

const toCatalogProduct = (product) => ({
  id: `cp-${product.id}`,
  sourceProductId: product.id,
  businessId: product.businessId,
  name: product.name,
  category: product.category,
  price: product.price,
  unit: product.unit || 'unit',
  image: product.image,
  description: product.description,
  featured: false,
  updatedAt: product.updatedAt,
})

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [db, setDb] = useState(() => clone(initialDb))

  const actor = user?.name || 'Sistem'
  const now = () => new Date().toISOString()

  const submitRequest = useCallback(
    (payload) => {
      const id = shortId('PGJ', db.requests)
      const submittedAt = now()
      const request = {
        ...payload,
        id,
        submittedAt,
        status: 'Menunggu Verifikasi',
        files: payload.files || [],
        timeline: [
          {
            status: 'Menunggu Verifikasi',
            at: submittedAt,
            by: 'Sistem',
            note: 'Pengajuan diterima dan masuk antrean verifikasi.',
          },
        ],
      }
      setDb((current) => {
        const next = { ...current, requests: [request, ...current.requests] }
        return withNotifications(next, [
          {
            audience: 'warga',
            userId: payload.applicantId,
            type: 'pengajuan',
            title: 'Pengajuan berhasil dikirim',
            body: `Pengajuan ${id} sedang menunggu verifikasi Staf Desa.`,
            link: `/warga/pengajuan/${id}`,
          },
          {
            audience: 'staf',
            type: 'pengajuan',
            title: 'Pengajuan baru menunggu verifikasi',
            body: `${payload.applicantName} mengajukan ${payload.letterType.toUpperCase()}.`,
            link: `/pemerintah/layanan/${id}`,
          },
        ])
      })
      return id
    },
    [db.requests],
  )

  const verifyRequest = useCallback(
    (id, note) => {
      const at = now()
      setDb((current) => {
        const target = current.requests.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          requests: updateById(current.requests, id, {
            status: 'Terverifikasi',
            timeline: [
              ...target.timeline,
              {
                status: 'Terverifikasi',
                at,
                by: actor,
                note:
                  note?.trim() ||
                  'Berkas lengkap dan data kependudukan sesuai. Diteruskan ke Kepala Desa.',
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'staf',
            type: 'pengajuan',
            title: 'Surat menunggu tanda tangan',
            body: `${target.applicantName} — ${target.letterType.toUpperCase()} sudah terverifikasi.`,
            link: `/pemerintah/layanan/${id}`,
          },
          {
            audience: 'warga',
            userId: target.applicantId,
            type: 'pengajuan',
            title: 'Pengajuan telah diverifikasi',
            body: `Berkas ${id} sudah diperiksa Staf Desa dan diteruskan ke Kepala Desa.`,
            link: `/warga/pengajuan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const requestRevision = useCallback(
    (id, note) => {
      const at = now()
      setDb((current) => {
        const target = current.requests.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          requests: updateById(current.requests, id, {
            status: 'Perlu Perbaikan',
            timeline: [
              ...target.timeline,
              {
                status: 'Perlu Perbaikan',
                at,
                by: actor,
                note: note.trim(),
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'warga',
            userId: target.applicantId,
            type: 'pengajuan',
            title: 'Pengajuan perlu diperbaiki',
            body: `Staf Desa meminta perbaikan berkas ${id}: ${note.trim()}`,
            link: `/warga/pengajuan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const approveRequest = useCallback(
    (id) => {
      const at = now()
      setDb((current) => {
        const target = current.requests.find((item) => item.id === id)
        if (!target) return current
        const verificationCode = `DSK-${target.letterType.toUpperCase()}-${new Date().getFullYear()}-${id.split('-').pop()}`
        const next = {
          ...current,
          requests: updateById(current.requests, id, {
            status: 'Disetujui',
            signedAt: at,
            verificationCode,
            timeline: [
              ...target.timeline,
              {
                status: 'Disetujui',
                at,
                by: actor,
                note: 'Disetujui dan ditandatangani secara elektronik. Surat dapat diunduh warga.',
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'warga',
            userId: target.applicantId,
            type: 'pengajuan',
            title: 'Surat Anda sudah ditandatangani',
            body: `${target.letterType.toUpperCase()} dengan nomor ${id} sudah dapat diunduh.`,
            link: `/warga/pengajuan/${id}`,
          },
          {
            audience: 'staf',
            type: 'pengajuan',
            title: 'Surat telah ditandatangani',
            body: `${target.applicantName} — ${id} sudah disetujui Kepala Desa.`,
            link: `/pemerintah/layanan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const rejectRequest = useCallback(
    (id, reason) => {
      const at = now()
      setDb((current) => {
        const target = current.requests.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          requests: updateById(current.requests, id, {
            status: 'Ditolak',
            rejectionReason: reason.trim(),
            timeline: [
              ...target.timeline,
              {
                status: 'Ditolak',
                at,
                by: actor,
                note: reason.trim(),
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'warga',
            userId: target.applicantId,
            type: 'pengajuan',
            title: 'Pengajuan ditolak',
            body: `Pengajuan ${id} ditolak: ${reason.trim()}`,
            link: `/warga/pengajuan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const resubmitRequest = useCallback(
    (id, files) => {
      const at = now()
      setDb((current) => {
        const target = current.requests.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          requests: updateById(current.requests, id, {
            status: 'Menunggu Verifikasi',
            files,
            timeline: [
              ...target.timeline,
              {
                status: 'Menunggu Verifikasi',
                at,
                by: actor,
                note: 'Berkas perbaikan diunggah ulang dan masuk kembali ke antrean verifikasi.',
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'staf',
            type: 'pengajuan',
            title: 'Berkas perbaikan diunggah',
            body: `${target.applicantName} mengunggah ulang berkas untuk ${id}.`,
            link: `/pemerintah/layanan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const submitReport = useCallback(
    (payload) => {
      const id = shortId('ASP', db.reports)
      const submittedAt = now()
      const report = {
        ...payload,
        id,
        submittedAt,
        status: 'Terkirim',
        unit: 'Belum didisposisikan',
        targetDate: null,
        response: '',
        timeline: [
          {
            status: 'Terkirim',
            at: submittedAt,
            by: 'Sistem',
            note: 'Laporan diterima dan menunggu disposisi Staf Desa.',
          },
        ],
      }
      setDb((current) => {
        const next = { ...current, reports: [report, ...current.reports] }
        return withNotifications(next, [
          {
            audience: 'staf',
            type: 'aspirasi',
            title: 'Aspirasi baru masuk',
            body: `${payload.title} — ${payload.category}.`,
            link: `/pemerintah/laporan/${id}`,
          },
        ])
      })
      return id
    },
    [db.reports],
  )

  const forwardReport = useCallback(
    (id, unit) => {
      const at = now()
      setDb((current) => {
        const target = current.reports.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          reports: updateById(current.reports, id, {
            status: 'Diteruskan',
            unit,
            timeline: [
              ...target.timeline,
              {
                status: 'Diteruskan',
                at,
                by: actor,
                note: `Diteruskan ke ${unit} untuk ditindaklanjuti.`,
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'warga',
            userId: target.applicantId,
            type: 'aspirasi',
            title: 'Aspirasi Anda telah didisposisikan',
            body: `Laporan ${id} diteruskan ke ${unit}.`,
            link: `/warga/laporan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const respondReport = useCallback(
    (id, { response, status, targetDate }) => {
      const at = now()
      setDb((current) => {
        const target = current.reports.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          reports: updateById(current.reports, id, {
            status,
            response: response.trim(),
            targetDate: targetDate || target.targetDate,
            timeline: [
              ...target.timeline,
              {
                status,
                at,
                by: actor,
                note:
                  status === 'Selesai'
                    ? response.trim()
                    : `Tanggapan resmi dikirim. Status: ${status}.`,
              },
            ],
          }),
        }
        return withNotifications(next, [
          {
            audience: 'warga',
            userId: target.applicantId,
            type: 'aspirasi',
            title: 'Tanggapan baru untuk aspirasi Anda',
            body: `Status laporan ${id} kini ${status}. Buka halaman aspirasi untuk membaca tanggapan.`,
            link: `/warga/laporan/${id}`,
          },
        ])
      })
    },
    [actor],
  )

  const verifyBusiness = useCallback(
    (id, approve, note = '') => {
      setDb((current) => {
        const target = current.businesses.find((item) => item.id === id)
        if (!target) return current
        const next = {
          ...current,
          businesses: updateById(current.businesses, id, {
            status: approve ? 'Terverifikasi' : 'Ditolak',
            note: note.trim(),
            verifiedAt: approve ? now() : null,
          }),
        }
        return withNotifications(next, [
          {
            audience: 'umkm',
            userId: target.ownerId,
            type: 'umkm',
            title: approve ? 'Usaha Anda telah diverifikasi' : 'Pengajuan usaha perlu diperbaiki',
            body: approve
              ? `${target.name} sudah tampil di katalog publik DesaKita.`
              : `Pengajuan ${target.name} ditolak: ${note.trim()}`,
            link: '/umkm/profil',
          },
        ])
      })
    },
    [actor],
  )

  const addProduct = useCallback(
    (payload) => {
      const product = {
        ...payload,
        id: `p-${Date.now()}`,
        businessId: payload.businessId || 'b-kopi',
        sold: 0,
        active: payload.active ?? true,
        updatedAt: now(),
      }
      setDb((current) => ({
        ...current,
        products: [product, ...current.products],
        catalogProducts: product.active
          ? [toCatalogProduct(product), ...current.catalogProducts]
          : current.catalogProducts,
      }))
      return product.id
    },
    [],
  )

  const updateProduct = useCallback((id, patch) => {
    setDb((current) => {
      const existing = current.products.find((item) => item.id === id)
      if (!existing) return current
      const updated = { ...existing, ...patch, updatedAt: now() }
      const linked = current.catalogProducts.find(
        (item) => item.sourceProductId === id,
      )
      let catalogProducts
      if (updated.active) {
        catalogProducts = linked
          ? current.catalogProducts.map((item) =>
              item.sourceProductId === id
                ? { ...item, ...toCatalogProduct(updated), id: item.id }
                : item,
            )
          : [toCatalogProduct(updated), ...current.catalogProducts]
      } else {
        catalogProducts = current.catalogProducts.filter(
          (item) => item.sourceProductId !== id,
        )
      }
      return {
        ...current,
        products: updateById(current.products, id, updated),
        catalogProducts,
      }
    })
  }, [])

  const toggleProduct = useCallback((id) => {
    setDb((current) => {
      const existing = current.products.find((item) => item.id === id)
      if (!existing) return current
      const updated = {
        ...existing,
        active: !existing.active,
        updatedAt: now(),
      }
      const linked = current.catalogProducts.find(
        (item) => item.sourceProductId === id,
      )
      let catalogProducts
      if (updated.active) {
        catalogProducts = linked
          ? current.catalogProducts.map((item) =>
              item.sourceProductId === id
                ? { ...item, ...toCatalogProduct(updated), id: item.id }
                : item,
            )
          : [toCatalogProduct(updated), ...current.catalogProducts]
      } else {
        catalogProducts = current.catalogProducts.filter(
          (item) => item.sourceProductId !== id,
        )
      }
      return {
        ...current,
        products: updateById(current.products, id, updated),
        catalogProducts,
      }
    })
  }, [])

  const updateBusiness = useCallback((id, patch) => {
    setDb((current) => ({
      ...current,
      businesses: updateById(current.businesses, id, {
        ...patch,
        updatedAt: now(),
      }),
    }))
  }, [])

  const createBusinessForOwner = useCallback(
    (owner) => {
      const id = `b-${Date.now()}`
      const business = {
        id,
        slug: slugify(`${owner.businessName || owner.name}-${id}`),
        name: owner.businessName || `Usaha ${owner.name}`,
        ownerId: owner.id,
        ownerName: owner.name,
        category: 'Belum ditentukan',
        tagline: 'Profil usaha baru di DesaKita',
        description: 'Lengkapi deskripsi usaha Anda agar warga mengenal produk yang dijual.',
        address: owner.address || 'Desa Tanjung Beringin',
        whatsapp: owner.phone || '',
        email: owner.email || '',
        hours: [
          { day: 'Senin–Sabtu', time: '08.00–17.00' },
          { day: 'Minggu', time: 'Libur' },
        ],
        image: '/images/umkm-market.jpg',
        cover: '/images/umkm-market.jpg',
        status: 'Menunggu Verifikasi',
        verifiedAt: null,
        updatedAt: now(),
        established: String(new Date().getFullYear()),
        employees: '1 orang',
        note: '',
      }
      setDb((current) => {
        const next = { ...current, businesses: [business, ...current.businesses] }
        return withNotifications(next, [
          {
            audience: 'staf',
            type: 'umkm',
            title: 'Pengajuan UMKM baru',
            body: `${business.name} mendaftar dan menunggu verifikasi.`,
            link: `/pemerintah/umkm/${id}`,
          },
        ])
      })
      return id
    },
    [],
  )

  const updateOrderStatus = useCallback((id, status) => {
    setDb((current) => ({
      ...current,
      orders: updateById(current.orders, id, { status }),
    }))
  }, [])

  const saveBudget = useCallback(
    (period, patch) => {
      setDb((current) => {
        const target = current.budgets.find((item) => item.period === period)
        if (!target) return current
        const pendapatan = patch.pendapatan || target.pendapatan
        const belanja = patch.belanja || target.belanja
        const updated = {
          ...target,
          ...patch,
          pendapatan,
          belanja,
          totalPendapatan: sumBy(pendapatan, 'anggaran'),
          totalBelanja: sumBy(belanja, 'anggaran'),
          realisasiPendapatan: sumBy(pendapatan, 'realisasi'),
          realisasiBelanja: sumBy(belanja, 'realisasi'),
          updatedAt: now(),
          logs: [
            ...target.logs,
            {
              at: now(),
              by: actor,
              text: `Draf APBDes ${period} diperbarui.`,
            },
          ],
        }
        return {
          ...current,
          budgets: current.budgets.map((item) =>
            item.period === period ? updated : item,
          ),
        }
      })
    },
    [actor],
  )

  const submitBudget = useCallback(
    (period) => {
      setDb((current) => {
        const target = current.budgets.find((item) => item.period === period)
        if (!target) return current
        const next = {
          ...current,
          budgets: current.budgets.map((item) =>
            item.period === period
              ? {
                  ...item,
                  status: 'Menunggu Persetujuan',
                  updatedAt: now(),
                  logs: [
                    ...item.logs,
                    {
                      at: now(),
                      by: actor,
                      text: `APBDes ${period} diajukan kepada Kepala Desa untuk dipublikasikan.`,
                    },
                  ],
                }
              : item,
          ),
        }
        return withNotifications(next, [
          {
            audience: 'staf',
            type: 'anggaran',
            title: `APBDes ${period} menunggu persetujuan`,
            body: 'Admin Website mengajukan publikasi APBDes untuk ditinjau.',
            link: '/pemerintah/anggaran',
          },
        ])
      })
    },
    [actor],
  )

  const decideBudget = useCallback(
    (period, approve, note = '') => {
      setDb((current) => {
        const target = current.budgets.find((item) => item.period === period)
        if (!target) return current
        const next = {
          ...current,
          budgets: current.budgets.map((item) =>
            item.period === period
              ? {
                  ...item,
                  status: approve ? 'Dipublikasikan' : 'Draf',
                  publishedAt: approve ? now() : null,
                  updatedAt: now(),
                  logs: [
                    ...item.logs,
                    {
                      at: now(),
                      by: actor,
                      text: approve
                        ? `APBDes ${period} disetujui dan dipublikasikan.`
                        : `APBDes ${period} dikembalikan ke draf. Catatan: ${note || '-'}`,
                    },
                  ],
                }
              : item,
          ),
        }
        return withNotifications(next, [
          {
            audience: 'staf',
            type: 'anggaran',
            title: approve
              ? `APBDes ${period} dipublikasikan`
              : `APBDes ${period} dikembalikan ke draf`,
            body: approve
              ? 'Data APBDes sekarang tampil di halaman transparansi publik.'
              : `Kepala Desa meminta revisi: ${note || 'lihat catatan pada menu anggaran.'}`,
            link: '/pemerintah/anggaran',
          },
        ])
      })
    },
    [actor],
  )

  const saveNews = useCallback(
    (article) => {
      const id = article.id || `n-${Date.now()}`
      setDb((current) => {
        const existing = current.news.find((item) => item.id === id)
        const nextArticle = {
          ...existing,
          ...article,
          id,
          slug: slugify(article.title || existing?.title || 'berita-desa'),
          date: article.date || existing?.date || now(),
          author: article.author || actor,
          views: existing?.views ?? 0,
          featured: article.featured ?? existing?.featured ?? false,
          status: article.status || existing?.status || 'Draf',
        }
        const nextNews = existing
          ? updateById(current.news, id, nextArticle)
          : [nextArticle, ...current.news]
        return { ...current, news: nextNews }
      })
      return id
    },
    [actor],
  )

  const updateNewsStatus = useCallback((id, status) => {
    setDb((current) => ({
      ...current,
      news: updateById(current.news, id, { status }),
    }))
  }, [])

  const addResident = useCallback((payload) => {
    const resident = {
      ...payload,
      id: `r-${Date.now()}`,
      status: payload.status || 'Aktif',
    }
    setDb((current) => ({
      ...current,
      residents: [resident, ...current.residents],
    }))
  }, [])

  const markNotificationRead = useCallback((id) => {
    setDb((current) => ({
      ...current,
      notifications: updateById(current.notifications, id, { read: true }),
    }))
  }, [])

  const markAllNotificationsRead = useCallback((audience, userId) => {
    setDb((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.audience === audience && (!item.userId || item.userId === userId)
          ? { ...item, read: true }
          : item,
      ),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    setDb(clone(initialDb))
  }, [])

  const value = useMemo(
    () => ({
      db,
      submitRequest,
      verifyRequest,
      requestRevision,
      approveRequest,
      rejectRequest,
      resubmitRequest,
      submitReport,
      forwardReport,
      respondReport,
      verifyBusiness,
      addProduct,
      updateProduct,
      toggleProduct,
      updateBusiness,
      createBusinessForOwner,
      updateOrderStatus,
      saveBudget,
      submitBudget,
      decideBudget,
      saveNews,
      updateNewsStatus,
      addResident,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    }),
    [
      db,
      submitRequest,
      verifyRequest,
      requestRevision,
      approveRequest,
      rejectRequest,
      resubmitRequest,
      submitReport,
      forwardReport,
      respondReport,
      verifyBusiness,
      addProduct,
      updateProduct,
      toggleProduct,
      updateBusiness,
      createBusinessForOwner,
      updateOrderStatus,
      saveBudget,
      submitBudget,
      decideBudget,
      saveNews,
      updateNewsStatus,
      addResident,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData harus dipakai di dalam DataProvider')
  return context
}
