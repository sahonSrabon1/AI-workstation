'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Eye, Trash2, Users, Shield, Activity } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusBadge } from '@/components/admin/status-badge'
import { RoleBadge } from '@/components/admin/role-badge'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/lib/api'
import { toast } from 'sonner'

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editUser, setEditUser] = useState<any>(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'user', status: 'active' })

  useEffect(() => {
    apiFetch<{ data: any[] }>(`/api/admin/users${search ? `?search=${search}` : ''}`)
      .then(r => setUsers(r.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [search])

  const loadData = useCallback(() => {
    setLoading(true)
    apiFetch<{ data: any[] }>(`/api/admin/users${search ? `?search=${search}` : ''}`)
      .then(r => setUsers(r.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }, [search])

  const admins = users.filter(u => u.role === 'admin')
  const active = users.filter(u => u.status === 'active')

  const handleSave = async () => {
    try {
      if (editUser) {
        await apiFetch('/api/admin/users', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editUser.id, ...form }) })
        toast.success('User updated')
      } else {
        await apiFetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        toast.success('User created')
      }
      setShowDialog(false); setEditUser(null); setForm({ name: '', email: '', role: 'user', status: 'active' }); loadData()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try { await apiFetch(`/api/admin/users?id=${id}`, { method: 'DELETE' }); toast.success('User deleted'); loadData() }
    catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Users" value={users.length} subtitle="All users" icon={Users} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Admins" value={admins.length} subtitle="Admin users" icon={Shield} iconColor="bg-red-50 text-red-600" />
        <StatCard title="Active Users" value={active.length} subtitle="Currently active" icon={Activity} iconColor="bg-emerald-50 text-emerald-600" />
      </div>
      <Card>
        <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Users</CardTitle><CardDescription>View and manage users</CardDescription></div>
        <Button onClick={() => { setEditUser(null); setForm({ name: '', email: '', role: 'user', status: 'active' }); setShowDialog(true) }}><Plus className="h-4 w-4 mr-1" /> Add User</Button></div></CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" /></div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Last Login</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                : users.length === 0 ? <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>
                : users.map(u => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell><TableCell>{u.email}</TableCell>
                    <TableCell><RoleBadge role={u.role} /></TableCell><TableCell><StatusBadge status={u.status} /></TableCell><TableCell>{u.lastLogin}</TableCell>
                    <TableCell className="text-right"><div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditUser(u); setForm({ name: u.name, email: u.email, role: u.role, status: u.status }); setShowDialog(true) }}><Eye className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(u.id)}><Trash2 className="h-4 w-4" /></Button>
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
          <DialogHeader><DialogTitle>{editUser ? 'Edit User' : 'Add User'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Email</Label><Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Role</Label><Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="user">User</SelectItem><SelectItem value="viewer">Viewer</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Status</Label><Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent></Select></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button><Button onClick={handleSave}>{editUser ? 'Update' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
