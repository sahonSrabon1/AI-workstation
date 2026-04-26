'use client'

import { AuthGuard } from '@/components/auth/auth-guard'
import { AdminLayout } from '@/components/admin/admin-layout'

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AdminLayout>{children}</AdminLayout>
    </AuthGuard>
  )
}
