import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { demoUsers } from '../data/mockData'

const AuthContext = createContext(null)

const stripPassword = (user) => {
  if (!user) return null
  const { password, ...safe } = user
  return safe
}

const GOV_ROLES = ['staf']

export function AuthProvider({ children, demoRole = null }) {
  const [user, setUser] = useState(null)
  const [accounts, setAccounts] = useState([])
  const demoUser = GOV_ROLES.includes(demoRole)
    ? stripPassword(demoUsers[demoRole])
    : null

  const login = useCallback(
    (identifier, password) => {
      const normalized = identifier.trim().toLowerCase()
      const allAccounts = [...Object.values(demoUsers), ...accounts]
      const found = allAccounts.find(
        (account) =>
          (account.email.toLowerCase() === normalized ||
            String(account.nik || '') === normalized) &&
          account.password === password,
      )

      if (!found) {
        return {
          ok: false,
          message: 'Email/NIK atau kata sandi tidak sesuai. Periksa kembali data Anda.',
        }
      }

      const safe = stripPassword(found)
      setUser(safe)
      return { ok: true, user: safe }
    },
    [accounts],
  )

  const register = useCallback(
    (payload) => {
      const normalized = payload.email.trim().toLowerCase()
      const allEmails = [
        ...Object.values(demoUsers).map((item) => item.email.toLowerCase()),
        ...accounts.map((item) => item.email.toLowerCase()),
      ]
      if (allEmails.includes(normalized)) {
        return { ok: false, message: 'Email sudah terdaftar. Silakan masuk.' }
      }

      const account = {
        ...payload,
        id: `u-${Date.now()}`,
        email: normalized,
        joinedAt: new Date().toISOString(),
      }
      setAccounts((current) => [...current, account])

      const safe = stripPassword(account)
      setUser(safe)
      return { ok: true, user: safe }
    },
    [accounts],
  )

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    (patch) => {
      setUser((current) => (current ? { ...current, ...patch } : current))
      setAccounts((current) =>
        current.map((item) =>
          item.id === user?.id ? { ...item, ...patch } : item,
        ),
      )
    },
    [user],
  )

  const effectiveUser =
    user && GOV_ROLES.includes(user.role) ? user : demoUser || user

  const value = useMemo(
    () => ({
      user: effectiveUser,
      isDemo: Boolean(demoUser),
      login,
      register,
      logout,
      updateProfile,
    }),
    [effectiveUser, demoUser, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return context
}

export const roleHome = (role) => {
  if (role === 'warga') return '/warga'
  if (role === 'umkm') return '/umkm/dashboard'
  if (GOV_ROLES.includes(role)) return '/pemerintah'
  return '/'
}

export const roleLabel = (role) => {
  if (role === 'warga') return 'Warga'
  if (role === 'umkm') return 'Pelaku UMKM'
  if (role === 'staf') return 'Pemerintah Desa'
  return 'Pengunjung'
}
