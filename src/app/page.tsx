'use client'

import { useState, useEffect, useRef } from 'react'
import {
  LayoutDashboard, FileText, Server, Plug, Bot, Wrench, Settings2,
  Users, BookOpen, FileCheck, Brain, MessageSquare, Search, Bell,
  ChevronRight, Activity, Cpu, HardDrive, Clock, AlertTriangle,
  Eye, Trash2, MoreVertical, ArrowUpRight, ArrowDownRight, Zap,
  RefreshCw, TrendingUp, Shield, Globe, Database, Layers,
  Menu, X, ChevronDown, Plus, Pencil
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { toast } from 'sonner'

// ============ Types ============
type PageId = 'dashboard' | 'models' | 'servers' | 'providers' | 'agents' | 'tools' | 'mcp' | 'users' | 'documents' | 'document-status' | 'memory-viewer' | 'chat'

interface SidebarItem {
  id: PageId
  label: string
  icon: React.ElementType
}

interface SidebarSection {
  title: string
  items: SidebarItem[]
}

// ============ Sidebar Navigation Config ============
const sidebarSections: SidebarSection[] = [
  {
    title: 'CORE',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'models', label: 'Models', icon: FileText },
      { id: 'servers', label: 'Servers', icon: Server },
      { id: 'providers', label: 'Providers', icon: Plug },
    ],
  },
  {
    title: 'RESOURCES',
    items: [
      { id: 'agents', label: 'Agents', icon: Bot },
      { id: 'tools', label: 'Tools', icon: Wrench },
      { id: 'mcp', label: 'MCP', icon: Settings2 },
      { id: 'users', label: 'Users', icon: Users },
    ],
  },
  {
    title: 'DATA MANAGEMENT',
    items: [
      { id: 'documents', label: 'Documents', icon: BookOpen },
      { id: 'document-status', label: 'Document Status', icon: FileCheck },
      { id: 'memory-viewer', label: 'Memory Viewer', icon: Brain },
    ],
  },
  {
    title: 'DEVELOPMENT',
    items: [
      { id: 'chat', label: 'Chat', icon: MessageSquare },
    ],
  },
]

// ============ API Helper ============
async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, options)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

// ============ Status Badge ============
function StatusBadge({ status }: { status: string }) {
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

// ============ Role Badge ============
function RoleBadge({ role }: { role: string }) {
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

// ============ Stat Card ============
function StatCard({ title, value, subtitle, icon: Icon, iconColor }: {
  title: string; value: string | number; subtitle: string; icon: React.ElementType; iconColor: string
}) {
  return (
    <Card className="border shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className={`p-3 rounded-xl ${iconColor}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============ Dashboard Page ============
function DashboardPage() {
  const [stats, setStats] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    apiFetch<{ data: Record<string, number> }>('/api/admin/system')
      .then(r => setStats(r.data || {}))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const metrics = [
    { label: 'Uptime', value: '45d 12h 30m', icon: Clock, color: 'text-emerald-600' },
    { label: 'Recent Errors', value: '2 (last 24h)', icon: AlertTriangle, color: 'text-amber-600' },
    { label: 'API Response Time', value: '142ms avg', icon: Activity, color: 'text-sky-600' },
    { label: 'Database Size', value: '112 KB', icon: Database, color: 'text-violet-600' },
  ]

  const activityData = [
    { action: 'New user registered', user: 'Carol White', time: '2 hours ago', type: 'user' },
    { action: 'Server health check passed', user: 'System', time: '4 hours ago', type: 'system' },
    { action: 'Model updated: GPT-4 Turbo', user: 'Alice Johnson', time: '6 hours ago', type: 'model' },
    { action: 'Provider connected: Google Vertex', user: 'System', time: '1 day ago', type: 'provider' },
    { action: 'Knowledge doc uploaded', user: 'Bob Smith', time: '2 days ago', type: 'document' },
  ]

  const systemStatusData = [
    { service: 'API Server', status: 'healthy', uptime: '99.98%', response: '45ms', icon: Globe },
    { service: 'Database', status: 'healthy', uptime: '99.99%', response: '8ms', icon: Database },
    { service: 'Vector DB', status: 'healthy', uptime: '99.95%', response: '120ms', icon: Layers },
    { service: 'Auth Service', status: 'healthy', uptime: '100%', response: '12ms', icon: Shield },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome to your AI Workstation admin panel</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active Users" value={stats.activeUsers ?? 24} subtitle="Live monitoring" icon={Users} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Servers" value={stats.servers ?? 5} subtitle="Live monitoring" icon={Server} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="AI Models" value={stats.models ?? 12} subtitle="Live monitoring" icon={FileText} iconColor="bg-violet-50 text-violet-600" />
        <StatCard title="System Health" value="98%" subtitle="Live monitoring" icon={Activity} iconColor="bg-emerald-50 text-emerald-600" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="system-status">System Status</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Overview</CardTitle>
              <CardDescription>Key metrics and performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {metrics.map(m => (
                  <div key={m.label} className="flex items-center gap-3 p-4 rounded-lg border bg-muted/30">
                    <m.icon className={`h-5 w-5 ${m.color}`} />
                    <div>
                      <p className="text-sm text-muted-foreground">{m.label}</p>
                      <p className="text-lg font-semibold">{m.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Total Conversations', value: '1,284', change: '+12%', up: true },
                  { label: 'Documents Processed', value: '856', change: '+8%', up: true },
                  { label: 'API Calls Today', value: '3,421', change: '+23%', up: true },
                  { label: 'Error Rate', value: '0.4%', change: '-15%', up: false },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{s.value}</span>
                      <span className={`text-xs flex items-center ${s.up ? 'text-emerald-600' : 'text-red-600'}`}>
                        {s.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {s.change}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resource Usage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'CPU Usage', value: 59, color: 'bg-sky-500' },
                  { label: 'Memory Usage', value: 74, color: 'bg-violet-500' },
                  { label: 'Disk Usage', value: 42, color: 'bg-emerald-500' },
                  { label: 'Network I/O', value: 31, color: 'bg-amber-500' },
                ].map(r => (
                  <div key={r.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{r.label}</span>
                      <span className="font-medium">{r.value}%</span>
                    </div>
                    <Progress value={r.value} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest actions and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activityData.map((a, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="p-2 rounded-full bg-muted">
                      {a.type === 'user' && <Users className="h-4 w-4 text-sky-600" />}
                      {a.type === 'system' && <Server className="h-4 w-4 text-emerald-600" />}
                      {a.type === 'model' && <FileText className="h-4 w-4 text-violet-600" />}
                      {a.type === 'provider' && <Plug className="h-4 w-4 text-amber-600" />}
                      {a.type === 'document' && <BookOpen className="h-4 w-4 text-rose-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{a.action}</p>
                      <p className="text-xs text-muted-foreground">by {a.user}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{a.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system-status" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Service Health</CardTitle>
              <CardDescription>Real-time status of all services</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemStatusData.map(s => (
                  <div key={s.service} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <s.icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{s.service}</p>
                        <p className="text-xs text-muted-foreground">Uptime: {s.uptime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-muted-foreground">{s.response}</span>
                      <StatusBadge status={s.status} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ============ Models Page ============
function ModelsPage() {
  const [models, setModels] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editModel, setEditModel] = useState<any>(null)
  const [form, setForm] = useState({ name: '', provider: '', version: '', status: 'active', description: '' })

  const loadRef = useRef<(searchVal?: string) => void>(null)

  loadRef.current = (searchVal?: string) => {
    setLoading(true)
    const q = searchVal !== undefined ? searchVal : search
    apiFetch<{ data: any[] }>(`/api/admin/models${q ? `?search=${q}` : ''}`)
      .then(r => setModels(r.data || []))
      .catch(() => toast.error('Failed to load models'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadRef.current?.()
  }, [search])

  const handleSave = async () => {
    try {
      if (editModel) {
        await apiFetch('/api/admin/models', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editModel.id, ...form }),
        })
        toast.success('Model updated')
      } else {
        await apiFetch('/api/admin/models', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        toast.success('Model created')
      }
      setShowDialog(false)
      setEditModel(null)
      setForm({ name: '', provider: '', version: '', status: 'active', description: '' })
      loadRef.current?.()
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this model?')) return
    try {
      await apiFetch(`/api/admin/models?id=${id}`, { method: 'DELETE' })
      toast.success('Model deleted')
      loadRef.current?.()
    } catch (e: any) {
      toast.error(e.message)
    }
  }

  const openEdit = (m: any) => {
    setEditModel(m)
    setForm({ name: m.name, provider: m.provider, version: m.version, status: m.status, description: m.description || '' })
    setShowDialog(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Manage AI models and their configurations</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Models</CardTitle>
          <CardDescription>View and manage all configured AI models</CardDescription>
        </CardHeader>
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
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : models.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No models found</TableCell></TableRow>
                ) : models.map(m => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name}</TableCell>
                    <TableCell>{m.provider}</TableCell>
                    <TableCell>{m.version}</TableCell>
                    <TableCell><StatusBadge status={m.status} /></TableCell>
                    <TableCell>{m.lastUpdated}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(m)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(m.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editModel ? 'Edit Model' : 'Add Model'}</DialogTitle>
            <DialogDescription>{editModel ? 'Update model configuration' : 'Add a new AI model to the system'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Provider</Label><Input value={form.provider} onChange={e => setForm(f => ({ ...f, provider: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Version</Label><Input value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="deprecated">Deprecated</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editModel ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Servers Page ============
function ServersPage() {
  const [servers, setServers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editServer, setEditServer] = useState<any>(null)
  const [form, setForm] = useState({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 })

  const loadRef = useRef<(searchVal?: string) => void>(null)

  loadRef.current = (searchVal?: string) => {
    setLoading(true)
    const q = searchVal !== undefined ? searchVal : search
    apiFetch<{ data: any[] }>(`/api/admin/servers${q ? `?search=${q}` : ''}`)
      .then(r => setServers(r.data || []))
      .catch(() => toast.error('Failed to load servers'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadRef.current?.()
  }, [search])

  const onlineServers = servers.filter(s => s.status === 'online')
  const avgCpu = onlineServers.length ? Math.round(onlineServers.reduce((a, s) => a + s.cpu, 0) / onlineServers.length) : 0
  const avgMemory = onlineServers.length ? Math.round(onlineServers.reduce((a, s) => a + s.memory, 0) / onlineServers.length) : 0

  const handleSave = async () => {
    try {
      if (editServer) {
        await apiFetch('/api/admin/servers', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editServer.id, ...form, health: Number(form.health), cpu: Number(form.cpu), memory: Number(form.memory) }),
        })
        toast.success('Server updated')
      } else {
        await apiFetch('/api/admin/servers', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, health: Number(form.health), cpu: Number(form.cpu), memory: Number(form.memory) }),
        })
        toast.success('Server created')
      }
      setShowDialog(false)
      setEditServer(null)
      setForm({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 })
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server?')) return
    try {
      await apiFetch(`/api/admin/servers?id=${id}`, { method: 'DELETE' })
      toast.success('Server deleted')
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Server Management</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Online Servers" value={`${onlineServers.length}`} subtitle={`Out of ${servers.length} total`} icon={TrendingUp} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Avg CPU Usage" value={`${avgCpu}%`} subtitle="Across online servers" icon={Cpu} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Avg Memory Usage" value={`${avgMemory}%`} subtitle="Across online servers" icon={HardDrive} iconColor="bg-violet-50 text-violet-600" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Server Status</CardTitle>
              <CardDescription>Real-time status and metrics for all servers</CardDescription>
            </div>
            <Button onClick={() => { setEditServer(null); setForm({ name: '', host: '', status: 'online', health: 100, cpu: 0, memory: 0 }); setShowDialog(true) }}>
              <Plus className="h-4 w-4 mr-1" /> Add Server
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search servers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Host</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>CPU</TableHead>
                  <TableHead>Memory</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : servers.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No servers found</TableCell></TableRow>
                ) : servers.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">{s.host}</TableCell>
                    <TableCell><StatusBadge status={s.status} /></TableCell>
                    <TableCell>
                      <span className={s.health > 90 ? 'text-emerald-600' : s.health > 50 ? 'text-amber-600' : 'text-red-600'}>
                        {s.health}%
                      </span>
                    </TableCell>
                    <TableCell>{s.cpu}%</TableCell>
                    <TableCell>{s.memory}%</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setEditServer(s); setForm({ name: s.name, host: s.host, status: s.status, health: s.health, cpu: s.cpu, memory: s.memory }); setShowDialog(true) }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(s.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editServer ? 'Edit Server' : 'Add Server'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Host</Label><Input value={form.host} onChange={e => setForm(f => ({ ...f, host: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="online">Online</SelectItem><SelectItem value="offline">Offline</SelectItem><SelectItem value="maintenance">Maintenance</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Health %</Label><Input type="number" value={form.health} onChange={e => setForm(f => ({ ...f, health: e.target.value }))} /></div>
              <div className="space-y-2"><Label>CPU %</Label><Input type="number" value={form.cpu} onChange={e => setForm(f => ({ ...f, cpu: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Memory %</Label><Input type="number" value={form.memory} onChange={e => setForm(f => ({ ...f, memory: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editServer ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Providers Page ============
function ProvidersPage() {
  const [providers, setProviders] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editProvider, setEditProvider] = useState<any>(null)
  const [form, setForm] = useState({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' })

  const loadRef = useRef<(searchVal?: string) => void>(null)

  loadRef.current = (searchVal?: string) => {
    setLoading(true)
    const q = searchVal !== undefined ? searchVal : search
    apiFetch<{ data: any[] }>(`/api/admin/providers${q ? `?search=${q}` : ''}`)
      .then(r => setProviders(r.data || []))
      .catch(() => toast.error('Failed to load providers'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadRef.current?.()
  }, [search])

  const connected = providers.filter(p => p.status === 'connected')
  const totalModels = providers.reduce((a, p) => a + p.models, 0)

  const handleSave = async () => {
    try {
      if (editProvider) {
        await apiFetch('/api/admin/providers', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editProvider.id, ...form, models: Number(form.models) }),
        })
        toast.success('Provider updated')
      } else {
        await apiFetch('/api/admin/providers', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, models: Number(form.models) }),
        })
        toast.success('Provider created')
      }
      setShowDialog(false)
      setEditProvider(null)
      setForm({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' })
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this provider?')) return
    try {
      await apiFetch(`/api/admin/providers?id=${id}`, { method: 'DELETE' })
      toast.success('Provider deleted')
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Provider Management</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard title="Connected Providers" value={`${connected.length}`} subtitle={`Out of ${providers.length} total`} icon={Plug} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Available Models" value={totalModels} subtitle="Across all providers" icon={FileText} iconColor="bg-violet-50 text-violet-600" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Provider Configuration</CardTitle>
              <CardDescription>Manage API providers and their credentials</CardDescription>
            </div>
            <Button onClick={() => { setEditProvider(null); setForm({ name: '', type: 'LLM Provider', status: 'connected', models: 0, apiKey: '' }); setShowDialog(true) }}>
              <Plus className="h-4 w-4 mr-1" /> Add Provider
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search providers..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Models</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : providers.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No providers found</TableCell></TableRow>
                ) : providers.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell>{p.type}</TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell>{p.models} models</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setEditProvider(p); setForm({ name: p.name, type: p.type, status: p.status, models: p.models, apiKey: p.apiKey || '' }); setShowDialog(true) }}>
                          <Settings2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(p.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editProvider ? 'Configure Provider' : 'Add Provider'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Type</Label><Input value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="connected">Connected</SelectItem><SelectItem value="disconnected">Disconnected</SelectItem><SelectItem value="error">Error</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Number of Models</Label><Input type="number" value={form.models} onChange={e => setForm(f => ({ ...f, models: e.target.value }))} /></div>
            <div className="space-y-2"><Label>API Key</Label><Input type="password" value={form.apiKey} onChange={e => setForm(f => ({ ...f, apiKey: e.target.value }))} placeholder="sk-***..." /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editProvider ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Users Page ============
function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editUser, setEditUser] = useState<any>(null)
  const [form, setForm] = useState({ name: '', email: '', role: 'user', status: 'active' })

  const loadRef = useRef<(searchVal?: string) => void>(null)

  loadRef.current = (searchVal?: string) => {
    setLoading(true)
    const q = searchVal !== undefined ? searchVal : search
    apiFetch<{ data: any[] }>(`/api/admin/users${q ? `?search=${q}` : ''}`)
      .then(r => setUsers(r.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadRef.current?.()
  }, [search])

  const admins = users.filter(u => u.role === 'admin')
  const active = users.filter(u => u.status === 'active')

  const handleSave = async () => {
    try {
      if (editUser) {
        await apiFetch('/api/admin/users', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editUser.id, ...form }),
        })
        toast.success('User updated')
      } else {
        await apiFetch('/api/admin/users', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        toast.success('User created')
      }
      setShowDialog(false)
      setEditUser(null)
      setForm({ name: '', email: '', role: 'user', status: 'active' })
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return
    try {
      await apiFetch(`/api/admin/users?id=${id}`, { method: 'DELETE' })
      toast.success('User deleted')
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">User Management</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={users.length} subtitle="Active accounts" icon={Users} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Administrators" value={admins.length} subtitle="Admin users" icon={Shield} iconColor="bg-red-50 text-red-600" />
        <StatCard title="Active" value={active.length} subtitle="Active status" icon={Activity} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="This Month" value={2} subtitle="New users" icon={TrendingUp} iconColor="bg-amber-50 text-amber-600" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Users List</CardTitle>
              <CardDescription>Manage and view all user accounts</CardDescription>
            </div>
            <Button onClick={() => { setEditUser(null); setForm({ name: '', email: '', role: 'user', status: 'active' }); setShowDialog(true) }}>
              <Plus className="h-4 w-4 mr-1" /> Add User
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-end">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : users.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>
                ) : users.map(u => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">{u.name?.split(' ').map((n: string) => n[0]).join('') || '?'}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell><RoleBadge role={u.role} /></TableCell>
                    <TableCell><StatusBadge status={u.status} /></TableCell>
                    <TableCell>{u.joined}</TableCell>
                    <TableCell>{u.lastLogin}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setEditUser(u); setForm({ name: u.name, email: u.email, role: u.role, status: u.status }); setShowDialog(true) }}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(u.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editUser ? 'Edit User' : 'Add User'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Role</Label>
              <Select value={form.role} onValueChange={v => setForm(f => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="user">User</SelectItem><SelectItem value="viewer">Viewer</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Status</Label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem><SelectItem value="suspended">Suspended</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editUser ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Generic Resource Page (Agents, Tools, MCP, etc.) ============
function ResourcePage({ title, description, apiPath, columns, statCards }: {
  title: string
  description: string
  apiPath: string
  columns: { key: string; label: string; render?: (v: any, item: any) => React.ReactNode }[]
  statCards: { title: string; getValue: (items: any[]) => string | number; subtitle: string; icon: React.ElementType; iconColor: string }[]
}) {
  const [items, setItems] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const loadRef = useRef<(searchVal?: string) => void>(null)

  loadRef.current = (searchVal?: string) => {
    setLoading(true)
    const q = searchVal !== undefined ? searchVal : search
    apiFetch<{ data: any[] }>(`${apiPath}${q ? `?search=${q}` : ''}`)
      .then(r => setItems(r.data || []))
      .catch(() => toast.error(`Failed to load ${title.toLowerCase()}`))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadRef.current?.()
  }, [search, apiPath])

  const handleDelete = async (id: string) => {
    if (!confirm(`Are you sure you want to delete this ${title.toLowerCase()}?`)) return
    try {
      await apiFetch(`${apiPath}?id=${id}`, { method: 'DELETE' })
      toast.success(`${title} deleted`)
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>

      {statCards.length > 0 && (
        <div className={`grid gap-4 ${statCards.length <= 3 ? 'md:grid-cols-' + statCards.length : 'md:grid-cols-2 lg:grid-cols-4'}`}>
          {statCards.map(sc => (
            <StatCard key={sc.title} title={sc.title} value={sc.getValue(items)} subtitle={sc.subtitle} icon={sc.icon} iconColor={sc.iconColor} />
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All {title}</CardTitle>
          <CardDescription>View and manage {title.toLowerCase()}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={`Search ${title.toLowerCase()}...`} value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map(c => <TableHead key={c.key}>{c.label}</TableHead>)}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : items.length === 0 ? (
                  <TableRow><TableCell colSpan={columns.length + 1} className="text-center py-8 text-muted-foreground">No {title.toLowerCase()} found</TableCell></TableRow>
                ) : items.map(item => (
                  <TableRow key={item.id}>
                    {columns.map(c => (
                      <TableCell key={c.key}>
                        {c.render ? c.render(item[c.key], item) : String(item[c.key] ?? '-')}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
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

// ============ Documents Page ============
function DocumentsPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', category: 'general', source: '' })

  const loadRef = useRef<(searchVal?: string, catVal?: string) => void>(null)

  loadRef.current = (searchVal?: string, catVal?: string) => {
    setLoading(true)
    const params = new URLSearchParams()
    const s = searchVal !== undefined ? searchVal : search
    const c = catVal !== undefined ? catVal : category
    if (s) params.set('search', s)
    if (c) params.set('category', c)
    apiFetch<{ data: any[] }>(`/api/admin/documents?${params.toString()}`)
      .then(r => setDocs(r.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadRef.current?.()
  }, [search, category])

  const handleCreate = async () => {
    try {
      await apiFetch('/api/admin/documents', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      toast.success('Document created')
      setShowDialog(false)
      setForm({ title: '', content: '', category: 'general', source: '' })
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return
    try {
      await apiFetch(`/api/admin/documents?id=${id}`, { method: 'DELETE' })
      toast.success('Document deleted')
      loadRef.current?.()
    } catch (e: any) { toast.error(e.message) }
  }

  const activeDocs = docs.filter(d => d.status === 'active')
  const totalChunks = docs.reduce((a, d) => a + d.chunks, 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Knowledge Documents</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Total Documents" value={docs.length} subtitle="All documents" icon={BookOpen} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Active Documents" value={activeDocs.length} subtitle="Currently active" icon={FileCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Total Chunks" value={totalChunks} subtitle="Indexed segments" icon={Layers} iconColor="bg-violet-50 text-violet-600" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Document Library</CardTitle>
              <CardDescription>Manage knowledge base documents</CardDescription>
            </div>
            <Button onClick={() => setShowDialog(true)}>
              <Plus className="h-4 w-4 mr-1" /> Upload Document
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-40"><SelectValue placeholder="All categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All categories</SelectItem>
                <SelectItem value="general">General</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="policy">Policy</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Chunks</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
                ) : docs.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No documents found</TableCell></TableRow>
                ) : docs.map(d => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.title}</TableCell>
                    <TableCell>{d.category}</TableCell>
                    <TableCell><StatusBadge status={d.status} /></TableCell>
                    <TableCell>{d.chunks}</TableCell>
                    <TableCell className="text-muted-foreground">{d.source || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(d.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div className="space-y-2"><Label>Content</Label><Textarea rows={8} value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="general">General</SelectItem><SelectItem value="technical">Technical</SelectItem><SelectItem value="policy">Policy</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Source</Label><Input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ============ Document Status Page ============
function DocumentStatusPage() {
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
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Document Status</h2>
        <p className="text-muted-foreground">Monitor document processing pipeline</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Active" value={statusCounts.active} subtitle="Ready for use" icon={FileCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard title="Processing" value={statusCounts.processing} subtitle="Being indexed" icon={RefreshCw} iconColor="bg-blue-50 text-blue-600" />
        <StatCard title="Errors" value={statusCounts.error} subtitle="Needs attention" icon={AlertTriangle} iconColor="bg-red-50 text-red-600" />
        <StatCard title="Archived" value={statusCounts.archived} subtitle="Inactive" icon={BookOpen} iconColor="bg-gray-50 text-gray-600" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Processing Pipeline</CardTitle>
          <CardDescription>Document lifecycle status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading...</p>
            ) : docs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No documents</p>
            ) : (
              docs.map(d => (
                <div key={d.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{d.title}</p>
                    <p className="text-xs text-muted-foreground">{d.category} • {d.chunks} chunks • {d.size ? `${(d.size / 1024).toFixed(1)} KB` : 'N/A'}</p>
                  </div>
                  <StatusBadge status={d.status} />
                  {d.status === 'processing' && (
                    <Progress value={45} className="w-24 h-2" />
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ Memory Viewer Page ============
function MemoryViewerPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Using system API to get conversation session data
    apiFetch<{ data: any }>('/api/admin/system')
      .then(() => {
        // For now, show placeholder data
        setSessions([
          { id: 'sess-1', title: 'API Integration Help', messages: 8, lastActive: '2 hours ago', tokens: 1240 },
          { id: 'sess-2', title: 'Model Configuration', messages: 5, lastActive: '4 hours ago', tokens: 890 },
          { id: 'sess-3', title: 'Server Troubleshooting', messages: 12, lastActive: '1 day ago', tokens: 2100 },
        ])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Memory Viewer</h2>
        <p className="text-muted-foreground">Inspect conversation memory and context</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Active Sessions" value={sessions.length} subtitle="In memory" icon={Brain} iconColor="bg-violet-50 text-violet-600" />
        <StatCard title="Total Messages" value={sessions.reduce((a, s) => a + s.messages, 0)} subtitle="All sessions" icon={MessageSquare} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Total Tokens" value={sessions.reduce((a, s) => a + s.tokens, 0).toLocaleString()} subtitle="Token usage" icon={Zap} iconColor="bg-amber-50 text-amber-600" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversation Sessions</CardTitle>
          <CardDescription>Active conversation memory</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading...</p>
            ) : (
              sessions.map(s => (
                <div key={s.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{s.title}</p>
                      <p className="text-xs text-muted-foreground">{s.messages} messages • {s.tokens} tokens</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{s.lastActive}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============ Chat Page ============
function ChatPage() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return
    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsStreaming(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          useRAG: true,
          stream: true,
        }),
      })

      if (!response.ok) throw new Error('Chat request failed')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''

      setMessages(prev => [...prev, { role: 'assistant', content: '' }])

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6))
                if (data.type === 'content' && data.content) {
                  assistantContent += data.content
                  setMessages(prev => {
                    const updated = [...prev]
                    updated[updated.length - 1] = { role: 'assistant', content: assistantContent }
                    return updated
                  })
                }
              } catch {}
            }
          }
        }
      }

      if (!assistantContent) {
        setMessages(prev => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: 'assistant', content: 'I received your message but could not generate a response. Please try again.' }
          return updated
        })
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, there was an error processing your request. Please try again.' }])
    } finally {
      setIsStreaming(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Chat</h2>
        <p className="text-muted-foreground">Interactive conversation with the AI system</p>
      </div>

      <Card className="flex flex-col" style={{ height: 'calc(100vh - 220px)' }}>
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-3">
                <Bot className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-medium">Start a conversation</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  Ask questions about your AI Workstation, manage resources, or get help with system configuration.
                </p>
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-lg p-3 text-sm ${
                m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'
              }`}>
                {m.content || (
                  <span className="inline-flex items-center gap-1">
                    <RefreshCw className="h-3 w-3 animate-spin" /> Thinking...
                  </span>
                )}
              </div>
            </div>
          ))}
        </CardContent>
        <div className="p-4 border-t">
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              disabled={isStreaming}
            />
            <Button onClick={handleSend} disabled={isStreaming || !input.trim()}>
              <MessageSquare className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

// ============ Main App Component ============
export default function Home() {
  const [activePage, setActivePage] = useState<PageId>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [logsOpen, setLogsOpen] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString()
    setLogs(prev => [`[${time}] ${msg}`, ...prev].slice(0, 50))
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <DashboardPage />
      case 'models': return <ModelsPage />
      case 'servers': return <ServersPage />
      case 'providers': return <ProvidersPage />
      case 'users': return <UsersPage />
      case 'agents': return (
        <ResourcePage
          title="Agents"
          description="Manage AI agents and their configurations"
          apiPath="/api/admin/agents"
          columns={[
            { key: 'name', label: 'Name', render: (v) => <span className="font-medium">{v}</span> },
            { key: 'type', label: 'Type' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
            { key: 'model', label: 'Model', render: (v) => v || '-' },
            { key: 'description', label: 'Description', render: (v) => v ? <span className="text-muted-foreground text-xs truncate max-w-[200px] block">{v}</span> : '-' },
          ]}
          statCards={[
            { title: 'Total Agents', getValue: (items) => items.length, subtitle: 'All agents', icon: Bot, iconColor: 'bg-sky-50 text-sky-600' },
            { title: 'Active', getValue: (items) => items.filter(i => i.status === 'active').length, subtitle: 'Running', icon: Activity, iconColor: 'bg-emerald-50 text-emerald-600' },
            { title: 'Training', getValue: (items) => items.filter(i => i.status === 'training').length, subtitle: 'In progress', icon: RefreshCw, iconColor: 'bg-blue-50 text-blue-600' },
          ]}
        />
      )
      case 'tools': return (
        <ResourcePage
          title="Tools"
          description="Manage system tools and integrations"
          apiPath="/api/admin/tools"
          columns={[
            { key: 'name', label: 'Name', render: (v) => <span className="font-medium">{v}</span> },
            { key: 'type', label: 'Type' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
            { key: 'version', label: 'Version' },
            { key: 'description', label: 'Description', render: (v) => v ? <span className="text-muted-foreground text-xs truncate max-w-[200px] block">{v}</span> : '-' },
          ]}
          statCards={[
            { title: 'Total Tools', getValue: (items) => items.length, subtitle: 'All tools', icon: Wrench, iconColor: 'bg-amber-50 text-amber-600' },
            { title: 'Active', getValue: (items) => items.filter(i => i.status === 'active').length, subtitle: 'Available', icon: Activity, iconColor: 'bg-emerald-50 text-emerald-600' },
          ]}
        />
      )
      case 'mcp': return (
        <ResourcePage
          title="MCP Configuration"
          description="Manage Model Context Protocol settings"
          apiPath="/api/admin/mcp"
          columns={[
            { key: 'name', label: 'Name', render: (v) => <span className="font-medium">{v}</span> },
            { key: 'type', label: 'Type' },
            { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
            { key: 'endpoint', label: 'Endpoint', render: (v) => v ? <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{v}</code> : '-' },
            { key: 'description', label: 'Description', render: (v) => v || '-' },
          ]}
          statCards={[
            { title: 'Total Configs', getValue: (items) => items.length, subtitle: 'All configs', icon: Settings2, iconColor: 'bg-violet-50 text-violet-600' },
            { title: 'Active', getValue: (items) => items.filter(i => i.status === 'active').length, subtitle: 'Running', icon: Activity, iconColor: 'bg-emerald-50 text-emerald-600' },
          ]}
        />
      )
      case 'documents': return <DocumentsPage />
      case 'document-status': return <DocumentStatusPage />
      case 'memory-viewer': return <MemoryViewerPage />
      case 'chat': return <ChatPage />
      default: return <DashboardPage />
    }
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} border-r bg-card transition-all duration-300 overflow-hidden flex-shrink-0`}>
        <div className="w-64 h-full flex flex-col">
          {/* Sidebar Header */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary">
                <Zap className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold">AI Workstation</h1>
                <p className="text-xs text-muted-foreground">Admin Panel v1.0</p>
              </div>
            </div>
          </div>

          {/* Sidebar Navigation */}
          <ScrollArea className="flex-1">
            <nav className="p-2 space-y-6">
              {sidebarSections.map(section => (
                <div key={section.title}>
                  <p className="px-3 mb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {section.title}
                  </p>
                  {section.items.map(item => {
                    const isActive = activePage === item.id
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setActivePage(item.id); addLog(`Navigated to ${item.label}`) }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                          isActive
                            ? 'bg-accent text-accent-foreground font-medium'
                            : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </button>
                    )
                  })}
                </div>
              ))}
            </nav>
          </ScrollArea>

          {/* Sidebar Footer */}
          <div className="p-3 border-t">
            <div className="flex items-center gap-2 p-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">AJ</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">Alice Johnson</p>
                <p className="text-xs text-muted-foreground truncate">Admin</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 border-b flex items-center justify-between px-4 bg-card">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <span>Admin</span>
              <ChevronRight className="h-3 w-3" />
              <span className="text-foreground font-medium capitalize">{activePage.replace('-', ' ')}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search... Ctrl+K" className="pl-9 w-56 h-8 text-sm" />
            </div>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-500" />
            </Button>
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">AJ</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {renderPage()}
          </div>
        </div>

        {/* Bottom Logs Panel */}
        <Collapsible open={logsOpen} onOpenChange={setLogsOpen}>
          <div className="border-t bg-card">
            <CollapsibleTrigger asChild>
              <button className="w-full flex items-center justify-between px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <span className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5" />
                  Logs ({logs.length})
                </span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${logsOpen ? 'rotate-180' : ''}`} />
              </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="border-t px-4 py-2 max-h-40 overflow-y-auto bg-muted/30">
                {logs.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No logs yet</p>
                ) : (
                  logs.map((log, i) => (
                    <p key={i} className="text-xs font-mono text-muted-foreground py-0.5">{log}</p>
                  ))
                )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </main>
    </div>
  )
}
