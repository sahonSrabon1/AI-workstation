'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Eye, Trash2, TrendingUp, Cpu, HardDrive } from 'lucide-react'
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

export default function ServersPage() {
  const [servers, setServers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editServer, setEditServer] = useState<any>(null)
  const [form, setForm] = useState({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/servers${search ? `?search=${search}` : ''}`)
      .then(r => setServers(r.data || []))
      .catch(() => toast.error('Failed to load servers'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/servers${search ? `?search=${search}` : ''}`)
      .then(r => setServers(r.data || []))
      .catch(() => toast.error('Failed to load servers'))
      .finally(() => setLoading(false))
  }, [search])

  const onlineServers = servers.filter(s => s.status === 'online')
  const avgCpu = onlineServers.length ? Math.round(onlineServers.reduce((a, s) => a + s.cpu, 0) / onlineServers.length) : 0
  const avgMemory = onlineServers.length ? Math.round(onlineServers.reduce((a, s) => a + s.memory, 0) / onlineServers.length) : 0

  const handleSave = async () => {
    try {
      if (editServer) {
        await apiFetch('/api/admin/servers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editServer.id, ...form, health: Number(form.health), cpu: Number(form.cpu), memory: Number(form.memory) }) })
        toast.success('Server updated')
      } else {
        await apiFetch('/api/admin/servers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, health: Number(form.health), cpu: Number(form.cpu), memory: Number(form.memory) }) })
        toast.success('Server created')
      }
      setShowDialog(false); setEditServer(null); setForm({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server?')) return
    try { await apiFetch(`/api/admin/servers?id=${id}`, { method: 'DELETE' }); toast.success('Server deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">Server Management</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Online Servers" value={`${onlineServers.length}`} subtitle={`Out of ${servers.length} total`} icon={TrendingUp} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Avg CPU Usage" value={`${avgCpu}%`} subtitle="Across online servers" icon={Cpu} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Avg Memory Usage" value={`${avgMemory}%`} subtitle="Across online servers" icon={HardDrive} iconColor="bg-violet-50 text-violet-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Server Status</CardTitle><CardDescription>Real-time status and metrics for all servers</CardDescription></div>
        <Button onClick={() => { setEditServer(null); setForm({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 }); setShowDialog(true) }}><Plus className="h-4 w-4 mr-1" /> Add Server</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search servers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Host</TableHead><TableHead>Status</TableHead><TableHead>Health</TableHead><TableHead>CPU</TableHead><TableHead>Memory</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : servers.length === 0 ? <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No servers found</TableCell></TableRow>
                : servers.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell><TableCell className="text-muted-foreground font-mono text-xs">{s.host}</TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell><span className={s.health > 90 ? 'text-emerald-600' : s.health > 50 ? 'text-amber-600' : 'text-red-600'}>{s.health}%</span></TableCell>
                    <TableCell>{s.cpu}%</TableCell><TableCell>{s.memory}%</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditServer(s); setForm({ name: s.name, host: s.host, status: s.status, health: s.health, cpu: s.cpu, memory: s.memory }); setShowDialog(true) }}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(s.id)}><Trash2 className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>{editServer ? 'Edit Server' : 'Add Server'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Host</Label><Input value={form.host} onChange={e => setForm(f => ({ ...f, host: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="online">Online</SelectItem><SelectItem value="offline">Offline</SelectItem><SelectItem value="maintenance">Maintenance</SelectItem></SelectContent></Select></div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Health %</Label><Input type="number" value={form.health} onChange={e => setForm(f => ({ ...f, health: e.target.value }))} /></div>
              <div className="space-y-2"><Label>CPU %</Label><Input type="number" value={form.cpu} onChange={e => setForm(f => ({ ...f, cpu: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Memory %</Label><Input type="number" value={form.memory} onChange={e => setForm(f => ({ ...f, memory: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editServer ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
