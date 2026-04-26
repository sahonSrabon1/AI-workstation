'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Trash2, Plug, Settings2, FileText } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusBadge } from '@/components/admin/status-badge'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/lib/api'
import { toast } from 'sonner'

export default function ProvidersPage() {
  const [providers, setProviders] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editProvider, setEditProvider] = useState<any>(null)
  const [form, setForm] = useState({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/providers${search ? `?search=${search}` : ''}`)
      .then(r => setProviders(r.data || []))
      .catch(() => toast.error('Failed to load providers'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/providers${search ? `?search=${search}` : ''}`)
      .then(r => setProviders(r.data || []))
      .catch(() => toast.error('Failed to load providers'))
      .finally(() => setLoading(false))
  }, [search])

  const connected = providers.filter(p => p.status === 'connected')
  const totalModels = providers.reduce((a, p) => a + p.models, 0)

  const handleSave = async () => {
    try {
      if (editProvider) {
        await apiFetch('/api/admin/providers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editProvider.id, ...form, models: Number(form.models) }) })
        toast.success('Provider updated')
      } else {
        await apiFetch('/api/admin/providers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, models: Number(form.models) }) })
        toast.success('Provider created')
      }
      setShowDialog(false); setEditProvider(null); setForm({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this provider?')) return
    try { await apiFetch(`/api/admin/providers?id=${id}`, { method: 'DELETE' }); toast.success('Provider deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Provider Management</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard title="Connected Providers" value={`${connected.length}`} subtitle={`Out of ${providers.length} total`} icon={Plug} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Available Models" value={totalModels} subtitle="Across all providers" icon={FileText} iconColor="bg-violet-50 text-violet-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Provider Configuration</CardTitle><CardDescription>Manage API providers and their credentials</CardDescription></div>
        <Button onClick={() => { setEditProvider(null); setForm({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' }); setShowDialog(true) }}><Plus className="h-4 w-4 mr-1" /> Add Provider</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search providers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Status</TableHead><TableHead>Models</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : providers.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No providers found</TableCell></TableRow>
                : providers.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell><TableCell>{p.type}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell><TableCell>{p.models} models</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditProvider(p); setForm({ name: p.name, type: p.type, status: p.status, models: p.models, apiKey: p.apiKey || '' }); setShowDialog(true) }}><Settings2 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editProvider ? 'Configure Provider' : 'Add Provider'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Type</Label><Input value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="connected">Connected</SelectItem><SelectItem value="disconnected">Disconnected</SelectItem><SelectItem value="error">Error</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Number of Models</Label><Input type="number" value={form.models} onChange={e => setForm(f => ({ ...f, models: e.target.value }))} /></div>
            <div className="space-y-2"><Label>API Key</Label><Input type="password" value={form.apiKey} onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))} placeholder="sk-***..." /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editProvider ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
