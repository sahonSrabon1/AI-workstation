'use client'

import { useState, useEffect } from 'react'
import { Brain, MessageSquare, Zap, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatCard } from '@/components/admin/stat-card'
import { apiFetch } from '@/lib/api'

export default function MemoryViewerPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<{ data: any }>('/api/admin/system')
      .then(() => {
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
      <div><h2 className="text-2xl font-bold tracking-tight">Memory Viewer</h2><p className="text-muted-foreground">Inspect conversation memory and context</p></div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Active Sessions" value={sessions.length} subtitle="In memory" icon={Brain} iconColor="bg-violet-50 text-violet-600" />
        <StatCard title="Total Messages" value={sessions.reduce((a, s) => a + s.messages, 0)} subtitle="All sessions" icon={MessageSquare} iconColor="bg-sky-50 text-sky-600" />
        <StatCard title="Total Tokens" value={sessions.reduce((a, s) => a + s.tokens, 0).toLocaleString()} subtitle="Token usage" icon={Zap} iconColor="bg-amber-50 text-amber-600" />
      </div>
      <Card>
        <CardHeader><CardTitle>Conversation Sessions</CardTitle><CardDescription>Active conversation memory</CardDescription></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {loading ? <p className="text-center text-muted-foreground py-8">Loading...</p>
            : sessions.map(s => (
              <div key={s.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                  <div><p className="text-sm font-medium">{s.title}</p><p className="text-xs text-muted-foreground">{s.messages} messages &bull; {s.tokens} tokens</p></div>
                </div>
                <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{s.lastActive}</span><ChevronRight className="h-4 w-4 text-muted-foreground" /></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
