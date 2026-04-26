'use client'

import { Bot, Activity, RefreshCw } from 'lucide-react'
import { StatusBadge } from '@/components/admin/status-badge'
import { ResourcePage } from '@/components/admin/resource-page'

export default function AgentsPage() {
  return (
    <ResourcePage
      title="Agents" description="Manage AI agents and their configurations" apiPath="/api/admin/agents"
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
}
