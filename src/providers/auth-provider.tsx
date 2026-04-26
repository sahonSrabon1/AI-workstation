'use client'

import { useState, useEffect, useRef, createContext, useContext, useCallback } from 'react'
import type { AuthUser } from '@/types/auth'
import { apiFetch } from '@/lib/api'

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<AuthUser>
  register: (name: string, email: string, password: string) => Promise<AuthUser>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true
    try {
      const stored = localStorage.getItem('admin_user')
      if (stored) {
        const parsed = JSON.parse(stored)
        queueMicrotask(() => setUser(parsed))
      }
    } catch {}
    queueMicrotask(() => setLoading(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ success: boolean; data: AuthUser }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const userData = res.data
    setUser(userData)
    localStorage.setItem('admin_user', JSON.stringify(userData))
    return userData
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ success: boolean; data: AuthUser }>('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
    const userData = res.data
    setUser(userData)
    localStorage.setItem('admin_user', JSON.stringify(userData))
    return userData
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('admin_user')
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
