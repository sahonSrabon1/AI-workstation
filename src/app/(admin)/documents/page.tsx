'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Eye, Trash2, BookOpen, FileCheck, Layers } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/components/admin/status-badge'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/lib/api'
import { toast } from 'sonner'

export default function DocumentsPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', category: 'general', source: '' })

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    apiFetch<{ data: any[] }>(`/api/admin/documents?${params.toString()}`)
      .then(r => setDocs(r.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false))
  }, [search, category])

  const loadData = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    apiFetch<{ data: any[] }>(`/api/admin/documents?${params.toString()}`)
      .then(r => setDocs(r.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false))
  }, [search, category])

  const handleCreate = async () => {
    try {
      await apiFetch('/api/admin/documents', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      toast.success('Document created'); setShowDialog(false); setForm({ title: '', content: '', category: 'general', source: '' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return
    try { await apiFetch(`/api/admin/documents?id=${id}`, { method: 'DELETE' }); toast.success('Document deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  const activeDocs = docs.filter(d => d.status === 'active')
  const totalChunks = docs.reduce((a, d) => a + d.chunks, 0)

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Knowledge Documents</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Documents" value={docs.length} subtitle="All documents" icon={BookOpen} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Active Documents" value={activeDocs.length} subtitle="Currently active" icon={FileCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Total Chunks" value={totalChunks} subtitle="Indexed segments" icon={Layers} iconColor="bg-violet-50 text-violet-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Document Library</CardTitle><CardDescription>Manage knowledge base documents</CardDescription></div>
        <Button onClick={() => setShowDialog(true)}><Plus className="h-4 w-4 mr-1" /> Upload Document</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
            <Select value={category} onValueChange={setCategory}><SelectTrigger className="w-40"><SelectValue placeholder="All categories" /></SelectTrigger><SelectContent><SelectItem value="">All categories</SelectItem><SelectItem value="general">General</SelectItem><SelectItem value="technical">Technical</SelectItem><SelectItem value="policy">Policy</SelectItem></SelectContent></Select>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Chunks</TableHead><TableHead>Source</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : docs.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No documents found</TableCell></TableRow>
                : docs.map(d => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.title}</TableCell><TableCell>{d.category}</TableCell>
                    <TableCell><StatusBadge status={d.status} /></TableCell><TableCell>{d.chunks}</TableCell>
                    <TableCell className="text-muted-foreground">{d.source || '-'}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(d.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Upload Document</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Content</Label><Textarea rows={8} value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Category</Label><Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="general">General</SelectItem><SelectItem value="technical">Technical</SelectItem><SelectItem value="policy">Policy</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label>Source</Label><Input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleCreate}>Create</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
