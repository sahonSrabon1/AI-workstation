'use client'

import { useState, useEffect } from 'react'
import { FileCheck, RefreshCw, AlertTriangle, BookOpen } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { StatusBadge } from '@/components/admin/status-badge'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/lib/api'

export default function DocumentStatusPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ data: any[] }>('/api/admin/documents')
      .then(r => setDocs(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const statusCounts = {
    active: docs.filter(d => d.status === 'active').length,
    processing: docs.filter(d => d.status === 'processing').length,
    error: docs.filter(d => d.status === 'error').length,
    archived: docs.filter(d => d.status === 'archived').length,
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Document Status</h2><p className="text-muted-foreground">Monitor document processing pipeline</p></div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active" value={statusCounts.active} subtitle="Ready for use" icon={FileCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Processing" value={statusCounts.processing} subtitle="Being indexed" icon={RefreshCw} iconColor="bg-blue-50 text-blue-600" />
        <StatCard title="Errors" value={statusCounts.error} subtitle="Needs attention" icon={AlertTriangle} iconColor="bg-red-50 text-red-600" />
        <StatCard title="Archived" value={statusCounts.archived} subtitle="Inactive" icon={BookOpen} iconColor="bg-gray-50 text-gray-600" />
      </div>
      <Card>
        <CardHeader><CardTitle>Processing Pipeline</CardTitle><CardDescription>Document lifecycle status</CardDescription></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? <p className="text-center text-muted-foreground py-8">Loading...</p>
            : docs.length === 0 ? <p className="text-center text-muted-foreground py-8">No documents</p>
            : docs.map(d => (
              <div key={d.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex-1">
                  <p className="text-sm font-medium">{d.title}</p>
                  <p className="text-xs text-muted-foreground">{d.category} &bull; {d.chunks} chunks &bull; {d.size ? `${(d.size / 1024).toFixed(1)} KB` : 'N/A'}</p>
                </div>
                <StatusBadge status={d.status} />
                {d.status === 'processing' && <Progress value={45} className="w-24 h-2" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
