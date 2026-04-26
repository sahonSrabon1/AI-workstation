'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Eye, Trash2, FileText } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/components/admin/status-badge'
import { apiFetch } from '@/lib/api'
import { toast } from 'sonner'

export default function ModelsPage() {
  const [models, setModels] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editModel, setEditModel] = useState<any>(null)
  const [form, setForm] = useState({ name: '', provider: '', version: '', status: 'active', description: '' })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/models${search ? `?search=${search}` : ''}`)
      .then(r => setModels(r.data || []))
      .catch(() => toast.error('Failed to load models'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/models${search ? `?search=${search}` : ''}`)
      .then(r => setModels(r.data || []))
      .catch(() => toast.error('Failed to load models'))
      .finally(() => setLoading(false))
  }, [search])

  const handleSave = async () => {
    try {
      if (editModel) {
        await apiFetch('/api/admin/models', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editModel.id, ...form }) })
        toast.success('Model updated')
      } else {
        await apiFetch('/api/admin/models', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('Model created')
      }
      setShowDialog(false); setEditModel(null); setForm({ name: '', provider: '', version: '', status: 'active', description: '' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this model?')) return
    try { await apiFetch(`/api/admin/models?id=${id}`, { method: 'DELETE' }); toast.success('Model deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Manage AI models and their configurations</h2>
      <Card>
        <CardHeader><CardTitle>Available Models</CardTitle><CardDescription>View and manage all configured AI models</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search models..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Button onClick={() => { setEditModel(null); setForm({ name: '', provider: '', version: '', status: 'active', description: '' }); setShowDialog(true) }}>
              <Plus className="h-4 w-4 mr-1" /> Add Model
            </Button>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Provider</TableHead><TableHead>Version</TableHead><TableHead>Status</TableHead><TableHead>Last Updated</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : models.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No models found</TableCell></TableRow>
                : models.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell><TableCell>{m.provider}</TableCell><TableCell>{m.version}</TableCell>
                    <TableCell><StatusBadge status={m.status} /></TableCell><TableCell>{m.lastUpdated}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditModel(m); setForm({ name: m.name, provider: m.provider, version: m.version, status: m.status, description: m.description || '' }); setShowDialog(true) }}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>{editModel ? 'Edit Model' : 'Add Model'}</DialogTitle><DialogDescription>{editModel ? 'Update model configuration' : 'Add a new AI model to the system'}</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Provider</Label><Input value={form.provider} onChange={e => setForm(f => ({ ...f, provider: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Version</Label><Input value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="deprecated">Deprecated</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editModel ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
