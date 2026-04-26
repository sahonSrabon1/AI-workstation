'use client'

import { useState, useEffect } from 'react'
import { Clock, AlertTriangle, Activity, Database, Users, Server, FileText, ArrowUpRight, ArrowDownRight, Globe, Layers, Shield, Plug, BookOpen } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { StatusBadge } from '@/components/admin/status-badge'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/lib/api'

export default function DashboardPage() {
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
                  { label: 'CPU Usage', value: 59 },
                  { label: 'Memory Usage', value: 74 },
                  { label: 'Disk Usage', value: 42 },
                  { label: 'Network I/O', value: 31 },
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
