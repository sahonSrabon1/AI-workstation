'use client'

export function RoleBadge({ role }: { role: string }) {
  const variants: Record<string, string> = {
    admin: 'bg-red-100 text-red-700 border-red-200',
    user: 'bg-sky-100 text-sky-700 border-sky-200',
    viewer: 'bg-amber-100 text-amber-700 border-amber-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[role] || 'bg-gray-100 text-gray-600'}`}>
      {role}
    </span>
  )
}
