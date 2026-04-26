'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api'
import { StatusBadge } from '@/components/admin/status-badge'
import { StatCard } from '@/components/admin/stat-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Eye, Trash2 } from 'lucide-react'

export function ResourcePage({ title, description, apiPath, columns, statCards }: {
  title: string; description: string; apiPath: string
  columns: { key: string; label: string; render?: (v: any, item: any) => React.ReactNode }[]
  statCards: { title: string; getValue: (items: any[]) => string | number; subtitle: string; icon: React.ElementType; iconColor: string }[]
}) {
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ data: any[] }>(`${apiPath}${search ? `?search=${search}` : ''}`)
      .then(r => setItems(r.data || []))
      .catch(() => toast.error(`Failed to load ${title.toLowerCase()}`))
      .finally(() => setLoading(false))
  }, [search, apiPath, title])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`${apiPath}${search ? `?search=${search}` : ''}`)
      .then(r => setItems(r.data || []))
      .catch(() => toast.error(`Failed to load ${title.toLowerCase()}`))
      .finally(() => setLoading(false))
  }, [search, apiPath, title])

  const handleDelete = async (id: string) => {
    if (!confirm(`Are you sure you want to delete this ${title.toLowerCase()}?`)) return
    try { await apiFetch(`${apiPath}?id=${id}`, { method: 'DELETE' }); toast.success(`${title} deleted`); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">{title}</h2><p className="text-muted-foreground">{description}</p></div>
      {statCards.length > 0 && (
        <div className={`grid gap-4 ${statCards.length <= 3 ? `md:grid-cols-${statCards.length}` : 'md:grid-cols-2 lg:grid-cols-4'}`}>
          {statCards.map(sc => <StatCard key={sc.title} title={sc.title} value={sc.getValue(items)} subtitle={sc.subtitle} icon={sc.icon} iconColor={sc.iconColor} />)}
        </div>
      )}
      <Card>
        <CardHeader><CardTitle>All {title}</CardTitle><CardDescription>View and manage {title.toLowerCase()}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder={`Search ${title.toLowerCase()}...`} value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow>{columns.map(c => <TableHead key={c.key}>{c.label}</TableHead>)}<TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : items.length === 0 ? <TableRow><TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">No {title.toLowerCase()} found</TableCell></TableRow>
                : items.map(item => (
                  <TableRow key={item.id}>
                    {columns.map(c => <TableCell key={c.key}>{c.render ? c.render(item[c.key], item) : String(item[c.key] ?? '-')}</TableCell>)}
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
