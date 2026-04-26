'use client'

export function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    online: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    connected: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    healthy: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    inactive: 'bg-gray-100 text-gray-600 border-gray-200',
    offline: 'bg-red-100 text-red-700 border-red-200',
    disconnected: 'bg-red-100 text-red-700 border-red-200',
    error: 'bg-red-100 text-red-700 border-red-200',
    deprecated: 'bg-amber-100 text-amber-700 border-amber-200',
    training: 'bg-blue-100 text-blue-700 border-blue-200',
    processing: 'bg-blue-100 text-blue-700 border-blue-200',
    archived: 'bg-gray-100 text-gray-600 border-gray-200',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
      {status}
    </span>
  )
}
